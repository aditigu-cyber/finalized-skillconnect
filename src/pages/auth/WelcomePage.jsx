import React from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { isFirebaseConfigured } from '../../firebase/config';
import Hero3DCanvas from '../../components/common/Hero3DCanvas';
import BrandMark from '../../components/common/BrandMark';
import Icon from '../../components/common/Icon';

export default function WelcomePage() {
  const reduce = useReducedMotion();
  const enter = {
    initial: reduce ? false : { opacity: 0, y: 18 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.45, ease: [0.2, 0, 0, 1] },
  };

  return (
    <div className="min-h-screen w-full bg-soft-lilac text-on-surface flex flex-col px-6 py-8 lg:px-10 relative overflow-hidden">
      <div className="w-full max-w-md lg:max-w-6xl mx-auto flex-1 flex flex-col gap-8 lg:gap-10">
        {/* Top Brand & Step Indicator */}
        <header className="relative z-10 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <BrandMark className="w-11 h-11 shrink-0 text-primary" />
            <div className="flex flex-col">
              <span className="font-headline text-title-lg text-on-surface leading-none">SkillConnect</span>
              <span className="font-body text-label-sm text-on-surface-muted mt-0.5 text-balance">Learn Together. Grow Together.</span>
            </div>
          </div>
          <div className="flex items-center gap-1.5" role="img" aria-label="Onboarding step 1 of 6">
            <span className="w-6 h-2 rounded-full bg-primary" />
            <span className="w-2 h-2 rounded-full bg-outline" />
            <span className="w-2 h-2 rounded-full bg-outline" />
            <span className="w-2 h-2 rounded-full bg-outline" />
            <span className="w-2 h-2 rounded-full bg-outline" />
            <span className="w-2 h-2 rounded-full bg-outline" />
          </div>
        </header>

        {/* Below 1024 px: illustration, copy, then the buttons at the foot of the screen.
            From 1024 px: copy and buttons on the left, illustration on the right. */}
        <main className="flex-1 flex flex-col gap-6 lg:grid lg:grid-cols-2 lg:items-center lg:gap-16">
          <motion.div {...enter} className="relative mt-auto lg:mt-0 lg:col-start-2 lg:row-start-1">
            {/* Decorative shapes, anchored to the illustration card so they frame it at every width
                (behind three of its corners) instead of floating in the empty page. */}
            <div className="pointer-events-none" aria-hidden="true">
              <motion.div
                animate={reduce ? {} : { y: [0, -14, 0], rotate: [0, 8, 0] }}
                transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
                className="absolute -top-10 -right-12 lg:-top-14 lg:-right-10 w-44 h-44 lg:w-56 lg:h-56 rounded-[36px] bg-lavender/35 blur-[1px] rotate-12"
              />
              <motion.div
                animate={reduce ? {} : { y: [0, 12, 0], rotate: [0, -6, 0] }}
                transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
                className="absolute -bottom-14 -left-14 lg:-bottom-16 lg:-left-12 w-36 h-36 lg:w-44 lg:h-44 rounded-full bg-pastel-pink/55"
              />
              <motion.div
                animate={reduce ? {} : { y: [0, -10, 0] }}
                transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
                className="hidden sm:block absolute -top-4 -left-8 w-16 h-16 rounded-2xl bg-mint-green/80 border border-surface shadow-sm rotate-12"
              />
            </div>

            {/* Hero Illustration with CSS 3D Perspective */}
            <div style={{ perspective: '1000px' }} className="relative w-full">
              <motion.div
                whileHover={reduce ? {} : { rotateX: 5, rotateY: -6, scale: 1.02 }}
                transition={{ type: 'spring', stiffness: 220, damping: 20 }}
                className="w-full rounded-2xl bg-surface p-3 shadow-md border border-outline-variant overflow-hidden relative"
              >
                <Hero3DCanvas className="w-full h-56 lg:h-80 xl:h-96 rounded-xl bg-gradient-to-br from-soft-lilac via-surface to-soft-blue/40" />
                <div className="mt-2 flex flex-wrap items-center justify-between gap-x-3 gap-y-0.5 px-2 text-left">
                  <span className="font-label text-label-sm text-primary whitespace-nowrap">Interactive 3D Community Space</span>
                  {!reduce && (
                    <span className="font-mono text-mono-sm text-on-surface-muted whitespace-nowrap">Move cursor to orbit</span>
                  )}
                </div>
              </motion.div>
            </div>
          </motion.div>

          {/* `contents` below 1024 px lets the copy and the buttons take their own places in the
              stacked column; from 1024 px they form the left column together. */}
          <div className="contents lg:flex lg:flex-col lg:gap-8 lg:col-start-1 lg:row-start-1">
            <motion.div {...enter} className="relative space-y-3 text-center lg:text-left">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-surface px-3.5 py-1 font-label text-label-sm text-primary border border-outline-variant shadow-sm">
                <Icon name="auto_awesome" className="text-body-md" aria-hidden="true" />
                Community Skill-Building Platform
              </span>
              <h1 className="font-display text-display-lg text-on-surface">
                Your next skill starts with a&nbsp;community.
              </h1>
              <p className="font-body text-body-lg text-on-surface-muted">
                Discover hands-on local & online workshops, join dedicated workshop group chats, and track your learning journey in one place.
              </p>
            </motion.div>

            {/* Primary Actions */}
            <div className="relative mt-auto pt-2 lg:mt-0 lg:pt-0 space-y-4">
              {!isFirebaseConfigured && (
                <div className="rounded-xl bg-warm-cream border border-outline-variant p-3 text-left font-body text-label-sm text-on-warm-cream">
                  <strong>Firebase setup required:</strong> Copy <code className="font-mono">.env.example</code> to <code className="font-mono">.env</code> with your Firebase Spark project keys.
                </div>
              )}

              <div className="flex flex-col gap-3 lg:flex-row lg:flex-wrap">
                <Link
                  to="/register"
                  className="w-full lg:w-auto rounded-full bg-primary text-on-primary py-3.5 px-6 lg:px-8 font-label text-label-lg text-center hover:bg-primary/90 active:scale-[0.99] transition-all shadow-sm"
                >
                  Get Started
                </Link>
                <Link
                  to="/login"
                  className="w-full lg:w-auto rounded-full bg-surface border border-outline-variant text-on-surface py-3.5 px-6 lg:px-8 font-label text-label-lg text-center hover:bg-surface-container-low active:scale-[0.99] transition-all"
                >
                  I already have an account · Login
                </Link>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
