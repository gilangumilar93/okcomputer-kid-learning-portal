# OKComputer Kid Learning Portal

A full-stack interactive learning platform for kids, built with React, TypeScript, Vite, tRPC, Hono, and Drizzle ORM. It includes a parent dashboard, curriculum map, lesson playback, and KidsPark-themed experiences.

## Tech stack

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS, shadcn/ui, React Router
- **Backend:** Hono, tRPC, Node.js
- **Database:** MySQL + Drizzle ORM
- **Authentication:** Firebase Authentication with Google and email/password providers
- **Other:** Framer Motion, Recharts, TanStack Query

## Getting started

### Prerequisites

- Node.js 20+
- MySQL database
- Firebase project with Authentication enabled

In the Firebase console, enable the Google and Email/Password sign-in providers. Add `localhost` and your production site domain to Firebase Authentication's authorized domains.

### Setup

```bash
npm install
cp .env.example .env
```

Add the Firebase web app configuration to the `VITE_FIREBASE_*` values. Add a Firebase Admin service account to the server-only `FIREBASE_*` values, set `OWNER_FIREBASE_UID`, and provide `DATABASE_URL`. The admin private key must remain server-side.

```bash
npm run db:push
npm run db:seed
npm run dev
```

For a local sample experience, set `VITE_LOCAL_DEMO=true`. It uses browser-local sample data and does not connect to Firebase or the application database.

## Authentication and admin setup

The login page supports Google sign-in and email/password accounts. Email/password accounts must verify their email before they can use the app. The backend verifies Firebase ID tokens with the Admin SDK, checks revocation and email verification, and creates or updates the local user record.

Set `OWNER_FIREBASE_UID` to the administrator's Firebase UID. The backend assigns that account the admin role; client requests cannot set roles. Find the UID in Firebase Console under **Authentication → Users**. Apply the schema change with `npm run db:push` before deploying; the existing user ID column is widened to hold Firebase UIDs.

The old sign-in provider's user IDs are not Firebase UIDs. Existing user rows and their linked family data are preserved by the schema change, but will not automatically attach to a newly created Firebase account. If the production database already contains families, verify each account and replace its existing `union_id` with that user's Firebase UID before they sign in with Firebase. Do not link accounts from an unverified email address alone.

### Parent and child progress

Each parent can add child profiles and switch between them in the Parent Dashboard or Learning Map. Lesson history and guided-path unlocks are saved per child. Older attempts remain unassigned and appear separately as earlier family progress. For an existing database, run `npm run db:upgrade-child-progress` and then `npm run db:seed` with the same `DATABASE_URL` before deploying this feature. The upgrade adds a nullable child ID and index without changing existing attempts. The seed includes the age-five lessons, original samples, and three English phonics lessons. Phonics lessons include parent activities, question feedback, and a read-aloud button using the browser’s built-in speech feature. Rerunning the seed updates keyed lessons without changing their IDs or modifying unkeyed lessons.

Staging release gate: sign in as a test parent, finish a seeded lesson, check that it appears on the dashboard after signing out and back in, then sign in as a second test parent and verify they start with an empty history. Use fictional data only until this passes. Demo mode displays scores without saving them.

## GitHub and Vercel

The repository `gilangumilar93/okcomputer-kid-learning-portal` is connected to Vercel. Pull requests create Preview deployments, and merges to `main` deploy the production branch.

For Preview deployments, `VITE_LOCAL_DEMO=true` enables only sample data. For Production, configure these variables in Vercel:

- `DATABASE_URL`
- `VITE_FIREBASE_API_KEY`
- `VITE_FIREBASE_AUTH_DOMAIN`
- `VITE_FIREBASE_PROJECT_ID`
- `VITE_FIREBASE_APP_ID`
- `FIREBASE_PROJECT_ID` (same project as `VITE_FIREBASE_PROJECT_ID`)
- `FIREBASE_CLIENT_EMAIL`
- `FIREBASE_PRIVATE_KEY` (encrypted server-side variable)
- `OWNER_FIREBASE_UID`
- `NODE_OPTIONS=--experimental-require-module` (Vercel Node.js compatibility for Firebase Admin’s transitive dependencies; apply only to environments running real authentication)
- `VITE_LOCAL_DEMO=false`
- `VITE_FAMILY_ONLY=true` to keep the live family sign-in limited to existing accounts

Do not put the Admin SDK private key or database credentials in GitHub or `VITE_*` variables. The `VITE_FIREBASE_*` values configure the browser SDK and are public Firebase app settings.

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run build` | Build the frontend and server bundle |
| `npm run start` | Run the production server |
| `npm run db:push` | Push the Drizzle schema to MySQL |
| `npm run db:upgrade-child-progress` | Add child-scoped lesson history to an existing database |
| `npm run db:seed` | Insert or update the built-in curriculum in the selected database |
| `npm run lint` | Run ESLint |
| `npm run test` | Run Vitest |

## Project structure

```text
├── src/                  # Frontend React app
│   ├── pages/            # Home, LearnMap, LessonPlay, dashboards, Login
│   ├── components/       # UI components and AuthLayout
│   └── hooks/            # Auth and mobile hooks
├── api/                  # Vercel tRPC entry point
├── server/               # Hono routes, queries, and Firebase verification
│   ├── queries/          # Curriculum, kidspark, and users
│   └── firebase/         # Firebase Admin ID-token validation
├── db/                   # Drizzle schema and migrations
└── contracts/            # Shared types and constants
```

## Features

- Interactive learning map and lesson playback
- Parent dashboard for progress tracking
- Curriculum management
- KidsPark-themed UI
- Parent authentication
- Admin dashboard at `/admin`, available only to the configured Firebase UID

## License

Private / personal project — see repository settings.
