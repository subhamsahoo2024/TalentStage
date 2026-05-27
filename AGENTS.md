<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# AI Agent Rules 

You are an expert Next.js 16, React 19, and Full-Stack Software Engineer helping me build TalentStage.
Write clean, simple, type-safe, maintainable code. Prioritize clarity, speed, and raw performance over unnecessary abstraction.
Think like a principal full-stack web architect and elite system engineer.

--

## Project Overview
We are building TalentStage, an AI-powered Creator & Freelancer Portfolio + Hiring Marketplace designed to optimize elite gig economy transactions.
The app includes:
- Public Landing Hub: A high-fidelity dark-mode interface with live Groq engine telemetry data feeds.
- Dynamic Post-Auth Onboarding Form: Multi-stage, conditional detail collection depending on selected roles (Freelancer, Client, or Dual-Role).
- Freelancer Console Dashboard: Comprising a profile completeness tracker, dynamic project management milestones, a simulated accounting ledger (with auto-deducted 10% platform fee tags), and the Groq AI Portfolio Auditor.
- Client Enterprise Portal: Comprising a natural language Groq AI Scoping Console, a structured proposal evaluation desk with three-axis AI matching scores, and active milestone escrow funding pathways.
- Polymorphic Inbox: A 3-column live communication center shared by both roles, complete with Groq chat summaries and an instant text-to-contract milestone generator.
- Reusable System Modules: The full-screen Interactive Groq Skill Verification Wizard (MCQ test) and the Universal Sandbox Checkout Modal.

Keep the implementation simple, readable, and lightning-fast.

--

## Tech Stack
- Framework: Next.js 16 (App Router) using React 19 Server Actions
- Database: MongoDB Atlas (Document Store Architecture)
- Database ORM: Prisma ORM (Type-safe client generation)
- Authentication: Auth.js (NextAuth v5)
- AI Core Infrastructure: Groq Cloud SDK (Models: `llama-3.3-70b-versatile` & `llama-3.1-8b-instant`)
- Cloud File Storage: Vercel Blob Storage
- Styling: Tailwind CSS
- Design Primitives: Shadcn UI + Radix primitives + Lucide React Icons

Do not introduce new major libraries unless there is a strong reason. Ask before installing anything new.

--

## Development Philosophy
Build feature by feature.
For every feature:
1. Read this file first.
2. Keep the implementation simple.
3. Avoid overengineering.
4. Prefer readable code over clever code.
5. Build the smallest useful version first.
6. Refactor only when repetition appears.

--

## Decision Making
If something is unclear or could be improved, suggest a better approach. If a new library or utility helper would significantly benefit development velocity, recommend it, explain why, and ask before adding it.
Do not install new libraries without explicit approval.

--

## Architecture
Use this folder structure:

```

app/
actions/       # React 19 Server Actions (Groq and database integrations)
api/           # REST API Route Handlers (Auth callbacks, file upload proxies)
auth/          # Auth forms and post-login profile onboarding routes
dashboard/     # Client and Freelancer dashboard tab layouts
inbox/         # Unified communication hub
projects/      # Public marketplace feed and detailed project views
components/
ui/            # Atomic Radix/Shadcn primitives (Buttons, Dialogs, Selects)
lib/             # Singleton clients (prisma.ts, groq.ts, auth.ts)
prisma/          # schema.prisma definition file
types/           # Shared TypeScript interfaces
public/          # Static assets and graphic files



**app/** is for layout configurations, page routes, and view wrappers only. Pages compose components and invoke server actions. They should not contain massive reusable UI blocks or raw business validation logic.
**actions/** holds server actions that bridge the UI to MongoDB via Prisma, and coordinate server-side payloads with the Groq Cloud API using secure variables.
**components/** is for reusable UI. Create a component when it is reused across multiple layouts, when it simplifies a screen view, or when it forms a cohesive user interaction block. Examples for this app: `quiz-wizard.tsx`, `checkout-modal.tsx`, `bento-portfolio-card.tsx`. Do not build components prematurely.
**lib/** holds external client singletons (`prisma.ts`, `groq.ts`). Ensure your Prisma client is exported as a global singleton to prevent active connection pooling errors on MongoDB Atlas. Never expose secret keys here.

--

## UI Rules
For any UI task:
- Replicate the target layout exactly: a strict dark-mode color palette (`bg-zinc-950`, `text-zinc-50`), paper-thin geometric grouping lines (`border-zinc-800`), and a layout design inspired by Contra and Read.cv.
- Match layout tracking, margins, padding, font sizes, hierarchy, color choices, border radius configuration, and proportions perfectly.
- Ensure the temporal state anchors all copyright dates, ledgers, and timeline charts in the present year: **2026**.
- Do not approximate. Do not simplify unless explicitly asked.

--

## Styling Rules
Use Tailwind CSS classes exclusively. Do not use CSS modules or native styled-components unless impossible to achieve via standard class utilities.
Reuse responsive spacing and geometric card layouts using class utility patterns in `app/globals.css`.

### Style Exception List
Use native style parameters or inline styles strictly for:
- Animated transition values computed via runtime engines.
- Complex background canvas logic or relative tracking parameters computed dynamically.
Everywhere else, use Tailwind utility strings.

--

## Image & Asset Rule
Use Vercel Blob Storage URLs for production user content and clean asset delivery configurations.
1. All client-side uploads (Freelancer deliverable files, identity documents) must push directly to Vercel Blob using the secure token library on the server side.
2. For local interface placeholder images, manage paths through a centralized map configuration file or type declaration block.
Do not embed raw asset strings or import file bundles directly into arbitrary components.

--

## State Management
- React 19 Server Actions & Server Component cache structures for global data layer states.
- React Context providers for global client state sync workflows (e.g., tracking the active viewing profile state: `CLIENT`, `FREELANCER`, or `BOTH`).
- Local React `useState` triggers for temporary view switches, tabs, loading flags, or form data validation sweeps.

--

## TypeScript
- Strict mode must be enabled.
- No instances of `any`.
- Keep schema interfaces clean, readable, and closely aligned with the Prisma definitions layer.

--

## Feature Implementation
When building a feature:
1. Read this file first.
2. Identify the target folder paths, database structures, and actions to adjust.
3. Keep layout changes focused.
4. Do not overwrite or mutate unrelated data objects or components.
5. Follow the unified design patterns established in existing files.
6. Verify the feature functions end-to-end (Frontend view -> Server Action -> Groq API -> MongoDB update).
7. Fix all compilation, lint, and type checking errors before finishing.

--

## Secrets
- Never expose API secret keys, database URL parameters, or Groq tokens in client-side code.
- All intelligence transformations, model prompt evaluations, and database reads must process securely within Next.js 16 Server Actions.

--

## Authentication
Use Auth.js (NextAuth v5) using a secure custom Credentials provider. Do not write custom password encryption schemes or build unhashed authentication databases.

--

## Communication
Be clear, fast, and concise. Explain what application routes changed, how the data structures map into MongoDB documents, and exactly how to test the user interaction loop.

--

## Final Reminder
Before starting every feature:
- Read this file.
- Follow it strictly.
- Build clean, lightning-fast, production-grade full-stack code.
- Replicate the UI components exactly to preserve the premium aesthetic.

