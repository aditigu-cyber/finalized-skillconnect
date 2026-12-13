import React, { useEffect, useMemo, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AppShell from '../../components/navigation/AppShell';
import { PageTransition } from '../../components/common/MotionPrimitives';
import Icon from '../../components/common/Icon';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { formatAmount, formatPrice, priceOf } from '../../utils/pricing';
import { localToday } from '../../utils/dates';
import { BLOCKER_TEXT } from '../../utils/eligibility';
import { planCheckout } from '../../utils/checkout';

const focusRing =
  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary';

// An item's price and Remove sit beside its text where the card is wide (640-1023 px, where the
// list spans the page, and from 1280 px), and in a row under it where the card is narrow (phones,
// and 1024-1279 px, where the list shares the width with the summary).
const ITEM_BODY =
  'min-w-0 flex-1 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-5 lg:flex-col lg:items-stretch lg:justify-start lg:gap-3 xl:flex-row xl:items-start xl:justify-between xl:gap-5';
const ITEM_SIDE =
  'flex flex-wrap items-center justify-between gap-x-4 gap-y-2 sm:flex-col sm:flex-nowrap sm:items-end sm:justify-start sm:shrink-0 lg:flex-row lg:flex-wrap lg:items-center lg:justify-between xl:flex-col xl:flex-nowrap xl:items-end xl:justify-start';
const PRICE_ALIGN = 'sm:text-right lg:text-left xl:text-right';

function Price({ amount, muted = false }) {
  const tone = muted ? 'text-on-surface-muted' : amount === 0 ? 'text-success' : 'text-on-surface';
  return <p className={`font-headline text-title-lg tabular-nums ${tone}`}>{formatPrice(amount)}</p>;
}

export default function CartPage() {
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const { workshops, registrations, loadingData } = useApp();
  const { items, removeFromCart } = useCart();

  const headingRef = useRef(null);
  const listRef = useRef(null);
  // The position of a removed item, so focus moves to the Remove button that takes its place.
  const focusAfterRemove = useRef(null);

  const liveById = useMemo(() => new Map(workshops.map((w) => [w.id, w])), [workshops]);

  // Ruling T3a: until the first workshops snapshot arrives, every cart id would look missing, so the
  // cart is not judged yet: no labels, and Checkout stays disabled.
  const ready = !loadingData;
  const plan = useMemo(() => {
    if (!ready) return null;
    const regsByWorkshop = new Map(
      registrations
        .filter((r) => r.participantId === currentUser?.uid && r.status !== 'cancelled')
        .map((r) => [r.workshopId, r])
    );
    const live = new Map(items.map((item) => [item.workshopId, liveById.get(item.workshopId) ?? null]));
    return planCheckout(items, live, { today: localToday(), regsByWorkshop });
  }, [ready, items, liveById, registrations, currentUser?.uid]);

  const payableById = new Map((plan?.payable || []).map((p) => [p.workshopId, p]));
  const droppedById = new Map((plan?.dropped || []).map((d) => [d.workshopId, d]));
  const total = plan ? plan.total : items.reduce((sum, item) => sum + item.price, 0);
  const canCheckout = Boolean(plan && plan.payable.length > 0);
  // With nothing payable the total is an amount (₹0); a cart of free workshops stays "Free".
  const totalText = plan && plan.payable.length === 0 ? formatAmount(0) : formatPrice(total);

  useEffect(() => {
    const index = focusAfterRemove.current;
    if (index === null) return;
    focusAfterRemove.current = null;
    const buttons = listRef.current?.querySelectorAll('[data-remove]') || [];
    const next = buttons[Math.min(index, buttons.length - 1)];
    (next || headingRef.current)?.focus();
  }, [items]);

  const handleRemove = (workshopId, index) => {
    focusAfterRemove.current = index;
    removeFromCart(workshopId);
  };

  return (
    <AppShell>
      <PageTransition className="space-y-6">
        <div>
          <h1
            ref={headingRef}
            tabIndex={-1}
            className="font-display text-headline-lg text-on-surface focus:outline-none"
          >
            Your cart
          </h1>
          <p className="mt-1 flex items-center gap-2 font-body text-body-md text-on-surface-muted">
            <Icon name="info" className="text-title-md text-primary shrink-0" />
            Demo checkout: no real money is charged.
          </p>
        </div>

        {items.length === 0 ? (
          <div className="rounded-2xl bg-surface border border-outline-variant px-6 py-12 text-center">
            <Icon name="shopping_cart" weight="duotone" className="block mx-auto text-display-lg text-primary" />
            <h2 className="mt-3 font-headline text-title-lg text-on-surface">Your cart is empty</h2>
            <p className="mt-1 font-body text-body-md text-on-surface-muted">Find a workshop and tap Add to cart.</p>
            <Link
              to="/discover"
              className={`mt-5 inline-flex items-center justify-center gap-2 min-h-11 rounded-full bg-primary text-on-primary px-6 py-2.5 font-label text-label-lg hover:bg-primary/90 transition-colors duration-state-change ${focusRing}`}
            >
              <Icon name="explore" className="text-title-md" />
              Discover workshops
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
            <ul ref={listRef} className="lg:col-span-2 min-w-0 space-y-4">
              {items.map((item, index) => {
                const live = liveById.get(item.workshopId) || null;
                const payable = payableById.get(item.workshopId);
                const dropped = droppedById.get(item.workshopId);
                // Ruling T3b: with no live workshop, the cart's own title, no date line, the plain cover.
                const title = live?.title || item.title || item.workshopId;
                const price = payable ? payable.price : dropped && live ? priceOf(live) : item.price;
                return (
                  <li
                    key={item.workshopId}
                    className="rounded-2xl bg-surface border border-outline-variant p-4 sm:p-5 flex gap-4"
                  >
                    <div className="w-20 h-20 sm:w-24 sm:h-24 shrink-0 overflow-hidden rounded-xl bg-soft-lilac">
                      {live?.coverImage && (
                        <img src={live.coverImage} alt="" className="w-full h-full object-cover" />
                      )}
                    </div>

                    <div className={ITEM_BODY}>
                      <div className="min-w-0">
                        <h2 className="font-headline text-title-lg text-on-surface text-pretty">
                          <Link
                            to={`/workshops/${item.workshopId}`}
                            className={`block -mt-2.5 py-2.5 rounded-lg break-words hover:text-primary transition-colors duration-state-change ${focusRing}`}
                          >
                            {title}
                          </Link>
                        </h2>
                        {live && (
                          <p className="-mt-1.5 font-body text-body-md text-on-surface-muted">
                            {/* The date and the time never break inside, and a no-break space before
                                each dot keeps a wrapped line from starting with one. */}
                            <span className="whitespace-nowrap">{live.displayDate || live.date}</span>
                            {'\u00a0· '}
                            <span className="whitespace-nowrap">{live.startTime}</span>
                            {'\u00a0· '}
                            {live.city}
                          </p>
                        )}
                        {dropped && (
                          <p className="mt-2 flex items-start gap-1.5 font-body text-body-md text-error">
                            <Icon name="error" className="text-title-md shrink-0 mt-px" />
                            <span>{BLOCKER_TEXT[dropped.reason]}. It will be left out at checkout.</span>
                          </p>
                        )}
                      </div>

                      <div className={ITEM_SIDE}>
                        <div className={PRICE_ALIGN}>
                          <Price amount={price} muted={Boolean(dropped)} />
                          {payable?.previousPrice != null && (
                            <p className="font-body text-label-sm text-on-surface-muted">
                              Price updated: was {formatPrice(payable.previousPrice)}
                            </p>
                          )}
                        </div>
                        <button
                          type="button"
                          data-remove
                          onClick={() => handleRemove(item.workshopId, index)}
                          aria-label={`Remove ${title} from cart`}
                          className={`ml-auto inline-flex items-center gap-1.5 min-h-11 rounded-full border border-outline-variant bg-surface px-4 font-label text-label-lg text-on-surface-muted hover:text-error hover:bg-error/5 transition-colors duration-state-change ${focusRing}`}
                        >
                          <Icon name="delete" className="text-title-md" />
                          Remove
                        </button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>

            <section
              aria-label="Cart total"
              className="lg:sticky lg:top-24 rounded-2xl bg-surface border border-outline-variant p-5 sm:p-6 space-y-5"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                <span className="font-label text-label-lg text-on-surface-muted">Total</span>
                <span className="font-headline text-headline-md text-on-surface tabular-nums">
                  {totalText}
                </span>
              </div>
              <button
                type="button"
                disabled={!canCheckout}
                onClick={() => navigate('/checkout')}
                className={`w-full min-h-11 rounded-full bg-primary text-on-primary py-3.5 font-label text-label-lg hover:bg-primary/90 disabled:bg-surface-container-high disabled:text-on-surface-muted disabled:cursor-not-allowed transition-colors duration-state-change ${focusRing}`}
              >
                Checkout
              </button>
            </section>
          </div>
        )}
      </PageTransition>
    </AppShell>
  );
}
