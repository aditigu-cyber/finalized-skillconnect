import React, { useId } from 'react';

// The SkillConnect "Bubble" mark: a speech bubble with a sprout growing out of it.
// Vector source: .claude/previews/logo/final/skillconnect-mark.svg (same path and viewBox).
// It is filled with currentColor, so a text-* class colours it (text-primary in the app);
// size it with w-* / h-* classes. The wordmark beside it is set as text, never drawn.
const MARK_PATH =
  'M529 243H725C924 243 1078 399 1078 596C1078 797 921 956 725 956H653V803C653 722 676 672 748 657C857 635 929 532 921 409Q921 400 912 399C758 385 630 454 622 586C619 633 624 652 611 704C582 556 489 514 328 550Q319 552 320 560C328 665 401 749 511 744C573 741 592 758 592 838V956H529C488 956 451 949 416 937Q406 933 398 939C354 969 321 991 288 1009C260 1022 232 998 246 966L286 875Q290 866 283 859C212 790 176 704 176 596C176 399 330 243 529 243Z';

/**
 * SkillConnect logo mark. Decorative (aria-hidden) by default; pass `title` when the mark
 * stands alone and has to name the brand, and it becomes role="img" with a <title>.
 */
export default function BrandMark({ className, title }) {
  const titleId = useId();
  const a11y = title
    ? { role: 'img', 'aria-labelledby': titleId }
    : { 'aria-hidden': 'true', focusable: 'false' };

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="135.8 137.8 979.3 979.3"
      fill="currentColor"
      className={className}
      {...a11y}
    >
      {title && <title id={titleId}>{title}</title>}
      <path d={MARK_PATH} />
    </svg>
  );
}
