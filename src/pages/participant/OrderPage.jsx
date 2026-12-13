import React, { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import AppShell from '../../components/navigation/AppShell';
import { PageTransition } from '../../components/common/MotionPrimitives';
import Icon from '../../components/common/Icon';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';
import { formatPrice } from '../../utils/pricing';
import {
  METHOD_LABEL,
  STALE_ORDER_MS,
  formatOrderNumber,
  isStaleProcessing,
} from '../../utils/checkout';
import { reconcileStaleOrder, subscribeOrder } from '../../services/orderService';

const focusRing =
  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary';

const PASSES_LINK = `inline-flex items-center justify-center gap-2 min-h-11 rounded-full bg-primary text-on-primary px-6 py-2.5 font-label text-label-lg hover:bg-primary/90 transition-colors duration-state-change ${focusRing}`;

const formatOrderDate = (ms) =>
  new Date(ms).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

function Panel({ children }) {
  return (
    <div className="rounded-2xl bg-surface border border-outline-variant p-10 text-center space-y-4">
      {children}
    </div>
  );
}

export default function OrderPage() {
  const { orderId } = useParams();
  const { currentUser } = useAuth();
  const { registrations } = useApp();
  const uid = currentUser?.uid;

  // The live order and the id it belongs to; until this id's first snapshot it is undefined
  // (loading). null means not found or not this participant's.
  const [snapshot, setSnapshot] = useState({ id: null, order: undefined });
  useEffect(
    () =>
      subscribeOrder(
        orderId,
        (order) => setSnapshot({ id: orderId, order }),
        (err) => {
          console.warn('Order listener error:', err);
          setSnapshot({ id: orderId, order: null });
        }
      ),
    [orderId]
  );
  const order = snapshot.id === orderId ? snapshot.order : undefined;

  // A 'processing' order is reconciled once it is STALE_ORDER_MS old (its tab closed mid-checkout);
  // a younger one may still be checking out elsewhere, so it waits, and a timer re-checks it when
  // it comes of age (ruling T4c). The ref keeps it to one attempt per order, StrictMode included.
  const reconciledRef = useRef(null);
  const [clock, setClock] = useState(0);
  useEffect(() => {
    if (order?.status !== 'processing' || !uid) return undefined;
    if (isStaleProcessing(order, Date.now())) {
      if (reconciledRef.current !== order.id) {
        reconciledRef.current = order.id;
        reconcileStaleOrder(order, uid).catch((err) => console.warn('Could not reconcile the order.', err));
      }
      return undefined;
    }
    // No server time yet: the next snapshot brings it.
    if (typeof order.createdAtMs !== 'number') return undefined;
    const timer = setTimeout(() => setClock((c) => c + 1), order.createdAtMs + STALE_ORDER_MS - Date.now());
    return () => clearTimeout(timer);
  }, [order, uid, clock]);

  if (order === undefined) {
    return (
      <AppShell>
        <div
          role="status"
          className="rounded-2xl bg-surface border border-outline-variant p-10 text-center font-body text-body-md text-on-surface-muted"
        >
          Loading your order…
        </div>
      </AppShell>
    );
  }

  if (order === null) {
    return (
      <AppShell>
        <Panel>
          <h1 className="font-headline text-headline-md text-on-surface">Order not found</h1>
          <Link to="/registrations" className={PASSES_LINK}>
            Go to Passes
          </Link>
        </Panel>
      </AppShell>
    );
  }

  const number = formatOrderNumber(order.id);

  if (order.status !== 'completed') {
    return (
      <AppShell>
        <Panel>
          <Icon name="hourglass" weight="duotone" className="block mx-auto text-display-lg text-primary motion-safe:animate-spin" />
          <h1 className="font-headline text-headline-md text-on-surface">Finishing your order…</h1>
          <p className="font-mono text-mono-sm text-on-surface-muted">Order {number}</p>
        </Panel>
      </AppShell>
    );
  }

  const items = order.items || [];
  const isRegistered = (item) => order.outcomes?.[item.workshopId] === 'registered';
  const anyRegistered = items.some(isRegistered);
  const refunded = items.filter((item) => !isRegistered(item)).reduce((sum, item) => sum + item.price, 0);
  // The participant's active pass from this order, once their registrations have arrived.
  const passFor = (workshopId) =>
    registrations.find(
      (r) =>
        r.workshopId === workshopId &&
        r.participantId === uid &&
        r.orderId === order.id &&
        r.status !== 'cancelled'
    );

  return (
    <AppShell>
      <PageTransition className="space-y-6">
        <div className="space-y-3">
          <h1 className="flex items-center gap-3 font-display text-headline-lg text-on-surface">
            <Icon
              name={anyRegistered ? 'check_circle' : 'error'}
              weight="duotone"
              className={`text-headline-lg shrink-0 ${anyRegistered ? 'text-success' : 'text-error'}`}
            />
            {anyRegistered ? 'Order confirmed' : 'No seats were registered'}
          </h1>
          <div>
            <h2 className="font-mono text-body-lg text-on-surface">Order {number}</h2>
            <p className="font-body text-body-md text-on-surface-muted">
              {/* No break inside the date or the method, and none before the dot. */}
              {order.createdAtMs != null && (
                <>
                  <span className="whitespace-nowrap">{formatOrderDate(order.createdAtMs)}</span>
                  {' · '}
                </>
              )}
              <span className="whitespace-nowrap">{METHOD_LABEL[order.method]}</span>
            </p>
          </div>
          <p className="flex w-fit max-w-full items-start gap-2.5 rounded-xl border border-lavender bg-soft-lilac px-4 py-2.5 font-body text-body-md text-on-soft-lilac">
            <Icon name="info" className="text-title-lg text-primary shrink-0" />
            <span>Demo payment: no money was charged.</span>
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          <ul className="lg:col-span-2 min-w-0 rounded-2xl bg-surface border border-outline-variant divide-y divide-outline-variant">
            {items.map((item) => {
              const registered = isRegistered(item);
              const pass = registered ? passFor(item.workshopId) : null;
              return (
                <li
                  key={item.workshopId}
                  className="p-4 sm:p-5 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-5"
                >
                  <div className="min-w-0 space-y-1.5">
                    <p className="font-headline text-title-md text-on-surface break-words">{item.title}</p>
                    {registered ? (
                      <p className="flex flex-wrap items-center gap-x-3 gap-y-1 font-body text-body-md">
                        <span className="inline-flex items-center gap-1.5 text-success font-semibold">
                          <Icon name="check_circle" className="text-title-md shrink-0" />
                          Registered
                        </span>
                        {pass?.passCode && (
                          <span className="font-mono text-mono-sm text-on-surface-muted">Pass {pass.passCode}</span>
                        )}
                      </p>
                    ) : (
                      <p className="flex items-start gap-1.5 font-body text-body-md text-on-surface-muted">
                        <Icon name="error" className="text-title-md shrink-0 mt-px" />
                        <span>Not registered · Refunded (demo)</span>
                      </p>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 sm:flex-col sm:flex-nowrap sm:items-end sm:shrink-0">
                    <p
                      className={`font-headline text-title-lg tabular-nums ${
                        !registered ? 'text-on-surface-muted line-through decoration-1' : item.price === 0 ? 'text-success' : 'text-on-surface'
                      }`}
                    >
                      {formatPrice(item.price)}
                    </p>
                    {pass && (
                      <Link
                        to={`/communities/${item.workshopId}`}
                        className={`inline-flex items-center gap-1.5 min-h-11 rounded-full bg-soft-lilac text-primary px-4 font-label text-label-lg hover:bg-surface-container-high transition-colors duration-state-change ${focusRing}`}
                      >
                        <Icon name="forum" className="text-title-md" />
                        Open community
                      </Link>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>

          <section
            aria-label="Order summary"
            className="lg:sticky lg:top-24 rounded-2xl bg-surface border border-outline-variant p-5 sm:p-6 space-y-5"
          >
            <dl className="space-y-3">
              <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                <dt className="font-label text-label-lg text-on-surface-muted">Amount paid</dt>
                <dd className="font-headline text-headline-md text-on-surface tabular-nums">
                  {formatPrice(order.amountPaid)}
                </dd>
              </div>
              {refunded > 0 && (
                <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                  <dt className="font-label text-label-lg text-on-surface-muted">Refunded (demo)</dt>
                  <dd className="font-headline text-title-lg text-on-surface tabular-nums">{formatPrice(refunded)}</dd>
                </div>
              )}
            </dl>
            <Link to="/registrations" className={`w-full ${PASSES_LINK}`}>
              <Icon name="confirmation_number" className="text-title-md" />
              Go to Passes
            </Link>
          </section>
        </div>
      </PageTransition>
    </AppShell>
  );
}
