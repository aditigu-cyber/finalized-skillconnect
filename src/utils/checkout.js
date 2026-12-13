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
