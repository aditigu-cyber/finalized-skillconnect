import React from 'react';
import { Link } from 'react-router-dom';
import BrandMark from '../common/BrandMark';

/**
 * Frame for the sign-up, login and forgot-password screens.
 *
 * Below 1024 px: one centred column, 28rem wide, holding the header and the form card. The
 * tagline sits under the header wordmark from 768 to 1023 px.
 * From 1024 px: the header spans a max-w-6xl container, and below it a brand panel (mark,
 * tagline, the welcome page's description sentence) sits beside the form card; the panel
 * carries the tagline then, so the header shows the wordmark alone.
 *
 * `headerAction` sits on the right of the header (for example the "Login" link);
 * `children` is the form card and anything stacked with it.
 */
export default function AuthLayout({ headerAction, children }) {
  return (
    <div className="min-h-screen w-full bg-soft-lilac text-on-surface flex flex-col px-6 py-8 lg:px-10">
      <div className="w-full max-w-md lg:max-w-6xl mx-auto my-auto lg:my-0 lg:flex-1 flex flex-col gap-6 lg:gap-10">
        <header className="flex items-center justify-between gap-3">
          <Link to="/" className="flex items-center gap-2 min-h-11">
            <BrandMark className="w-9 h-9 md:w-11 md:h-11 shrink-0 text-primary" />
            <span className="flex flex-col">
              <span className="font-headline text-title-lg text-on-surface leading-none">SkillConnect</span>
              <span className="hidden md:block lg:hidden font-body text-label-sm text-on-surface-muted mt-0.5">
                Learn Together. Grow Together.
              </span>
            </span>
          </Link>
          {headerAction}
        </header>

        <main className="lg:flex-1 lg:grid lg:grid-cols-[minmax(0,1fr)_28rem] lg:items-center lg:gap-16 xl:gap-24">
          <div className="hidden lg:flex flex-col items-start gap-6">
            <BrandMark className="w-24 h-24 text-primary" />
            <p className="font-display text-display-lg text-on-surface text-balance">
              Learn Together. Grow Together.
            </p>
            <p className="max-w-lg font-body text-body-lg text-on-surface-muted">
              Discover hands-on local & online workshops, join dedicated workshop group chats, and track your learning journey in one place.
            </p>
          </div>

          <div className="w-full flex flex-col gap-6">{children}</div>
        </main>
      </div>
    </div>
  );
}
