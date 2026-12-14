import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import AppShell from '../../components/navigation/AppShell';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import CertificateModal from '../../components/common/CertificateModal';
import { useAuth } from '../../context/AuthContext';
import { useApp } from '../../context/AppContext';
import { useToast } from '../../context/ToastContext';
import Icon from '../../components/common/Icon';
import OrderLine from '../../components/orders/OrderLine';
import OrdersList from '../../components/orders/OrdersList';
import { subscribeUserOrders } from '../../services/orderService';
import { formatPrice } from '../../utils/pricing';

export default function MyRegistrationsPage() {
  const { currentUser } = useAuth();
  const { workshops, registrations, loadingData, cancelRegistration } = useApp();
  const { showToast } = useToast();

  const [tab, setTab] = useState('upcoming');
  const [cancelTarget, setCancelTarget] = useState(null);
  const [certTarget, setCertTarget] = useState(null);
  const [busy, setBusy] = useState(false);
  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(true);

  useEffect(() => {
    if (!currentUser?.uid) return undefined;
    setOrdersLoading(true);
    return subscribeUserOrders(
      currentUser.uid,
      (list) => {
        setOrders(list);
        setOrdersLoading(false);
      },
      () => setOrdersLoading(false)
    );
  }, [currentUser?.uid]);

  const myRegs = registrations.filter((r) => r.participantId === currentUser?.uid);

  const upcoming = myRegs.filter((r) => {
    const ws = workshops.find((w) => w.id === r.workshopId);
    return r.status !== 'cancelled' && ws?.status === 'upcoming';
  });
  const completed = myRegs.filter((r) => {
    const ws = workshops.find((w) => w.id === r.workshopId);
    return r.status !== 'cancelled' && (ws?.status === 'completed' || r.status === 'completed');
  });
  const cancelled = myRegs.filter((r) => r.status === 'cancelled');

  const activeList = tab === 'upcoming' ? upcoming : tab === 'completed' ? completed : cancelled;

  const handleConfirmCancel = async () => {
    if (!cancelTarget) return;
    setBusy(true);
    const res = await cancelRegistration(cancelTarget.docId || cancelTarget.workshopId);
    setBusy(false);
    setCancelTarget(null);
    if (res.ok) {
      showToast('Registration cancelled and seat restored.', 'info');
    } else {
      showToast(res.error || 'Could not cancel registration.', 'error');
    }
  };

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-headline-lg text-on-surface">My Registrations</h1>
            <p className="font-body text-body-lg text-on-surface-muted mt-1">
              Manage your passes, attendance records, and workshop community access.
            </p>
          </div>
          <Link
            to="/discover"
            className="rounded-full bg-primary text-on-primary px-5 py-2.5 min-h-11 inline-flex items-center font-label text-label-lg self-start"
          >
            + Find Workshops
          </Link>
        </div>

        <div className="flex flex-wrap gap-2 border-b border-outline-variant pb-3">
          {[
            { id: 'upcoming', label: 'Upcoming', count: upcoming.length },
            { id: 'completed', label: 'Completed', count: completed.length },
            { id: 'cancelled', label: 'Cancelled', count: cancelled.length },
            { id: 'orders', label: 'Orders', count: orders.length },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`rounded-full px-4 py-2 min-h-11 font-label text-label-lg inline-flex items-center gap-2 transition-colors ${
                tab === t.id
                  ? 'bg-primary text-on-primary'
                  : 'bg-surface border border-outline-variant text-on-surface-muted hover:text-on-surface'
              }`}
            >
              <span>{t.label}</span>
              <span
                className={`rounded-full px-2 py-0.5 font-mono text-mono-sm ${
                  tab === t.id ? 'bg-on-primary/20 text-on-primary' : 'bg-soft-lilac text-primary'
                }`}
              >
                {t.count}
              </span>
            </button>
          ))}
        </div>

        {tab === 'orders' ? (
          <OrdersList orders={orders} loading={ordersLoading} />
        ) : loadingData ? (
          <div className="rounded-2xl bg-surface border border-outline-variant p-10 text-center font-body text-body-md text-on-surface-muted">
            Loading your registrations...
          </div>
        ) : activeList.length === 0 ? (
          <div className="rounded-2xl bg-surface border border-outline-variant p-12 text-center space-y-3">
            <Icon name="confirmation_number" weight="duotone" className="text-display-lg text-primary" />
            <h2 className="font-headline text-title-lg text-on-surface">No {tab} registrations</h2>
            <p className="font-body text-body-md text-on-surface-muted">
              {tab === 'upcoming'
                ? 'Explore workshops in your city to reserve your seat.'
                : `You have no ${tab} workshop registrations.`}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {activeList.map((reg) => {
              const ws = workshops.find((w) => w.id === reg.workshopId);
              if (!ws) return null;

              return (
                <div
                  key={reg.docId || reg.id}
                  className="rounded-2xl bg-surface border border-outline-variant p-5 flex flex-col xl:flex-row xl:items-center justify-between gap-5"
                >
                  <div className="flex items-start gap-4 min-w-0">
                    <img
                      src={ws.coverImage}
                      alt={ws.title}
                      className="w-16 h-16 sm:w-24 sm:h-24 rounded-xl object-cover shrink-0 bg-soft-lilac"
                    />
                    <div className="space-y-1.5 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-mono-sm bg-surface-container-low border border-outline-variant px-2.5 py-0.5 rounded-full text-on-surface">
                          {reg.id}
                        </span>
                        <span
                          className={`rounded-full px-2.5 py-0.5 font-label text-label-sm capitalize ${
                            reg.status === 'cancelled'
                              ? 'bg-error/10 text-error'
                              : reg.status === 'completed' || ws.status === 'completed'
                              ? 'bg-soft-blue text-on-soft-blue'
                              : 'bg-mint-green text-on-mint-green'
                          }`}
                        >
                          {reg.status === 'cancelled'
                            ? 'Cancelled'
                            : ws.status === 'completed'
                            ? 'Completed'
                            : 'Confirmed'}
                        </span>
                        {reg.status === 'cancelled' && reg.refundStatus === 'refunded-demo' && (
                          <span className="rounded-full px-2.5 py-0.5 font-label text-label-sm bg-soft-blue text-on-soft-blue">
                            Refunded (demo)
                          </span>
                        )}
                        {(reg.attendance === 'present' || ws.status === 'completed' || reg.status === 'completed') && (
                      <button
                        type="button"
                        onClick={() => setCertTarget({ workshop: ws, passId: reg.id })}
                        className="rounded-full bg-mint-green text-on-mint-green px-4 py-2 min-h-11 font-label text-label-lg hover:opacity-90 inline-flex items-center justify-center gap-1.5"
                      >
                        <Icon name="workspace_premium" className="text-title-md" />
                        View Certificate
                      </button>
                    )}

                    {reg.status !== 'cancelled' && (
                          <span
                            className={`rounded-full px-2.5 py-0.5 font-label text-label-sm capitalize ${
                              reg.attendance === 'present'
                                ? 'bg-success text-on-success'
                                : reg.attendance === 'absent'
                                ? 'bg-error/10 text-error'
                                : 'bg-surface-container-low border border-outline-variant text-on-surface-muted'
                            }`}
                          >
                            Attendance: {reg.attendance === 'unmarked' ? 'Pending' : reg.attendance}
                          </span>
                        )}
                      </div>

                      <Link
                        to={`/workshops/${ws.id}`}
                        className="font-headline text-title-lg text-on-surface hover:text-primary block break-words"
                      >
                        {ws.title}
                      </Link>
                      <p className="font-body text-body-md text-on-surface-muted">
                        {ws.displayDate || ws.date} · {ws.startTime} – {ws.endTime} · {ws.venue}, {ws.city}
                      </p>
                      <OrderLine reg={reg} />
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                    <Link
                      to={`/workshops/${ws.id}`}
                      className="rounded-full border border-outline-variant bg-surface px-4 py-2 min-h-11 font-label text-label-lg text-on-surface hover:bg-surface-container-low inline-flex items-center justify-center"
                    >
                      View Details
                    </Link>

                    {(reg.attendance === 'present' || ws.status === 'completed' || reg.status === 'completed') && (
                      <button
                        type="button"
                        onClick={() => setCertTarget({ workshop: ws, passId: reg.id })}
                        className="rounded-full bg-mint-green text-on-mint-green px-4 py-2 min-h-11 font-label text-label-lg hover:opacity-90 inline-flex items-center justify-center gap-1.5"
                      >
                        <Icon name="workspace_premium" className="text-title-md" />
                        View Certificate
                      </button>
                    )}

                    {reg.status !== 'cancelled' && (
                      <Link
                        to={`/communities/${ws.id}`}
                        className="rounded-full bg-soft-lilac text-primary px-4 py-2 min-h-11 font-label text-label-lg hover:bg-surface-container-high inline-flex items-center justify-center gap-1.5"
                      >
                        <Icon name="forum" className="text-title-md" />
                        Open Community
                      </Link>
                    )}

                    {reg.status !== 'cancelled' && ws.status === 'upcoming' && (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() =>
                          setCancelTarget({
                            docId: reg.docId,
                            workshopId: reg.workshopId,
                            title: ws.title,
                            pricePaid: Number(reg.pricePaid) || 0,
                          })
                        }
                        className="rounded-full border border-error/30 text-error px-4 py-2 min-h-11 font-label text-label-lg hover:bg-error/5"
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(cancelTarget)}
        title="Cancel registration?"
        message={`Are you sure you want to cancel your pass for "${cancelTarget?.title}"? Your seat will be released and community access removed.${
          cancelTarget?.pricePaid > 0
            ? ` Your ${formatPrice(cancelTarget.pricePaid)} will be marked Refunded (demo). No real money moves.`
            : ''
        }`}
        confirmLabel={busy ? 'Cancelling...' : 'Cancel Registration'}
        destructive
        onConfirm={handleConfirmCancel}
        onCancel={() => setCancelTarget(null)}
      />

      <CertificateModal
        open={Boolean(certTarget)}
        participantName={currentUser?.fullName || 'Participant'}
        workshop={certTarget?.workshop}
        passId={certTarget?.passId}
        onClose={() => setCertTarget(null)}
      />
    </AppShell>
  );
}
