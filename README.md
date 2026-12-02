# OKComputer Kid Learning Portal

A full-stack interactive learning platform for kids, built with React, TypeScript, Vite, tRPC, Hono, and Drizzle ORM. It includes a parent dashboard, curriculum map, lesson playback, and KidsPark-themed experiences.

## Tech stack

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS, shadcn/ui, React Router
- **Backend:** Hono, tRPC, Node.js
- **Database:** MySQL + Drizzle ORM
- **Authentication:** Sign in with ChatGPT using OpenID Connect and PKCE, followed by an app session
- **Other:** Framer Motion, Recharts, TanStack Query

## Getting started

### Prerequisites

- Node.js 20+
- MySQL database
- An OpenAI Sign in with ChatGPT OAuth client

Website sign-in is currently offered to selected commercial partners through a limited trial. Request an OAuth client from OpenAI before enabling production sign-in. ChatGPT identity sign-in does not grant access to a user's conversations or OpenAI API resources.

### Setup

```bash
npm install
cp .env.example .env
```

Set `DATABASE_URL`, `APP_BASE_URL`, `OPENAI_CLIENT_ID`, `OWNER_EMAIL`, and a random `SESSION_SECRET` of at least 32 bytes. If OpenAI registers the client as confidential, also set `OPENAI_CLIENT_SECRET`.

```bash
openssl rand -base64 32
npm run db:push
npm run dev
```

For a local sample experience, set `VITE_LOCAL_DEMO=true`. It uses browser-local sample data and does not connect to the real authentication or database APIs.

## Authentication and admin setup

The sign-in button starts OpenID Connect Authorization Code with PKCE using the `openid profile email` scopes. The backend stores the short-lived state, nonce, and PKCE verifier in MySQL, verifies the ID token against OpenAI's issuer and signing keys, then creates its own session.

Register this exact callback URL with the OpenAI OAuth client for each environment:

```text
https://<your-domain>/api/oauth/callback
```

Set `APP_BASE_URL` to that environment's canonical HTTPS origin. Only a verified email that matches `OWNER_EMAIL` receives the admin role. Browser requests cannot grant or change roles. Apply database schema changes with `npm run db:push` before enabling sign-in; this includes the short-lived `oauth_transactions` table.

## GitHub and Vercel

Connect `gilangumilar93/okcomputer-kid-learning-portal` to a Vercel project with the repository root as its root directory. Vercel creates Preview deployments for pull requests and deploys the configured production branch when changes are merged.

For Preview deployments, `VITE_LOCAL_DEMO=true` enables only sample data. For Production, set these server-side variables in Vercel:

- `DATABASE_URL`
- `OPENAI_CLIENT_ID`
- `OPENAI_CLIENT_SECRET` when the registered client is confidential
- `SESSION_SECRET` (at least 32 random bytes)
- `OWNER_EMAIL` (the verified email on the administrator's ChatGPT account)
- `APP_BASE_URL` (the production origin)
- `VITE_LOCAL_DEMO=false`

Register `https://<production-domain>/api/oauth/callback` exactly with the OpenAI client. Do not put OAuth secrets, database credentials, or the session secret in GitHub or Vite-prefixed variables.

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run build` | Build the frontend and server bundle |
| `npm run start` | Run the production server |
| `npm run db:push` | Push the Drizzle schema to MySQL |
| `npm run lint` | Run ESLint |
| `npm run test` | Run Vitest |

## Project structure

```text
├── src/                  # Frontend React app
│   ├── pages/            # Home, LearnMap, LessonPlay, dashboards, Login
│   ├── components/       # UI components and AuthLayout
│   └── hooks/            # Auth and mobile hooks
├── api/                  # Single Vercel catch-all function
├── server/               # Hono routes, queries, and authentication
│   ├── queries/          # Curriculum, kidspark, users, OAuth transactions
│   └── openai/           # Sign in with ChatGPT and session integration
├── db/                   # Drizzle schema and migrations
└── contracts/            # Shared types and constants
```

## Features

- Interactive learning map and lesson playback
- Parent dashboard for progress tracking
- Curriculum management
- KidsPark-themed UI
- Parent authentication
- Admin dashboard at `/admin`, available only to the verified owner email

## License

Private / personal project — see repository settings.
