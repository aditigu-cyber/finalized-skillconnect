import React from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { isFirebaseConfigured } from '../../firebase/config';
import Hero3DCanvas from '../../components/common/Hero3DCanvas';
import Icon from '../../components/common/Icon';

export default function WelcomePage() {
  const reduce = useReducedMotion();

  return (
    <div className="min-h-screen w-full bg-soft-lilac text-on-surface flex flex-col justify-between px-6 py-8 relative overflow-hidden">
      {/* Subtle 3D Floating Geometric Accents */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <motion.div
          animate={reduce ? {} : { y: [0, -14, 0], rotate: [0, 8, 0] }}
          transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute -top-12 -right-12 w-56 h-56 rounded-[36px] bg-lavender/35 blur-[1px] rotate-12"
        />
        <motion.div
          animate={reduce ? {} : { y: [0, 12, 0], rotate: [0, -6, 0] }}
          transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute bottom-16 -left-14 w-44 h-44 rounded-full bg-pastel-pink/55"
        />
        <motion.div
          animate={reduce ? {} : { y: [0, -10, 0] }}
          transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
          className="hidden sm:block absolute top-1/3 right-12 w-16 h-16 rounded-2xl bg-mint-green/80 border border-surface shadow-sm rotate-12"
        />
      </div>

      <div className="w-full max-w-md mx-auto flex-1 flex flex-col justify-between gap-8 relative z-10">
        {/* Top Brand & Step Indicator */}
        <header className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-primary text-on-primary flex items-center justify-center shadow-sm">
              <Icon name="diversity_3" className="text-headline-md" aria-hidden="true" />
            </div>
            <div className="flex flex-col">
              <span className="font-headline text-title-lg text-on-surface leading-none">SkillConnect</span>
              <span className="font-body text-label-sm text-on-surface-muted mt-0.5">Learn Together. Grow Together.</span>
            </div>
          </div>
          <div className="flex items-center gap-1.5" aria-label="Onboarding step 1 of 6">
            <span className="w-6 h-2 rounded-full bg-primary" />
            <span className="w-2 h-2 rounded-full bg-outline" />
            <span className="w-2 h-2 rounded-full bg-outline" />
            <span className="w-2 h-2 rounded-full bg-outline" />
            <span className="w-2 h-2 rounded-full bg-outline" />
            <span className="w-2 h-2 rounded-full bg-outline" />
          </div>
        </header>

        {/* Hero Illustration with CSS 3D Perspective & Copy */}
        <motion.section
          initial={reduce ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.2, 0, 0, 1] }}
          className="flex flex-col items-center text-center gap-6 my-auto"
        >
          <div style={{ perspective: '1000px' }} className="w-full">
            <motion.div
              whileHover={reduce ? {} : { rotateX: 5, rotateY: -6, scale: 1.02 }}
              transition={{ type: 'spring', stiffness: 220, damping: 20 }}
              className="w-full rounded-2xl bg-surface p-3 shadow-md border border-outline-variant overflow-hidden relative"
            >
              <Hero3DCanvas className="w-full h-56 rounded-xl bg-gradient-to-br from-soft-lilac via-surface to-soft-blue/40" />
              <div className="mt-2 flex items-center justify-between px-2 text-left">
                <span className="font-label text-label-sm text-primary">Interactive 3D Community Space</span>
                <span className="font-mono text-mono-sm text-on-surface-muted">Move cursor to orbit</span>
              </div>
            </motion.div>
          </div>

          <div className="space-y-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-surface px-3.5 py-1 font-label text-label-sm text-primary border border-outline-variant shadow-sm">
              <Icon name="auto_awesome" className="text-body-md" aria-hidden="true" />
              Community Skill-Building Platform
            </span>
            <h1 className="font-display text-display-lg-mobile sm:text-headline-lg text-on-surface">
              Your next skill starts with a community.
            </h1>
            <p className="font-body text-body-lg text-on-surface-muted">
              Discover hands-on local & online workshops, join dedicated workshop group chats, and track your learning journey in one place.
            </p>
          </div>
        </motion.section>

        {/* Primary Actions */}
        <footer className="space-y-4">
          {!isFirebaseConfigured && (
            <div className="rounded-xl bg-warm-cream border border-outline-variant p-3 text-left font-body text-label-sm text-on-warm-cream">
              <strong>Firebase setup required:</strong> Copy <code className="font-mono">.env.example</code> to <code className="font-mono">.env</code> with your Firebase Spark project keys.
            </div>
          )}

          <div className="flex flex-col gap-3">
            <Link
              to="/register"
              className="w-full rounded-full bg-primary text-on-primary py-3.5 px-6 font-label text-label-lg text-center hover:bg-primary/90 active:scale-[0.99] transition-all shadow-sm"
            >
              Get Started
            </Link>
            <Link
              to="/login"
              className="w-full rounded-full bg-surface border border-outline-variant text-on-surface py-3.5 px-6 font-label text-label-lg text-center hover:bg-surface-container-low active:scale-[0.99] transition-all"
            >
              I already have an account · Login
            </Link>
          </div>
        </footer>
      </div>
    </div>
  );
}
