import React, { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

export function PageTransition({ children, className = '' }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, ease: [0.2, 0, 0, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function AnimatedCounter({ value = 0, suffix = '' }) {
  const reduce = useReducedMotion();
  const target = Number(value) || 0;
  const [display, setDisplay] = useState(reduce ? target : 0);

  useEffect(() => {
    if (reduce) {
      setDisplay(target);
      return;
    }
    let frame;
    const duration = 500;
    const start = performance.now();
    const from = 0;

    const tick = (now) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(from + (target - from) * eased));
      if (progress < 1) {
        frame = requestAnimationFrame(tick);
      }
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target, reduce]);

  return (
    <span>
      {display}
      {suffix}
    </span>
  );
}

export function AnimatedProgressBar({ percent = 0, className = '' }) {
  const reduce = useReducedMotion();
  return (
    <div className={`h-2 w-full rounded-full bg-surface-container-high overflow-hidden ${className}`}>
      <motion.div
        initial={reduce ? false : { width: 0 }}
        animate={{ width: `${Math.min(100, Math.max(0, percent))}%` }}
        transition={{ duration: 0.55, ease: [0.2, 0, 0, 1] }}
        className="h-full rounded-full bg-primary"
      />
    </div>
  );
}

export function SkeletonCard() {
  return (
    <div className="rounded-xl bg-surface border border-outline-variant overflow-hidden motion-safe:animate-pulse">
      <div className="h-44 w-full bg-soft-lilac" />
      <div className="p-5 space-y-3">
        <div className="h-3 w-28 rounded-full bg-surface-container-high" />
        <div className="h-5 w-3/4 rounded-full bg-surface-container-high" />
        <div className="h-3 w-full rounded-full bg-surface-container-low" />
        <div className="h-3 w-2/3 rounded-full bg-surface-container-low" />
        <div className="pt-3 border-t border-outline-variant flex items-center justify-between">
          <div className="h-6 w-24 rounded-full bg-soft-lilac" />
          <div className="h-8 w-28 rounded-full bg-soft-lilac" />
        </div>
      </div>
    </div>
  );
}
