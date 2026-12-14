// Checkout decisions. Pure helpers: no React, Firebase or import.meta.env, so Node tests can import
// this file directly.
import { priceOf } from './pricing.js';
import { registrationBlocker } from './eligibility.js';

// What a checkout of `cartItems` would charge, judged against the live workshops.
// - liveById: Map<workshopId, workshop | null>; null (or no entry) means missing or unreadable.
// - regsByWorkshop: Map<workshopId, registration>, the participant's own registrations.
// Returns { payable, dropped, total }, both lists in cart order:
// - payable: [{ workshopId, title, price, previousPrice }]; `price` is the live price and
//   `previousPrice` the cart's price when it differs, else null.
// - dropped: [{ workshopId, title, reason }], where reason is a registrationBlocker() Blocker.
// - total: the sum of the payable prices.
// Titles come from the live workshop when there is one, else from the cart.
export function planCheckout(cartItems, liveById, { today, regsByWorkshop } = {}) {
  const payable = [];
  const dropped = [];
  for (const item of cartItems) {
    const live = liveById.get(item.workshopId) ?? null;
    const title = typeof live?.title === 'string' ? live.title : item.title;
    const userReg = regsByWorkshop?.get(item.workshopId) ?? null;
    const reason = registrationBlocker(live, { today, userReg });
    if (reason) {
      dropped.push({ workshopId: item.workshopId, title, reason });
      continue;
    }
    const price = priceOf(live);
    payable.push({
      workshopId: item.workshopId,
      title,
      price,
      previousPrice: price === item.price ? null : item.price,
    });
  }
  const total = payable.reduce((sum, p) => sum + p.price, 0);
  return { payable, dropped, total };
}

// ---- Orders ----

// What the order page says about how a demo order was "paid".
export const METHOD_LABEL = {
  upi: 'Paid by UPI (demo)',
  card: 'Paid by card (demo)',
  free: 'Free, no payment',
};

// A 'processing' order this old is taken to be abandoned (its tab closed mid-checkout) and is
// reconciled when it is opened; a younger one may still be checking out in another tab.
export const STALE_ORDER_MS = 60000;

// How long the demo "Processing demo payment…" step lasts before the order is written.
export const PROCESSING_MS = 1200;

// The order number people see: 'SC-' and the first six characters of the order id, upper-cased.
export function formatOrderNumber(orderId) {
  return 'SC-' + String(orderId).slice(0, 6).toUpperCase();
}

// Whether `order` is still 'processing' at least STALE_ORDER_MS after it was created. An order
// whose creation time is not known yet (createdAtMs not a number) is never stale.
export function isStaleProcessing(order, nowMs) {
  return (
    order?.status === 'processing' &&
    typeof order.createdAtMs === 'number' &&
    nowMs - order.createdAtMs >= STALE_ORDER_MS
  );
}

// Each item's outcome, judged from the participant's registrations (Map<workshopId, registration |
// null>): 'registered' only when the registration exists and carries this order's id, otherwise
// 'refunded-demo'. amountPaid is the sum of the registered items' prices.
export function reconcileOutcomes(order, regsByWorkshop) {
  const outcomes = {};
  let amountPaid = 0;
  for (const item of order.items || []) {
    const reg = regsByWorkshop.get(item.workshopId);
    const registered = Boolean(reg) && reg.orderId === order.id;
    outcomes[item.workshopId] = registered ? 'registered' : 'refunded-demo';
    if (registered) amountPaid += item.price;
  }
  return { outcomes, amountPaid };
}
