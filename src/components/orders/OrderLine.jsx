import React from 'react';
import { Link } from 'react-router-dom';
import Icon from '../common/Icon';
import { formatOrderNumber } from '../../utils/checkout';
import { formatPrice } from '../../utils/pricing';

// "Order SC-XXXXXX · Paid ₹999 (demo)" (or "· Free") as a link to the order page. Nothing for a
// registration without an order (the seeded legacy pass).
export default function OrderLine({ reg, className = '' }) {
  if (!reg?.orderId) return null;
  const paid = Number(reg.pricePaid) > 0;
  return (
    <Link
      to={`/orders/${reg.orderId}`}
      className={`inline-flex min-h-11 items-center gap-2 rounded-lg font-body text-body-md text-primary hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${className}`}
    >
      <Icon name="receipt" className="text-title-md shrink-0" />
      <span className="min-w-0 break-words">
        Order {formatOrderNumber(reg.orderId)} ·{' '}
        {paid ? <span className="whitespace-nowrap">Paid {formatPrice(reg.pricePaid)} (demo)</span> : 'Free'}
      </span>
    </Link>
  );
}
