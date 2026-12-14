import React from 'react';
import { Link } from 'react-router-dom';
import Icon from '../common/Icon';
import { formatOrderNumber } from '../../utils/checkout';
import { formatAmount, formatPrice } from '../../utils/pricing';

const formatDate = (ms) =>
  ms == null ? '' : new Date(ms).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

// The Orders tab on Passes: one linked row per order. A processing order shows "Finishing…"; only
// its own order page reconciles it.
export default function OrdersList({ orders, loading }) {
  if (loading) {
    return (
      <div className="rounded-2xl bg-surface border border-outline-variant p-10 text-center font-body text-body-md text-on-surface-muted">
        Loading your orders...
      </div>
    );
  }
  if (orders.length === 0) {
    return (
      <div className="rounded-2xl bg-surface border border-outline-variant p-12 text-center space-y-3">
        <Icon name="receipt" weight="duotone" className="text-display-lg text-primary" />
        <h2 className="font-headline text-title-lg text-on-surface">No orders yet</h2>
        <p className="font-body text-body-md text-on-surface-muted">Workshops you check out appear here.</p>
      </div>
    );
  }
  return (
    <ul className="space-y-3">
      {orders.map((order) => {
        const count = order.items?.length || 0;
        const done = order.status === 'completed';
        return (
          <li key={order.id}>
            <Link
              to={`/orders/${order.id}`}
              className="rounded-2xl bg-surface border border-outline-variant p-5 min-h-11 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 hover:bg-surface-container-low focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              <div className="min-w-0 space-y-1">
                <p className="font-mono text-mono-sm text-on-surface">{formatOrderNumber(order.id)}</p>
                <p className="font-body text-body-md text-on-surface-muted">
                  {[formatDate(order.createdAtMs), `${count} workshop${count === 1 ? '' : 's'}`].filter(Boolean).join(' · ')}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span className="font-headline text-title-md text-on-surface">
                  {/* An order that cost money shows an amount (₹0 once all of it is refunded); a free one "Free". */}
                  {(order.total > 0 ? formatAmount : formatPrice)(order.amountPaid ?? order.total)}
                </span>
                <span
                  className={`rounded-full px-2.5 py-0.5 font-label text-label-sm ${
                    done ? 'bg-mint-green text-on-mint-green' : 'bg-soft-blue text-on-soft-blue'
                  }`}
                >
                  {done ? 'Completed' : 'Finishing…'}
                </span>
              </div>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
