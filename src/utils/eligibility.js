// Whether a participant can register for a workshop right now. Pure helpers: no React, Firebase or
// import.meta.env, so Node tests can import this file directly.

// A Blocker is one of 'missing' | 'unpublished' | 'completed' | 'registered' | 'closed' | 'deadline' | 'full'.
export const BLOCKER_TEXT = {
  missing: 'No longer available',
  unpublished: 'No longer available',
  completed: 'Already completed',
  registered: 'You are already registered',
  closed: 'Registration closed',
  deadline: 'Registration deadline has passed',
  full: 'Workshop full',
};

// The first reason, checked in this order, that stops a registration, or null when nothing does.
// `today` is 'YYYY-MM-DD' (the deadline day itself is still open); `userReg` is the participant's
// own registration for this workshop, or null. A cancelled registration does not block.
export function registrationBlocker(workshop, { today, userReg } = {}) {
  if (!workshop) return 'missing';
  if (workshop.published !== true) return 'unpublished';
  if (workshop.status === 'completed') return 'completed';
  if (userReg && userReg.status !== 'cancelled') return 'registered';
  if (workshop.registrationStatus === 'closed') return 'closed';
  if (workshop.registrationDeadline && workshop.registrationDeadline < today) return 'deadline';
  if ((workshop.registeredCount || 0) >= workshop.capacity) return 'full';
  return null;
}
