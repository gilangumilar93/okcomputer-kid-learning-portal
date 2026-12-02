# OKComputer Kid Learning Portal

A full-stack interactive learning platform for kids, built with React, TypeScript, Vite, tRPC, Hono, and Drizzle ORM. Features a parent dashboard, curriculum map, lesson playback, and KidsPark-themed experiences.

## Tech Stack

- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS, shadcn/ui, React Router
- **Backend**: Hono, tRPC, Node.js
- **Database**: MySQL + Drizzle ORM
- **Auth**: Kimi OAuth with server-side sessions and an owner-configured admin role
- **Other**: Framer Motion, Recharts, TanStack Query

## Getting Started

### Prerequisites

- Node.js 20+
- MySQL database
- Kimi OAuth application credentials

### Setup

```bash
# Install dependencies
npm install

# Copy environment template
cp .env.example .env
# Edit .env with the database URL, Kimi OAuth URLs and credentials, APP_BASE_URL, and OWNER_UNION_ID

# Generate and push database schema
npm run db:generate
npm run db:push

# Start development server
npm run dev
```

### Scripts

| Command          | Description                          |
|------------------|--------------------------------------|
| `npm run dev`    | Start Vite dev server                |
| `npm run build`  | Production build                     |
| `npm run start`  | Run production server                |
| `npm run db:push`| Push Drizzle schema to database      |
| `npm run lint`   | Run ESLint                           |
| `npm run test`   | Run Vitest                           |

## Project Structure

```
├── src/                  # Frontend React app
│   ├── pages/            # Home, LearnMap, LessonPlay, ParentDashboard, Login
│   ├── components/       # UI components (shadcn) + AuthLayout
│   └── hooks/            # Auth and mobile hooks
├── api/                  # Single Vercel catch-all function
├── server/               # Hono routes, queries, and OAuth integration
│   ├── queries/          # Curriculum, kidspark, users
│   └── kimi/             # Auth integration
├── db/                   # Drizzle schema and migrations
└── contracts/            # Shared types and constants
```

## Features

- Interactive learning map and lesson playback
- Parent dashboard for progress tracking
- Curriculum management
- KidsPark themed UI
- Secure parent/child authentication flow
- Admin dashboard at `/admin`, available only to the configured owner account

## Authentication and admin setup

The sign-in button starts a Kimi OAuth authorization-code flow. Register this exact callback URL with the OAuth application:

```text
https://<your-domain>/api/oauth/callback
```

Set `APP_BASE_URL` to the canonical HTTPS origin used by OAuth, and register the callback URL above with the Kimi application. Set `OWNER_UNION_ID` to the Kimi `user_id` for the account that should be an administrator. That account is promoted to the `admin` role during OAuth sign-in; browser requests cannot set or change roles. Set the same required server environment variables in each deployment environment. `VITE_LOCAL_DEMO=true` is for sample data only and should not be enabled in production.

## License

Private / personal project — see repo settings.
