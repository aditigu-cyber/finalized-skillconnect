import {
  collection,
  doc,
  query,
  where,
  onSnapshot,
  runTransaction,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from '../firebase/config';
import { localToday } from '../utils/dates';
import { registrationBlocker, BLOCKER_TEXT } from '../utils/eligibility';
import { priceOf } from '../utils/pricing';

export function subscribeUserRegistrations(uid, onData, onError) {
  if (!db || !uid) return () => {};
  const q = query(collection(db, 'registrations'), where('participantId', '==', uid));
  return onSnapshot(
    q,
    (snap) => {
      onData(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    },
    onError
  );
}

export function subscribeAllRegistrations(onData, onError) {
  if (!db) return () => {};
  return onSnapshot(
    collection(db, 'registrations'),
    (snap) => {
      onData(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    },
    onError
  );
}

export function subscribeRegistrationsForWorkshops(workshopIds, onData, onError) {
  if (!db || !workshopIds || workshopIds.length === 0) {
    onData([]);
    return () => {};
  }
  const chunks = [];
  for (let i = 0; i < workshopIds.length; i += 10) {
    chunks.push(workshopIds.slice(i, i + 10));
  }
  const resultsByChunk = new Map();
  const unsubs = chunks.map((chunk, idx) => {
    const q = query(collection(db, 'registrations'), where('workshopId', 'in', chunk));
    return onSnapshot(
      q,
      (snap) => {
        resultsByChunk.set(
          idx,
          snap.docs.map((d) => ({ id: d.id, ...d.data() }))
        );
        onData(Array.from(resultsByChunk.values()).flat());
      },
      onError
    );
  });
  return () => unsubs.forEach((u) => u());
}

// Registers the user in one transaction, recording the workshop's current price as pricePaid (and
// orderId when it comes from a checkout). With expectedPrice, a different live price stops it. A
// registration this order already made counts as done.
export async function registerForWorkshopAtomic({ workshopId, user, orderId = null, expectedPrice }) {
  if (!db) throw new Error('Firebase is not configured.');
  if (!user?.uid) throw new Error('You must be signed in to register.');

  const regId = `${workshopId}_${user.uid}`;
  const workshopRef = doc(db, 'workshops', workshopId);
  const regRef = doc(db, 'registrations', regId);

  return runTransaction(db, async (tx) => {
    const wsSnap = await tx.get(workshopRef);
    const regSnap = await tx.get(regRef);
    // Already registered by this same order: a transaction retried after its commit reply was
    // lost finds its own write, which is a success, not "already registered" (that would mark the
    // seat it took as refunded).
    if (orderId && regSnap.exists() && regSnap.data().status === 'confirmed' && regSnap.data().orderId === orderId) {
      return { id: regId, ...regSnap.data() };
    }
    const ws = wsSnap.exists() ? wsSnap.data() : null;
    const blocker = registrationBlocker(ws, {
      today: localToday(),
      userReg: regSnap.exists() ? regSnap.data() : null,
    });
    if (blocker) {
      throw new Error(BLOCKER_TEXT[blocker]);
    }
    const price = priceOf(ws);
    if (expectedPrice !== undefined && expectedPrice !== price) {
      throw new Error('The price of this workshop changed.');
    }

    const currentCount = ws.registeredCount || 0;
    const passCode = `REG-SC-${Math.floor(1000 + Math.random() * 9000)}`;
    const regData = {
      workshopId,
      userId: user.uid,
      participantId: user.uid,
      participantName: user.name || user.fullName || 'Participant',
      participantEmail: user.email,
      participantCity: user.city || ws.city,
      passCode,
      status: 'confirmed',
      registrationDate: serverTimestamp(),
      registeredAt: serverTimestamp(),
      pricePaid: price,
      ...(orderId ? { orderId } : {}),
    };

    // A full set, so a refund mark left by an earlier cancel does not carry over.
    tx.set(regRef, regData);
    tx.update(workshopRef, { registeredCount: currentCount + 1 });

    return { id: regId, ...regData };
  });
}

export async function cancelRegistrationAtomic({ workshopId, participantId }) {
  if (!db) throw new Error('Firebase is not configured.');
  const regId = `${workshopId}_${participantId}`;
  const workshopRef = doc(db, 'workshops', workshopId);
  const regRef = doc(db, 'registrations', regId);

  return runTransaction(db, async (tx) => {
    const regSnap = await tx.get(regRef);
    if (!regSnap.exists() || regSnap.data().status === 'cancelled') {
      throw new Error('Active registration not found.');
    }
    const wsSnap = await tx.get(workshopRef);
    const currentCount = wsSnap.exists() ? wsSnap.data().registeredCount || 0 : 0;

    // A registration that recorded a price is marked as a demo refund; no money moves.
    tx.update(
      regRef,
      regSnap.data().pricePaid > 0
        ? { status: 'cancelled', refundStatus: 'refunded-demo' }
        : { status: 'cancelled' }
    );
    if (wsSnap.exists()) {
      tx.update(workshopRef, { registeredCount: Math.max(0, currentCount - 1) });
    }
  });
}
