import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useAuth } from './AuthContext';
import { STORAGE_PREFIX, storage } from '../utils/storage';
import { addCartItem, cartStorageKey, removeCartItems, sanitizeCart } from '../utils/cart';

const CartContext = createContext(null);

const readCart = (key) => (key ? sanitizeCart(storage.get(key, [])) : []);

/**
 * The participant's cart, kept in localStorage under one key per user. Only participants have a
 * cart: for anyone else `enabled` is false, `items` is [] and the mutators do nothing. When another
 * tab changes the same cart, the window `storage` event brings this tab up to date.
 */
export function CartProvider({ children }) {
  const { currentUser } = useAuth();
  const enabled = currentUser?.role === 'participant' && Boolean(currentUser.uid);
  const key = enabled ? cartStorageKey(currentUser.uid) : null;

  // The items and the key they were read under. When the key changes (sign-in, sign-out, another
  // user) the cart is re-read during this render, so no screen ever shows another user's cart.
  const [cart, setCart] = useState(() => ({ key, items: readCart(key) }));
  if (cart.key !== key) setCart({ key, items: readCart(key) });
  const items = cart.key === key ? cart.items : [];

  // Every change starts from what is stored now, so an item another tab just added is never lost.
  const change = useCallback(
    (update) => {
      if (!key) return;
      const current = readCart(key);
      const next = update(current);
      if (next !== current) storage.set(key, next);
      setCart({ key, items: next });
    },
    [key]
  );

  useEffect(() => {
    if (!key) return undefined;
    const onStorage = (e) => {
      // A null key means another tab cleared all of localStorage.
      if (e.key !== null && e.key !== STORAGE_PREFIX + key) return;
      setCart({ key, items: readCart(key) });
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, [key]);

  const value = useMemo(
    () => ({
      enabled,
      items,
      count: items.length,
      isInCart: (workshopId) => items.some((item) => item.workshopId === workshopId),
      addToCart: (workshop) => change((current) => addCartItem(current, workshop, Date.now())),
      removeFromCart: (workshopId) => change((current) => removeCartItems(current, [workshopId])),
      removeMany: (workshopIds) => change((current) => removeCartItems(current, workshopIds)),
    }),
    [enabled, items, change]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
