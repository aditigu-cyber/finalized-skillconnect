// The participant's cart: a list kept in the browser, one per user. Pure helpers: no React,
// Firebase or import.meta.env, so Node tests can import this file directly.
import { isValidPrice, priceOf } from './pricing.js';

// A CartItem is { workshopId: string, title: string, price: number, addedAt: number }. `title` and
// `price` are what the workshop showed when it was added; checkout always re-reads the live ones.

// The storage key of one user's cart (the storage helper adds its own prefix).
export function cartStorageKey(uid) {
  return `cart_${uid}`;
}

// Whatever was stored, as a clean CartItem[]: a non-array gives []; entries without a workshop id
// are dropped; the first of any duplicates wins; a bad price becomes 0, a bad title '', and a bad
// addedAt 0.
export function sanitizeCart(raw) {
  if (!Array.isArray(raw)) return [];
  const seen = new Set();
  const items = [];
  for (const entry of raw) {
    const workshopId = entry?.workshopId;
    if (typeof workshopId !== 'string' || workshopId === '' || seen.has(workshopId)) continue;
    seen.add(workshopId);
    items.push({
      workshopId,
      title: typeof entry.title === 'string' ? entry.title : '',
      price: isValidPrice(entry.price) ? entry.price : 0,
      addedAt: Number.isFinite(entry.addedAt) ? entry.addedAt : 0,
    });
  }
  return items;
}

// The cart with `workshop` added at the end, or the same `items` when it is already there.
export function addCartItem(items, workshop, now) {
  if (items.some((item) => item.workshopId === workshop.id)) return items;
  return [
    ...items,
    {
      workshopId: workshop.id,
      title: typeof workshop.title === 'string' ? workshop.title : '',
      price: priceOf(workshop),
      addedAt: now,
    },
  ];
}

// The cart without the named workshops.
export function removeCartItems(items, workshopIds) {
  const remove = new Set(workshopIds);
  return items.filter((item) => !remove.has(item.workshopId));
}
