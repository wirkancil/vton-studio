# Backend Structure Document

## 1. Backend Architecture

This project follows a modern, serverless-friendly monolithic approach using the Next.js App Router. All business logic lives alongside the UI and API routes in a single codebase, written in TypeScript for end-to-end type safety.

Key design patterns and frameworks:

- Next.js App Router: handles both page rendering (Server Components and Client Components) and backend API routes in one framework.  
- API Proxy Pattern: Next.js API routes act as a secure proxy to external services (e.g., Pixelcut API).  
- Modular Directory Structure: separates pages, API routes, UI components, and utilities for clear organization.  
- TypeScript: ensures consistency and catches errors early across frontend and backend.

How this supports project goals:

- Scalability:  
  • Serverless API routes auto-scale with demand.  
  • Vercel’s global edge network distributes traffic.  
- Maintainability:  
  • Clear separation of concerns by directory.  
  • Shared types and utilities reduce duplication.  
- Performance:  
  • Next.js static generation and incremental regeneration for fast page loads.  
  • Caching at the edge via HTTP headers and React Query.

## 2. Database Management

We use Supabase (a hosted PostgreSQL) as our primary data store and authentication provider.

- Database Type: Relational (PostgreSQL)  
- Database System: Supabase (cloud-hosted, managed)  
- Data Access: `@supabase/supabase-js` client on both server and client sides  
- Data Management Practices:  
  • Migrations managed with Supabase CLI.  
  • Row Level Security (RLS) policies to isolate each user’s data.  
  • Backups and point-in-time recovery handled by Supabase.  
  • Environment variables store database URL, anon key, and service-role key.

## 3. Database Schema

We store our data in the following key tables. Below is a human-readable overview and the corresponding SQL schema.

### Human-Readable Table Descriptions

• profiles: user account information and credit balance.  
• wardrobe_items: records of user-uploaded garments.  
• models: records of user-uploaded model images.  
• generations: history of each try-on generation.  
• generation_credits: optional table for credit transactions (debits and top-ups).

### PostgreSQL Schema (SQL)

```sql
-- 1. User profiles
enable row level security;
create table profiles (
  id            uuid          primary key,
  email         text          unique not null,
  name          text,
  avatar_url    text,
  credit_balance integer      not null default 0,
  created_at    timestamptz   not null default now(),
  updated_at    timestamptz   not null default now()
);

-- 2. Wardrobe items (garments uploaded by user)
create table wardrobe_items (
  id          uuid        primary key,
  user_id     uuid        not null references profiles (id),
  image_url   text        not null,
  label       text,
  created_at  timestamptz not null default now()
);

-- 3. Models (uploaded by user)
create table models (
  id          uuid        primary key,
  user_id     uuid        not null references profiles (id),
  image_url   text        not null,
  label       text,
  created_at  timestamptz not null default now()
);

-- 4. Generations (try-on history)
create table generations (
  id           uuid        primary key,
  user_id      uuid        not null references profiles (id),
  model_id     uuid        not null references models (id),
  garment_id   uuid        not null references wardrobe_items (id),
  result_url   text        not null,
  created_at   timestamptz not null default now()
);

-- 5. Generation credits (history of credit changes)
create table generation_credits (
  id           uuid        primary key,
  user_id      uuid        not null references profiles (id),
  change       integer     not null,
  reason       text,
  created_at   timestamptz not null default now()
);
```

## 4. API Design and Endpoints

We expose a set of RESTful endpoints using Next.js API routes. Each endpoint handles authentication checks, business logic, and database operations.

### Core API Endpoints

- **POST /api/generate-try-on**  
  Purpose: Generate a new try-on image.  
  Flow:  
  1. Validate JWT via Supabase.  
  2. Check user’s `credit_balance`.  
  3. Retrieve source URLs for the selected model and garment.  
  4. Call Pixelcut API (server-to-server) with secret key.  
  5. Upload result to Supabase Storage.  
  6. Insert a new `generations` record.  
  7. Debit user credits in `profiles` and insert a `generation_credits` record.  
  8. Return the URL of the new image.

- **GET /api/upload-url**  
  Purpose: Provide a signed URL for direct-to-storage image uploads (models or garments).  
  Flow:  
  1. Validate JWT.  
  2. Generate signed URL via Supabase Storage API.  
  3. Return URL and object key.

- **Auth Routes**  
  Supabase manages auth under the hood. We rely on the Supabase client to handle sign-up, sign-in, and token refresh — no custom auth routes needed.

### Communication with Frontend

- Frontend uses **TanStack Query** to call these endpoints, cache results, and manage states.  
- All data payloads and responses are JSON.  
- Errors use standard HTTP status codes (401 for unauthorized, 400 for bad requests, 500 for server errors) with descriptive messages.

## 5. Hosting Solutions

- **Next.js Application**: Hosted on Vercel (serverless functions and edge CDN).  
- **Database & Auth**: Supabase (managed PostgreSQL, Auth, and Storage).  
- **Docker (Local Dev)**: Ensures all developers run a consistent Node.js environment locally.  

Benefits:

- Reliability: Vercel and Supabase SLA guarantee high availability.  
- Scalability: Automatic function scaling on Vercel; database scales vertically on Supabase.  
- Cost-Effectiveness: Pay-as-you-go model; low costs for development and small-to-medium traffic.

## 6. Infrastructure Components

- **Load Balancer & Edge CDN** (Vercel): Distributes incoming requests globally for fastest response time.  
- **Serverless Functions** (Vercel API routes): Auto-scaled compute for business logic.  
- **Caching Mechanisms**:  
  • HTTP caching headers for static assets and API responses.  
  • In-memory cache via TanStack Query on the client.  
- **Persistent Storage**: Supabase Storage for user images.  
- **Database**: Supabase-managed PostgreSQL with RLS.  

All components communicate over secure TLS connections, and environment variables manage credentials securely.

## 7. Security Measures

- **Authentication & Authorization**:  
  • Supabase Auth (JWT) for sign-in/sign-up flows.  
  • Row Level Security (RLS) ensures users only access their own records.  
- **Data Encryption**:  
  • TLS in transit (HTTPS everywhere).  
  • Encryption at rest for both database and storage (handled by Supabase).  
- **Environment Variables**: Sensitive keys kept out of code and version control (`PIXELCUT_API_KEY`, `SUPABASE_SERVICE_ROLE_KEY`).  
- **API Security**:  
  • Next.js API routes validate sessions before running business logic.  
  • Rate limiting can be layered via Vercel Edge Middleware or API Gateway configuration.  

## 8. Monitoring and Maintenance

- **Logging & Alerts**:  
  • Vercel built-in logs for API routes and deployments.  
  • Supabase logs and error tracking.  
  • Optional: Sentry or LogRocket for frontend and backend error monitoring.  
- **Analytics & Performance**:  
  • Vercel Analytics for latency and traffic patterns.  
  • Database metrics via Supabase dashboard.  
- **CI/CD Pipeline**:  
  • GitHub Actions triggers on push to `main`.  
  • Runs tests (Vitest/Jest for unit, Playwright for E2E).  
  • Deploys to Vercel automatically upon passing checks.  
- **Routine Maintenance**:  
  • Supabase backups and scheduled migrations.  
  • Dependabot or Renovate for dependency updates.  
  • Periodic security audits and penetration testing.

## 9. Conclusion and Overall Backend Summary

This backend structure leverages a single Next.js monorepo with serverless API routes and Supabase’s managed services to deliver a secure, scalable, and maintainable foundation for the Virtual Try-On application. By combining TypeScript, automatic scaling, and edge distribution, we ensure fast and reliable user experiences. The modular organization, clear separation of concerns, and robust security measures align perfectly with the project’s goals: to provide a seamless VTON studio, wardrobe management, model library, and generation history, all while safeguarding user data and optimizing development speed. The choice of Vercel and Supabase distinguishes this setup with minimal infrastructure overhead, letting the team focus on building great user-facing features rather than server maintenance.