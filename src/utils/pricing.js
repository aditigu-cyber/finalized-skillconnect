// Workshop prices are whole rupees. Pure helpers: no React, Firebase or import.meta.env,
// so Node tests can import this file directly.

export const MAX_PRICE = 99999;

// A number that is an integer from 0 to MAX_PRICE ('999', 9.5, NaN, null and -0 are not: Firestore
// stores -0 as a double, which the rules' validPrice rejects).
export function isValidPrice(value) {
  return Number.isInteger(value) && !Object.is(value, -0) && value >= 0 && value <= MAX_PRICE;
}

// A workshop's price in rupees; a missing or invalid price counts as 0 (free).
export function priceOf(workshop) {
  const price = workshop?.price;
  return isValidPrice(price) ? price : 0;
}

// The price typed into a form, as a number for isValidPrice to judge: an empty field is 0 (free),
// and a typed "-0" becomes 0 rather than -0.
export function parsePriceInput(raw) {
  return String(raw ?? '').trim() === '' ? 0 : Number(raw) + 0;
}

// 0 (or no amount) → 'Free'; otherwise ₹ with Indian digit grouping: ₹999, ₹1,498, ₹1,50,000.
// Not capped at MAX_PRICE, so it can format a total of several workshops.
export function formatPrice(rupees) {
  const amount = Number.isFinite(rupees) ? rupees : 0;
  if (amount === 0) return 'Free';
  return `₹${amount.toLocaleString('en-IN')}`;
}

// An amount of money rather than a price: ₹ with Indian digit grouping for every amount, 0
// included (₹0, ₹1,498). For rows such as "Amount paid", where "Free" would misread.
export function formatAmount(rupees) {
  const amount = Number.isFinite(rupees) ? rupees + 0 : 0;
  return `₹${amount.toLocaleString('en-IN')}`;
}
