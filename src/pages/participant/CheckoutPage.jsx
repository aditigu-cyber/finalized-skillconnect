import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AppShell from '../../components/navigation/AppShell';
import { PageTransition } from '../../components/common/MotionPrimitives';
import Icon from '../../components/common/Icon';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useToast } from '../../context/ToastContext';
import { formatPrice } from '../../utils/pricing';
import { localToday } from '../../utils/dates';
import { BLOCKER_TEXT } from '../../utils/eligibility';
import { PROCESSING_MS, planCheckout } from '../../utils/checkout';
import { fetchLiveWorkshops, runDemoCheckout } from '../../services/orderService';

const focusRing =
  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary';

const COULD_NOT_START = 'Checkout could not start. Nothing was charged and your cart is unchanged.';

// The demo payment is a choice of method and a button: never a field for payment details.
const METHODS = [
  { id: 'upi', label: 'UPI', icon: 'qr_code' },
  { id: 'card', label: 'Card', icon: 'credit_card' },
];

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function DroppedRow({ item }) {
  return (
    <li className="py-3 first:pt-0 last:pb-0">
      <p className="font-headline text-title-md text-on-surface break-words">{item.title}</p>
      <p className="mt-1 flex items-start gap-1.5 font-body text-body-md text-error">
        <Icon name="error" className="text-title-md shrink-0 mt-px" />
        <span>{BLOCKER_TEXT[item.reason]}</span>
      </p>
    </li>
  );
}

export default function CheckoutPage() {
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const { registrations, loadingData } = useApp();
  const { items, removeMany } = useCart();
  const { showToast } = useToast();

  const [method, setMethod] = useState('upi');
  // Set on the first Pay press and never cleared after a successful checkout: it stops a second
  // press and (ruling T4b) the empty-cart redirect once the ordered items leave the cart.
  const payingRef = useRef(false);
  const [paying, setPaying] = useState(false);
  // The plan as it stood when Pay was pressed. While paying, this tab's own new registrations
  // re-plan the cart as "already registered", so the screen keeps showing the plan being paid.
  const [paidPlan, setPaidPlan] = useState(null);
  const mountedRef = useRef(false);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  // Each cart workshop's live document, read once (a workshop added from another tab is read when
  // it arrives). null means missing or no longer readable.
  const [live, setLive] = useState(() => new Map());
  const unreadKey = JSON.stringify(items.map((item) => item.workshopId).filter((id) => !live.has(id)));
  useEffect(() => {
    const ids = JSON.parse(unreadKey);
    if (ids.length === 0) return undefined;
    let current = true;
    fetchLiveWorkshops(ids).then(
      (fetched) => {
        if (current) setLive((prev) => new Map([...prev, ...fetched]));
      },
      (err) => {
        if (!current || payingRef.current) return;
        console.warn('Could not read the cart workshops.', err);
        showToast(COULD_NOT_START, 'error');
        navigate('/cart', { replace: true });
      }
    );
    return () => {
      current = false;
    };
  }, [unreadKey, navigate, showToast]);

  // Ruling T4a: the plan follows the cart, the participant's live registrations and the workshops
  // read above, so a change in another tab re-plans before Pay. The transaction is the final check.
  const checking = loadingData || items.length === 0 || unreadKey !== '[]';
  const livePlan = useMemo(() => {
    if (checking) return null;
    const regsByWorkshop = new Map(
      registrations
        .filter((r) => r.participantId === currentUser?.uid && r.status !== 'cancelled')
        .map((r) => [r.workshopId, r])
    );
    return planCheckout(items, live, { today: localToday(), regsByWorkshop });
  }, [checking, items, live, registrations, currentUser?.uid]);
  const plan = paidPlan || livePlan;

  // An empty cart goes back to /cart, unless Pay has started (ruling T4b).
  useEffect(() => {
    if (items.length === 0 && !payingRef.current) navigate('/cart', { replace: true });
  }, [items.length, paying, navigate]);

  const handlePay = async () => {
    if (payingRef.current || !livePlan || livePlan.payable.length === 0) return;
    payingRef.current = true;
    const pressed = livePlan;
    setPaidPlan(pressed);
    setPaying(true);

    const stop = () => {
      payingRef.current = false;
      if (mountedRef.current) {
        setPaidPlan(null);
        setPaying(false);
      }
    };

    if (pressed.total > 0) await wait(PROCESSING_MS);
    // Left the page during the demo step: nothing has been written yet, so nothing happens.
    if (!mountedRef.current) return stop();

    let orderId;
    try {
      orderId = await runDemoCheckout({ user: currentUser, payable: pressed.payable, method });
    } catch (err) {
      console.warn('Demo checkout could not start.', err);
      stop();
      showToast(COULD_NOT_START, 'error');
      return undefined;
    }
    // Only the items that went into the order leave the cart; the ones left out keep their reason.
    removeMany(pressed.payable.map((p) => p.workshopId));
    if (mountedRef.current) navigate(`/orders/${orderId}`, { replace: true });
    return undefined;
  };

  return (
    <AppShell>
      <PageTransition className="space-y-6">
        <div className="space-y-3">
          <h1 className="font-display text-headline-lg text-on-surface">Checkout</h1>
          <p className="flex w-fit max-w-full items-start gap-2.5 rounded-xl border border-lavender bg-soft-lilac px-4 py-2.5 font-body text-body-md text-on-soft-lilac">
            <Icon name="info" className="text-title-lg text-primary shrink-0" />
            <span>Demo payment: no money is charged</span>
          </p>
        </div>

        {!plan ? (
          <div
            role="status"
            className="rounded-2xl bg-surface border border-outline-variant p-10 text-center font-body text-body-md text-on-surface-muted"
          >
            Checking seats and prices…
          </div>
        ) : plan.payable.length === 0 ? (
          <section
            aria-labelledby="checkout-nothing"
            className="max-w-2xl rounded-2xl bg-surface border border-outline-variant p-5 sm:p-8 space-y-5"
          >
            <h2 id="checkout-nothing" className="font-headline text-headline-md text-on-surface">
              Nothing left to check out
            </h2>
            <ul className="divide-y divide-outline-variant">
              {plan.dropped.map((item) => (
                <DroppedRow key={item.workshopId} item={item} />
              ))}
            </ul>
            <Link
              to="/cart"
              className={`inline-flex items-center justify-center gap-2 min-h-11 rounded-full bg-primary text-on-primary px-6 py-2.5 font-label text-label-lg hover:bg-primary/90 transition-colors duration-state-change ${focusRing}`}
            >
              <Icon name="arrow_back" className="text-title-md" />
              Back to cart
            </Link>
          </section>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
            <div className="lg:col-span-2 min-w-0 space-y-6">
              <ul className="rounded-2xl bg-surface border border-outline-variant divide-y divide-outline-variant">
                {plan.payable.map((item) => {
                  const ws = live.get(item.workshopId);
                  return (
                    <li key={item.workshopId} className="flex gap-4 p-4 sm:p-5">
                      <div className="w-16 h-16 sm:w-20 sm:h-20 shrink-0 overflow-hidden rounded-xl bg-soft-lilac">
                        {ws?.coverImage && <img src={ws.coverImage} alt="" className="w-full h-full object-cover" />}
                      </div>
                      <div className="min-w-0 flex-1 flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between sm:gap-5">
                        <div className="min-w-0">
                          <p className="font-headline text-title-md text-on-surface break-words">{item.title}</p>
                          {ws && (
                            <p className="mt-0.5 font-body text-body-md text-on-surface-muted">
                              {/* As on the cart: no break inside the date or time, none before a dot. */}
                              <span className="whitespace-nowrap">{ws.displayDate || ws.date}</span>
                              {' · '}
                              <span className="whitespace-nowrap">{ws.startTime}</span>
                              {' · '}
                              {ws.city}
                            </p>
                          )}
                        </div>
                        <div className="sm:shrink-0 sm:text-right">
                          <p
                            className={`font-headline text-title-lg tabular-nums ${
                              item.price === 0 ? 'text-success' : 'text-on-surface'
                            }`}
                          >
                            {formatPrice(item.price)}
                          </p>
                          {item.previousPrice != null && (
                            <p className="font-body text-label-sm text-on-surface-muted">
                              Price updated: was {formatPrice(item.previousPrice)}
                            </p>
                          )}
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>

              {plan.dropped.length > 0 && (
                <section
                  aria-labelledby="checkout-left-out"
                  className="rounded-2xl bg-surface border border-outline-variant p-4 sm:p-5 space-y-3"
                >
                  <h2 id="checkout-left-out" className="font-headline text-title-lg text-on-surface">
                    Left out of this order
                  </h2>
                  <ul className="divide-y divide-outline-variant">
                    {plan.dropped.map((item) => (
                      <DroppedRow key={item.workshopId} item={item} />
                    ))}
                  </ul>
                </section>
              )}
            </div>

            <section
              aria-label="Order total"
              className="lg:sticky lg:top-24 rounded-2xl bg-surface border border-outline-variant p-5 sm:p-6 space-y-5"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                <span className="font-label text-label-lg text-on-surface-muted">Total</span>
                <span className="font-headline text-headline-md text-on-surface tabular-nums">
                  {formatPrice(plan.total)}
                </span>
              </div>

              {plan.total > 0 && (
                <fieldset disabled={paying}>
                  <legend className="font-label text-label-lg text-on-surface-muted">Pay with</legend>
                  {/* Side by side only where both fit with room (phones, tablets, from 1440 px); in
                      the narrow 1024-1439 px panel they stack. */}
                  <div className="mt-2 grid grid-cols-[repeat(auto-fit,minmax(8.5rem,1fr))] gap-3">
                    {METHODS.map((m) => (
                      <label
                        key={m.id}
                        className="flex items-center gap-2.5 min-h-12 rounded-xl border border-outline-variant bg-surface px-3.5 py-2 cursor-pointer hover:bg-surface-container-low has-[:checked]:border-primary has-[:checked]:bg-soft-lilac has-[:disabled]:cursor-default transition-colors duration-state-change"
                      >
                        <input
                          type="radio"
                          name="pay-method"
                          value={m.id}
                          checked={method === m.id}
                          onChange={() => setMethod(m.id)}
                          className="w-5 h-5 shrink-0 border-outline text-primary focus:ring-primary"
                        />
                        <Icon name={m.icon} className="text-title-lg text-primary shrink-0" />
                        <span className="font-label text-label-lg text-on-surface">{m.label}</span>
                      </label>
                    ))}
                  </div>
                </fieldset>
              )}

              <button
                type="button"
                onClick={handlePay}
                aria-disabled={paying || undefined}
                className={`w-full inline-flex items-center justify-center gap-2 min-h-11 rounded-full bg-primary text-on-primary px-5 py-3.5 font-label text-label-lg hover:bg-primary/90 aria-disabled:cursor-progress aria-disabled:hover:bg-primary transition-colors duration-state-change ${focusRing}`}
              >
                {paying ? (
                  <>
                    <Icon name="hourglass" className="text-title-md shrink-0 motion-safe:animate-spin" />
                    Processing demo payment…
                  </>
                ) : plan.total > 0 ? (
                  `Pay ${formatPrice(plan.total)}`
                ) : (
                  'Confirm free registration'
                )}
              </button>
            </section>
          </div>
        )}
      </PageTransition>
    </AppShell>
  );
}
