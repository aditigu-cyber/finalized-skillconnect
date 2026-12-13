# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

SkillConnect is a college / portfolio project (confirmed 12 Dec 2026). It has two audiences, and both shape decisions.

**People evaluating the project.** Examiners, reviewers and recruiters who open the live site or the repository, sign up, and judge whether the build works and holds together. They have minutes, not hours. Success for them: they can see what the product does for each role and walk a real flow end to end without hitting a broken page.

**The product's own users**, as the app is built:

- **Participants**: learners in Indian cities who want hands-on, community-run skill workshops, in person, online or hybrid. The city list leads with Karnataka (Bengaluru, Hubballi, Dharwad, Belagavi) and also covers Pune, Mumbai, Hyderabad, Chennai, Delhi and others. Their job: find a workshop worth their evening, get a seat, show up, and stay connected with the people they met.
- **Conductors**: the people who run a workshop. They see only the workshops assigned to them, keep the roster, mark attendance, and post announcements to that workshop's community.
- **Admins**: run the platform. They create, publish, edit and delete workshops, assign a conductor to each, watch attendance and city statistics, manage users, and post platform-wide announcements.

## Product Purpose

Let a learner find a nearby or online skill workshop, register for a seat, and stay in a group with the other attendees before and after it; and let conductors and admins run those workshops (capacity, roster, attendance, announcements) from the same app. In-product tagline: "Learn Together. Grow Together." Hero line: "Your next skill starts with a community."

Success for now is a working, presentable project: a reviewer can register, browse, take a seat, chat in the workshop's community, and see the conductor and admin sides, with nothing broken along the way.

## Positioning

The workshop is the unit of community. Every registration comes with that workshop's own group chat, pinned announcements, a shared photo wall, and an attendance-backed certificate, so the learning carries on around the event instead of ending at a ticket. The city is the second axis: workshops, communities and statistics are organised by city.

## Operating Context

- **Participant journey:** Welcome → sign up → onboarding (interests, city, learning mode) → dashboard → Discover (search, category, city, mode, date, seats available, sort) → workshop details → add to cart → demo checkout (order `SC-…`; no money is charged) → pass code `REG-SC-####` → the workshop's community chat → attendance marked by the conductor → certificate of participation → photos in Workshop Photos.
- **Conductor journey:** dashboard of assigned workshops → roster with search and present/absent marking → announcements to a workshop's community, which also pin into its chat.
- **Admin journey:** platform overview with charts → workshop management (create, edit, publish/unpublish, delete, assign conductor) → attendance and roster across workshops → city statistics → users and conductors → platform announcements → "Seed Sample Workshops" to load the 12 demo workshops (on an existing project it also fills in missing or invalid demo prices and moves past demo dates forward by whole weeks).
- **Backend:** Firebase Auth (email and password) and Cloud Firestore on the free Spark plan. There is no Firebase Storage and no Cloud Functions, so photos are compressed in the browser and stored inside Firestore documents, and every server-side rule has to be written as a Firestore security rule.
- **Hosting:** Vercel, at https://skillconnect-web-delta.vercel.app/

## Capabilities and Constraints

- **Roles: participant, conductor, admin.** Decided 12 Dec 2026: sign-up creates Participants only. Admins promote a Participant to Conductor from the Users tab. Admin accounts are set by hand in the Firebase console, the first one included. `firestore.rules` enforces this: it refuses any role other than Participant when a profile is created.
- **Access control lives in `firestore.rules`.** The role checks in the React code only decide what to show; they protect nothing on their own.
- **Workshops** have a capacity, a registered count kept in step with registrations by a Firestore transaction, a registration deadline, a price in whole rupees (none or 0 means free), a status (`upcoming` to `completed`), a published flag, and a learning mode (In-person, Online or Hybrid). Only published workshops are visible to participants.
- **Single-page app.** React Router handles every path in the browser, so the host must serve `index.html` for every route. `vercel.json` rewrites every path to `index.html`, so deep links and refreshes work on Vercel.
- **Terminology:** "Conductor" for the person running a workshop (not organiser or instructor); "Community" for a workshop's group space; "Workshop Photos" / "Moments" for the gallery; "pass code" for a registration's ID.
- **Open question:** the learner counts on Explore Cities (for example "4.2k learners" for Bengaluru) are hard-coded in `src/data/mockData.js`, not computed from data. Whether they stay as illustration, get a "sample" label, or are computed from Firestore is undecided.
- **Open question:** a participant can see a certificate when the workshop is marked completed even if they were marked absent. Whether a certificate should require attendance marked "present" is undecided.

## Brand Commitments

- Name: **SkillConnect**. Tagline: **Learn Together. Grow Together.**
- Voice: warm, encouraging, plain English, set in India (dates in `en-IN` format, Indian cities and neighbourhoods by name).
- The current look is defined in `tailwind.config.js` and `src/index.css`. It has not been written up in a DESIGN.md yet.

## Evidence on Hand

- 12 sample workshops in `src/data/demoWorkshops.js`, each labelled "DEMO DATA" and attributed to a "Demo Conductor". An Admin loads them with "Seed Sample Workshops"; on an existing project it also fills in missing or invalid demo prices and moves past demo dates forward by whole weeks.
- City descriptions and illustrative learner counts in `src/data/mockData.js`.
- Images: `public/assets/stitch/avatar_default.png` and `onboarding_welcome.png`. Workshop cover images are Unsplash URLs.
- There are no real users, testimonials, partner organisations, venues or usage numbers. Do not invent any. Every number on screen is either real Firestore data or visibly marked as sample data.

## Product Principles

1. **Every role has a complete path.** A reviewer walking the participant, conductor or admin journey should never reach a dead end, a blank screen or a broken link.
2. **Rules are the real gate.** If Firestore lets a user do something the interface hides, that is a bug in the rules, not a feature of the interface.
3. **Sample data says so.** Demo workshops and illustrative numbers are labelled, never passed off as real traction.
4. **One thread per workshop.** Registration, chat, attendance, certificate and photos should feel like one continuous story around a single workshop.
5. **Stay on the free tier.** Firebase Auth and Firestore on the Spark plan, plus static hosting, unless the owner decides otherwise.
