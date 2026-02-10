# InterviewOrbit - AI Interview Question Generator

## Overview

InterviewOrbit is an AI-powered interview preparation platform where students can generate role-specific interview questions, practice answering them, and receive AI-based evaluation with scoring and feedback. Users create accounts, select a job role and difficulty level, receive 10 AI-generated interview questions, submit their answers, and get scored (0-100) with detailed feedback. The app tracks interview history so users can review past performance.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend
- **Framework**: React 18 with TypeScript, bundled via Vite
- **Routing**: Wouter (lightweight client-side router)
- **State Management**: TanStack React Query for server state (caching, mutations, invalidation)
- **UI Components**: shadcn/ui (new-york style) built on Radix UI primitives with Tailwind CSS
- **Animations**: Framer Motion for page transitions, score gauges, and UI interactions
- **Forms**: React Hook Form with Zod validation via @hookform/resolvers
- **Styling**: Tailwind CSS with CSS variables for theming (light/dark mode support), custom fonts (DM Sans, Space Grotesk)
- **Path aliases**: `@/` maps to `client/src/`, `@shared/` maps to `shared/`

### Backend
- **Framework**: Express 5 on Node.js with TypeScript (run via tsx)
- **Authentication**: Passport.js with Local Strategy, session-based auth using express-session with MemoryStore. Passwords hashed with scrypt.
- **AI Integration**: OpenAI SDK pointed at Replit AI Integrations (`AI_INTEGRATIONS_OPENAI_API_KEY` and `AI_INTEGRATIONS_OPENAI_BASE_URL` env vars). Uses `gpt-4o` model with JSON response format for generating interview questions and evaluating answers.
- **API Design**: RESTful endpoints under `/api/`. Route definitions with Zod schemas are shared between client and server in `shared/routes.ts`.
- **Dev Server**: Vite dev server is integrated as Express middleware in development (HMR via `server/vite.ts`). In production, static files are served from `dist/public`.

### Database
- **Database**: PostgreSQL (required, connection via `DATABASE_URL` environment variable)
- **ORM**: Drizzle ORM with `drizzle-zod` for schema-to-Zod validation
- **Schema** (in `shared/schema.ts`):
  - `users` — id, username (unique), password (hashed)
  - `interviews` — id, userId, role, difficulty, questions (jsonb), modelAnswers (jsonb), createdAt
  - `evaluations` — id, interviewId, userId, userAnswers (jsonb), score (integer), feedback (text), analysis (jsonb), createdAt
- **Migrations**: Managed via `drizzle-kit push` (`npm run db:push`)
- **Note**: There's also a `shared/models/chat.ts` with `conversations` and `messages` tables from Replit integrations scaffolding — these are separate from the core app schema.

### Key Pages
- `/auth` — Login/Register with tabbed interface
- `/` — Dashboard showing recent interviews, stats, quick actions
- `/generate` — Form to select role + difficulty, triggers AI question generation
- `/interview/:id` — Step-through interview questions, submit answers, view AI evaluation with score gauge
- `/history` — List of all past interviews with status and scores

### Build & Deploy
- **Dev**: `npm run dev` — runs tsx with Vite middleware for HMR
- **Build**: `npm run build` — Vite builds client to `dist/public`, esbuild bundles server to `dist/index.cjs`
- **Production**: `npm start` — runs the bundled Node.js server serving static files

### Storage Layer
- `server/storage.ts` defines an `IStorage` interface with a `DatabaseStorage` implementation using Drizzle
- All database operations go through the `storage` singleton

### Replit Integrations (scaffolded, not core)
- `server/replit_integrations/` and `client/replit_integrations/` contain pre-built modules for audio/voice chat, image generation, batch processing, and chat conversations. These are scaffolding from Replit's AI integration templates and are not central to the interview app's functionality.

## External Dependencies

- **PostgreSQL**: Primary database. Must be provisioned and `DATABASE_URL` set as an environment variable.
- **OpenAI API (via Replit AI Integrations)**: Used for generating interview questions and evaluating user answers. Requires `AI_INTEGRATIONS_OPENAI_API_KEY` and `AI_INTEGRATIONS_OPENAI_BASE_URL` environment variables.
- **Session Secret**: `SESSION_SECRET` env var recommended for production (defaults to `"r3pl1t"` in development).
- **No external auth providers**: Authentication is fully self-contained with username/password and server-side sessions.