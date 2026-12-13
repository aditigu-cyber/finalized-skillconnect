import {
  addDoc,
  collection,
  doc,
  getDoc,
  onSnapshot,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db } from '../firebase/config';
import { registerForWorkshopAtomic } from './registrationService';
import { reconcileOutcomes } from '../utils/checkout';

// Demo orders (no real payment). An order is written as 'processing' with its items, each workshop
// is then registered in its own transaction carrying the order id, and the order is completed once
// with every item's outcome. An order a closed tab left 'processing' is reconciled when reopened.

const isPermissionDenied = (err) => err?.code === 'permission-denied';

const sum = (items) => items.reduce((total, item) => total + item.price, 0);

// A pending server timestamp reads as null, so a just-written order has no age yet.
function toOrder(snap) {
  const data = snap.data();
  return { id: snap.id, ...data, createdAtMs: data.createdAt?.toMillis?.() ?? null };
}

// One getDoc per path; a missing document, or one the rules will not let this user read (an
// unpublished workshop, say), comes back as null.
async function readOrNull(ref) {
  try {
    const snap = await getDoc(ref);
    return snap.exists() ? { id: snap.id, ...snap.data() } : null;
  } catch (err) {
    if (isPermissionDenied(err)) return null;
    throw err;
  }
}

// Writes a 'processing' order for `uid` and returns its id. `items` are
// [{ workshopId, title, price }] with whole-rupee prices; the total is their sum.
export async function createDemoOrder({ uid, items, method }) {
  if (!db) throw new Error('Firebase is not configured.');
  const ref = await addDoc(collection(db, 'orders'), {
    userId: uid,
    items,
    total: sum(items),
    method,
    isDemo: true,
    status: 'processing',
    createdAt: serverTimestamp(),
  });
  return ref.id;
}

// Completes a 'processing' order with each item's outcome ('registered' | 'refunded-demo').
export async function completeDemoOrder(orderId, { outcomes, amountPaid }) {
  if (!db) throw new Error('Firebase is not configured.');
  await updateDoc(doc(db, 'orders', orderId), {
    status: 'completed',
    outcomes,
    amountPaid,
    completedAt: serverTimestamp(),
  });
}

// Live order: onData({ id, ...data, createdAtMs }), or onData(null) when the order does not exist
// or is not this user's (the rules deny a read of either, so both arrive as permission-denied).
// Any other listener error goes to onError, so the page can say it could not load the order.
export function subscribeOrder(orderId, onData, onError) {
  if (!db || !orderId) {
    onData(null);
    return () => {};
  }
  return onSnapshot(
    doc(db, 'orders', orderId),
    (snap) => onData(snap.exists() ? toOrder(snap) : null),
    (err) => {
      if (isPermissionDenied(err)) onData(null);
      else onError?.(err);
    }
  );
}

// The user's orders, newest first (an order still waiting for its server time counts as newest).
export function subscribeUserOrders(uid, onData, onError) {
  if (!db || !uid) {
    onData([]);
    return () => {};
  }
  const q = query(collection(db, 'orders'), where('userId', '==', uid));
  return onSnapshot(
    q,
    (snap) => {
      const orders = snap.docs.map(toOrder);
      const age = (o) => o.createdAtMs ?? Number.MAX_SAFE_INTEGER;
      orders.sort((a, b) => age(b) - age(a));
      onData(orders);
    },
    onError
  );
}

// Map<workshopId, workshop | null> of the live workshops, read one by one.
export async function fetchLiveWorkshops(ids) {
  if (!db) throw new Error('Firebase is not configured.');
  const entries = await Promise.all(
    ids.map(async (id) => [id, await readOrNull(doc(db, 'workshops', id))])
  );
  return new Map(entries);
}

// Map<workshopId, registration | null> of the user's own registrations for these workshops.
export async function fetchOwnRegistrations(workshopIds, uid) {
  if (!db) throw new Error('Firebase is not configured.');
  const entries = await Promise.all(
    workshopIds.map(async (id) => [id, await readOrNull(doc(db, 'registrations', `${id}_${uid}`))])
  );
  return new Map(entries);
}

// The demo checkout of `payable` (planCheckout's payable entries): writes the order, registers each
// workshop in cart order at the price shown, then completes the order. A registration that fails
// for any reason (seat gone, price changed, no longer readable) is that item's 'refunded-demo'.
// Throws only when the order itself cannot be written; otherwise returns the order id, even if the
// completion fails (the order page reconciles an order left 'processing').
export async function runDemoCheckout({ user, payable, method }) {
  const items = payable.map(({ workshopId, title, price }) => ({ workshopId, title, price }));
  const orderId = await createDemoOrder({
    uid: user.uid,
    items,
    method: sum(items) === 0 ? 'free' : method,
  });

  const outcomes = {};
  let amountPaid = 0;
  for (const item of items) {
    try {
      await registerForWorkshopAtomic({
        workshopId: item.workshopId,
        user,
        orderId,
        expectedPrice: item.price,
      });
      outcomes[item.workshopId] = 'registered';
      amountPaid += item.price;
    } catch {
      outcomes[item.workshopId] = 'refunded-demo';
    }
  }

  try {
    await completeDemoOrder(orderId, { outcomes, amountPaid });
  } catch (err) {
    console.warn('Demo order left processing; it is reconciled when opened.', err);
  }
  return orderId;
}

// Completes an order a closed tab left 'processing', judging each item by whether the user's
// registration carries this order's id. If another tab completed it first, that one stands.
export async function reconcileStaleOrder(order, uid) {
  const regs = await fetchOwnRegistrations(
    (order.items || []).map((item) => item.workshopId),
    uid
  );
  try {
    await completeDemoOrder(order.id, reconcileOutcomes(order, regs));
  } catch (err) {
    const current = await readOrNull(doc(db, 'orders', order.id)).catch(() => null);
    if (current?.status === 'completed') return;
    throw err;
  }
}
