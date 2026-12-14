<img src="docs/brand/skillconnect-mark.svg" alt="SkillConnect logo" width="72" height="72">

# SkillConnect

**Learn Together. Grow Together.** A community platform for hands-on skill workshops in Indian cities. Learners find a workshop, take a seat, and keep talking with the people they met there. Conductors and admins run the workshops from the same app.

**Live demo:** [skillconnect-web-delta.vercel.app](https://skillconnect-web-delta.vercel.app/)

<p align="center">
  <img src="docs/screenshots/welcome-desktop.png" alt="SkillConnect welcome page on desktop: the headline 'Your next skill starts with a community.' with the Get Started and Login buttons beside an interactive 3D illustration" width="68%" />
  &nbsp;
  <img src="docs/screenshots/welcome-mobile.png" alt="The same welcome page on a phone" width="24%" />
</p>

## What it does

SkillConnect treats each workshop as a small community. Registering for a workshop gives you a seat and a pass code, and also a place in that workshop's group chat. Your attendance is recorded there, a certificate follows, and photos go up afterwards.

### For participants

- **Onboarding** that asks for your interests, your city and how you like to learn (in person, online or hybrid).
- **Discover workshops** with search and filters for category, city, learning mode, date and open seats, sorted by date.
- **Add to cart and check out:** every workshop has a price or is free. Add workshops to a cart and check out once; the payment is a demo and no money is charged. Each seat is taken in its own database transaction at checkout, so two people can't both take the last seat, and each registration gets a pass code like `REG-SC-4821` and an order number like `SC-7KQ2MX`.
- **Workshop communities:** a group chat for everyone registered, with the conductor's announcements pinned at the top.
- **My Registrations:** upcoming, completed and cancelled workshops, your orders, your attendance, and a certificate of participation you can print or save as a PDF.
- **Workshop Photos:** share and like photos from the workshops you attended.
- **Explore Cities:** browse by city, from Bengaluru, Hubballi, Dharwad and Belagavi to Pune, Mumbai, Hyderabad and more.

### For conductors

- A dashboard of the workshops assigned to you, with registration numbers.
- A roster with search, where you mark each participant present or absent.
- Announcements to your workshop's community.

### For admins

- A platform overview with charts.
- Workshop management: create, edit, publish or unpublish, delete, and assign a conductor.
- Attendance and rosters across every workshop, and statistics by city.
- Users and conductors: promote a participant to conductor, or move them back.
- Platform-wide announcements.
- **Seed Sample Workshops:** loads 12 demo workshops, all clearly labelled "DEMO DATA", so a fresh project has something to show. On an existing project it also fills in missing or invalid demo prices and moves past demo dates forward by whole weeks.

## Roles

Every new account is a **Participant**. Roles are given out, not chosen:

| Role | How you get it |
| --- | --- |
| Participant | Sign up in the app. |
| Conductor | An admin promotes you from **Users & Conductors**. |
| Admin | Set by hand in the Firebase console (see [Make yourself the first admin](#4-make-yourself-the-first-admin)). |

The real gatekeeper is [`firestore.rules`](firestore.rules). The app hides screens you can't use, but the database rules are what actually stop a participant from editing a workshop or reading someone else's registration. They also make sure that you can only like a photo as yourself, that a chat message carries its sender's real account and role, and that, admins aside, a workshop's seat count only changes when someone takes or releases their own seat. They also check that a registration records the workshop's real price, and that an order can only be completed once, by the person who placed it.

## Built with

- [React 19](https://react.dev/) and [React Router 7](https://reactrouter.com/), bundled with [Vite 8](https://vite.dev/)
- [Tailwind CSS 3](https://tailwindcss.com/) with a custom theme in [`tailwind.config.js`](tailwind.config.js)
- [Firebase](https://firebase.google.com/): Authentication (email and password) and Cloud Firestore, on the free Spark plan
- [Framer Motion](https://motion.dev/) for animation, which respects your system's reduced-motion setting
- [three.js](https://threejs.org/) for the interactive 3D illustration on the welcome page
- [Recharts](https://recharts.org/) for the admin and conductor charts
- [Phosphor Icons](https://phosphoricons.com/) for icons, with headings in Anek Latin and body text in Source Sans 3

## Run it locally

### 1. What you need

- [Node.js](https://nodejs.org/) 20.19 or newer (or 22.12 or newer)
- A free [Firebase](https://console.firebase.google.com/) project

### 2. Get the code

```bash
git clone https://github.com/aditigu-cyber/finalized-skillconnect.git
cd finalized-skillconnect
npm install
```

### 3. Connect Firebase

1. In the [Firebase console](https://console.firebase.google.com/), create a project, or open an existing one.
2. **Authentication** → **Sign-in method** → enable **Email/Password**.
3. **Firestore Database** → **Create database** (production mode is fine; the rules below take over).
4. **Firestore Database** → **Rules** → replace everything with the contents of [`firestore.rules`](firestore.rules) → **Publish**.
   - When you update an existing project, publish the new `firestore.rules` before you deploy the front end.
5. **Project settings** → **Your apps** → add a **Web app**, then copy its config values.
6. Copy the example environment file and fill in those values:

```bash
cp .env.example .env
```

```ini
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=your-project-id.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_MESSAGING_SENDER_ID=...
VITE_FIREBASE_APP_ID=...
```

`.env` is git-ignored. The Firebase web config is meant to be public (it ships to every browser anyway); what protects your data is the Firestore rules.

Then start the app:

```bash
npm run dev
```

Open <http://localhost:5173>. If the keys are missing, the welcome page shows a "Firebase setup required" notice instead of failing silently.

### 4. Make yourself the first admin

1. Sign up in the app. You'll start as a Participant.
2. In the Firebase console, open **Firestore Database** → `users` → the document with your user ID.
3. Change the `role` field from `PARTICIPANT` to `ADMIN`.
4. Sign out and sign back in. You'll land on the admin dashboard.
5. Click **Seed Sample Workshops** to load the demo workshops. On an existing project it also fills in missing or invalid demo prices and moves past demo dates forward by whole weeks.

To try the conductor view, sign up a second account, promote it to Conductor from **Users & Conductors**, and assign it a workshop.

### 5. Run against the local emulator (optional)

You can run the whole app offline, with no Firebase project and no cloud data. The Firebase emulators stand in for Authentication and Firestore, and [`firebase.json`](firebase.json) already sets them up. They load [`firestore.rules`](firestore.rules), so the rules behave the same as in production.

You need a JDK (Java) to run the Firestore emulator. JDK 21 or newer is needed, and firebase-tools 15.39 already warns that its version 16 will need Java 25, so Java 25 is the safe choice.

1. Create `.env.local` in the project root (it is git-ignored). A `demo-` project id keeps everything offline, and the emulators accept any API key, so the other four values can be placeholders:

   ```ini
   VITE_FIREBASE_API_KEY=demo-api-key
   VITE_FIREBASE_AUTH_DOMAIN=demo-skillconnect.firebaseapp.com
   VITE_FIREBASE_PROJECT_ID=demo-skillconnect
   VITE_FIREBASE_MESSAGING_SENDER_ID=000000000000
   VITE_FIREBASE_APP_ID=demo-app-id
   VITE_USE_FIREBASE_EMULATORS=true
   ```

2. Start the emulators in one terminal:

   ```bash
   npx firebase-tools emulators:start --project demo-skillconnect
   ```

3. Start the app in a second terminal with `npm run dev` and open <http://localhost:5173>.

The Emulator UI is at <http://127.0.0.1:4000>. The emulators keep data only while they run, so every restart begins empty.

To get an admin account in the emulator:

1. Sign up in the app.
2. Open the Emulator UI at <http://127.0.0.1:4000> → **Firestore** → `users` → your user's document, and change `role` to `ADMIN`.
3. Sign out and sign back in, then click **Seed Sample Workshops** on the admin dashboard to load demo data. On an existing project it also fills in missing or invalid demo prices and moves past demo dates forward by whole weeks.

To go back to your real Firebase project, delete `.env.local` or remove the `VITE_USE_FIREBASE_EMULATORS` line.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the development server with hot reload |
| `npm run build` | Build for production into `dist/` |
| `npm run preview` | Serve the production build locally |

## Deploy

The live demo runs on [Vercel](https://vercel.com/):

1. Import the repository in Vercel. It detects Vite: build command `npm run build`, output directory `dist`.
2. Under **Settings** → **Environment Variables**, add the five `VITE_FIREBASE_*` values from your `.env`.
3. Deploy.

SkillConnect is a single-page app: React Router handles every URL in the browser. [`vercel.json`](vercel.json) tells Vercel to serve `index.html` for every path, so links like `/discover` or `/workshops/<id>` work when opened directly or refreshed. Any other static host needs the same "rewrite everything to `index.html`" rule.

## Project structure

```text
src/
├── App.jsx                  routes, and which roles can open each one
├── firebase/config.js       Firebase setup from the VITE_FIREBASE_* variables
├── context/
│   ├── AuthContext.jsx      sign-up, login, the current user and their role
│   ├── AppContext.jsx       live Firestore data and every action the screens call
│   └── ToastContext.jsx     pop-up notifications
├── services/                one file per Firestore collection
├── pages/
│   ├── auth/                welcome, login, register, forgot password
│   ├── onboarding/          interests, city, learning mode
│   ├── participant/         dashboard, discover, details, registrations, photos, cities, profile
│   ├── communities/         workshop group chats and community info
│   ├── organizer/           conductor dashboard
│   └── admin/               admin dashboard
├── components/              app shell and navigation, workshop card, forms, dialogs, certificate
└── data/                    demo workshops, cities, categories and interests
firestore.rules              database security rules
firebase.json                local emulator setup (Auth and Firestore)
vercel.json                  serves index.html for every path
```

## Data model

All data lives in Cloud Firestore:

| Collection | Holds | Document ID |
| --- | --- | --- |
| `users` | Profile, role, onboarding answers | Firebase Auth user ID |
| `workshops` | Details, price, capacity, registered count, conductor, published flag | auto, or `demo-ws-NN` for samples |
| `registrations` | Who registered for what, pass code, status | `{workshopId}_{userId}` |
| `orders` | Demo checkouts: workshops, prices, payment method, and what was registered or refunded | auto |
| `attendance` | Present or absent, and who marked it | `{workshopId}_{userId}` |
| `announcements` | Platform-wide announcements from admins | auto |
| `communities/{workshopId}/messages` | A workshop's group chat | auto |
| `communities/{workshopId}/announcements` | A workshop's announcements | auto |
| `workshopPhotos` | Shared photos, captions and likes | auto |

Because registrations and attendance use `{workshopId}_{userId}` as their ID, each person has at most one of each per workshop, and the rules can check membership with a single lookup. Photos are compressed in the browser and stored in Firestore, so the project needs no Firebase Storage and stays on the free plan.

## Author

Built by [@aditigu-cyber](https://github.com/aditigu-cyber).
