import React from 'react';
import { Link } from 'react-router-dom';
import { motion, useMotionValue, useSpring, useTransform, useReducedMotion } from 'framer-motion';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';

export default function WorkshopCard({ workshop }) {
  const { registrations } = useApp();
  const { currentUser } = useAuth();
  const reduce = useReducedMotion();

  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotateX = useSpring(useTransform(y, [-0.5, 0.5], [10, -10]), { stiffness: 280, damping: 20 });
  const rotateY = useSpring(useTransform(x, [-0.5, 0.5], [-10, 10]), { stiffness: 280, damping: 20 });

  const handleMouseMove = (e) => {
    if (reduce) return;
    const rect = e.currentTarget.getBoundingClientRect();
    x.set((e.clientX - rect.left) / rect.width - 0.5);
    y.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  const regCount = workshop.registeredCount || 0;
  const seatsLeft = Math.max(0, workshop.capacity - regCount);
  const isFull = seatsLeft === 0;
  const userReg = currentUser
    ? registrations.find(
        (r) =>
          r.workshopId === workshop.id &&
          r.participantId === currentUser.uid &&
          r.status !== 'cancelled'
      )
    : null;

  const modeBadgeColor =
    workshop.learningMode === 'Online'
      ? 'bg-soft-blue text-on-soft-blue'
      : workshop.learningMode === 'Hybrid'
      ? 'bg-pastel-pink text-on-pastel-pink'
      : 'bg-mint-green text-on-mint-green';

  return (
    <div style={{ perspective: '900px' }}>
      <motion.article
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={reduce ? undefined : { rotateX, rotateY, transformStyle: 'preserve-3d' }}
        whileHover={reduce ? undefined : { y: -4, scale: 1.015 }}
        whileTap={reduce ? undefined : { scale: 0.985 }}
        className="group rounded-xl bg-surface border border-outline-variant overflow-hidden flex flex-col h-full hover:border-primary/60 hover:shadow-xl transition-shadow duration-state-change"
      >
        <Link to={`/workshops/${workshop.id}`} className="relative h-44 w-full overflow-hidden bg-soft-lilac block">
          <img
            src={workshop.coverImage}
            alt={workshop.title}
            className="h-full w-full object-cover group-hover:scale-[1.03] transition-transform duration-surface-enter"
          />
          <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
            <span className="rounded-full bg-surface/95 backdrop-blur-sm px-3 py-1 font-label text-label-sm text-on-surface shadow-sm">
              {workshop.category}
            </span>
            <span className={`rounded-full px-3 py-1 font-label text-label-sm shadow-sm ${modeBadgeColor}`}>
              {workshop.learningMode || 'In-person'}
            </span>
            {workshop.isDemo && (
              <span className="rounded-full bg-warm-cream/95 border border-outline-variant px-2.5 py-1 font-mono text-[10px] text-on-warm-cream shadow-sm">
                DEMO DATA
              </span>
            )}
          </div>
          {userReg && (
            <span className="absolute top-3 right-3 rounded-full bg-success text-on-success px-3 py-1 font-label text-label-sm flex items-center gap-1 shadow-sm">
              <span className="material-symbols-outlined text-body-md" aria-hidden="true">check_circle</span>
              {userReg.status === 'completed' ? 'Completed' : 'Registered'}
            </span>
          )}
          {!userReg && workshop.status === 'completed' && (
            <span className="absolute top-3 right-3 rounded-full bg-on-surface/85 text-surface px-3 py-1 font-label text-label-sm">
              Completed
            </span>
          )}
        </Link>

        <div className="p-5 flex-1 flex flex-col justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-label-sm text-on-surface-muted mb-1.5">
              <span className="material-symbols-outlined text-body-md text-primary" aria-hidden="true">calendar_today</span>
              <span>{workshop.displayDate || workshop.date} · {workshop.startTime}</span>
            </div>
            <Link to={`/workshops/${workshop.id}`}>
              <h3 className="font-headline text-title-lg text-on-surface group-hover:text-primary transition-colors line-clamp-2">
                {workshop.title}
              </h3>
            </Link>
            <p className="mt-1.5 font-body text-body-md text-on-surface-muted line-clamp-2">
              {workshop.description}
            </p>
          </div>

          <div className="space-y-3 pt-3 border-t border-outline-variant">
            <div className="flex items-center justify-between text-body-md">
              <div className="flex items-center gap-1.5 text-on-surface-muted min-w-0">
                <span className="material-symbols-outlined text-body-md text-primary shrink-0" aria-hidden="true">location_on</span>
                <span className="truncate">{workshop.city} · {workshop.venue}</span>
              </div>
            </div>

            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <img
                  src={workshop.organizerAvatar || '/assets/stitch/avatar_default.png'}
                  alt={workshop.organizerName}
                  className="w-7 h-7 rounded-full object-cover border border-outline-variant shrink-0"
                />
                <span className="font-body text-label-sm text-on-surface truncate">
                  {workshop.organizerName}
                </span>
              </div>
              <span
                className={`font-mono text-mono-sm px-2.5 py-0.5 rounded-full shrink-0 ${
                  isFull
                    ? 'bg-error/10 text-error'
                    : seatsLeft <= 5
                    ? 'bg-warm-cream text-on-warm-cream border border-outline-variant'
                    : 'bg-soft-lilac text-primary'
                }`}
              >
                {regCount}/{workshop.capacity} · {isFull ? 'Full' : `${seatsLeft} left`}
              </span>
            </div>

            <div className="flex items-center gap-2 pt-1">
              <Link
                to={`/workshops/${workshop.id}`}
                className={`flex-1 text-center rounded-full px-4 py-2.5 font-label text-label-lg transition-colors duration-state-change ${
                  userReg
                    ? 'bg-soft-lilac text-primary hover:bg-surface-container-high'
                    : 'bg-primary text-on-primary hover:bg-primary/90'
                }`}
              >
                {userReg ? 'View Details' : isFull ? 'View Session' : 'Explore & Register'}
              </Link>
              {userReg && (
                <Link
                  to={`/communities/${workshop.id}`}
                  className="inline-flex items-center justify-center rounded-full border border-outline-variant bg-surface px-3.5 py-2.5 text-primary hover:bg-soft-lilac transition-colors"
                  title="Open Community Chat"
                  aria-label="Open Community Chat"
                >
                  <span className="material-symbols-outlined text-title-md">forum</span>
                </Link>
              )}
            </div>
          </div>
        </div>
      </motion.article>
    </div>
  );
}
