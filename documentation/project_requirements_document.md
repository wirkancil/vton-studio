# Project Requirements Document (PRD)

## 1. Project Overview

vton-studio-starter is a full-stack web app template built to jump-start a Virtual Try-On (VTON) application. Instead of wiring up authentication, database, styling, and API routing from scratch, you get a modern foundation—Next.js with the App Router, TypeScript, Tailwind CSS, and shadcn/ui—all pre-configured. This boilerplate handles user login, protected routes, serverless backend functions, and a component library so you can focus on your VTON logic.

We’re building this to solve the classic “boilerplate bottleneck,” letting teams dive straight into VTON features: uploading garments and model images, calling the Pixelcut API securely, and storing results in Supabase. Success means shipping a working VTON Studio (dashboard) with wardrobe, models, and history pages in the first release—complete with secure auth, image uploads, API proxying, and a clean UI.

## 2. In-Scope vs. Out-of-Scope

### In-Scope
- Swap out the existing auth (Better Auth) for Supabase Auth—sign-up, sign-in, session management.  
- Build core pages under `/app`:  
  - **Dashboard (/app/dashboard):** VTON Studio to select model + garment + generate try-on.  
  - **Wardrobe (/app/wardrobe):** Upload and manage garment images.  
  - **Models (/app/models):** Upload and manage model images.  
  - **History (/app/history):** View previously generated try-on images.  
- Implement Next.js API routes:  
  - `/api/generate-try-on`: validate user, fetch URLs from Supabase, call Pixelcut API, upload result, store record.  
  - `/api/upload-url`: generate signed upload URLs for direct-to-storage file uploads.  
- Integrate Supabase as BaaS: Auth, Database (PostgreSQL), Storage.  
- Use TanStack Query for data fetching, React Hook Form + Zod for form validation, Zustand or React Context for client state.  
- Dockerize the Next.js app for consistent local development.  

### Out-of-Scope (Phase 1)
- Mobile app or React Native implementation.  
- Real-time collaboration features.  
- Advanced analytics or admin dashboards.  
- Bulk import/export of assets.  
- CI/CD pipeline automation (will outline but not fully implement).  
- SEO optimization and marketing pages.  

## 3. User Flow

When a new user lands on the site, they sign up or log in using Supabase Auth. Upon success, they’re redirected to the Dashboard, which shows the VTON Studio interface: a sidebar or header with navigation links (Dashboard, Wardrobe, Models, History). In the main area, they see controls to pick a model and a garment, plus a “Generate Try-On” button.

In Wardrobe and Models pages, the user can upload new images via drag-and-drop or file picker. Uploads use a signed URL from `/api/upload-url` and go straight into Supabase Storage. On the History page, past generations display in a grid. Clicking a thumbnail opens a larger preview. Users can repeat the generate flow as many times as they like, with each API call securely proxied by Next.js.

## 4. Core Features

- **Authentication:** Sign up, sign in, and session management with Supabase Auth.  
- **VTON Studio (Dashboard):** Select model + garment, trigger Pixelcut API generation, and show loading state.  
- **Wardrobe Management:** Upload, list, and delete garment images.  
- **Model Management:** Upload, list, and delete model images.  
- **History Gallery:** List generated try-on images with timestamps, view/delete entries.  
- **API Proxy Routes:**  
  - `/api/generate-try-on` for secure Pixelcut calls and database writes.  
  - `/api/upload-url` for signed upload URLs.  
- **State Management:** TanStack Query for server state and real-time updates; Zustand/Context for UI selections.  
- **Form Handling & Validation:** React Hook Form + Zod for uploads and user inputs.  

## 5. Tech Stack & Tools

- **Frontend:** Next.js (App Router), React, TypeScript, Tailwind CSS, shadcn/ui.  
- **Backend/API:** Next.js API Routes (serverless functions), TypeScript.  
- **Authentication & Data:** Supabase (Auth, Postgres Database, Storage).  
- **Third-Party API:** Pixelcut API for image try-on.  
- **State & Data Fetching:** TanStack Query, Zustand or React Context.  
- **Forms & Validation:** React Hook Form, Zod.  
- **Containerization:** Docker for local dev environment.  
- **Hosting (Phase 1):** Vercel or any Node-capable platform.  

## 6. Non-Functional Requirements

- **Performance:** Initial page load under 2s on 3G; API responses under 300ms for Supabase queries.  
- **API Latency:** Try-on endpoint completes in under 5 seconds (dependent on Pixelcut).  
- **Security:**  
  - All sensitive keys in environment variables.  
  - Supabase Row Level Security (RLS) enabled to isolate user data.  
  - HTTPS enforced.  
- **Usability:**  
  - Responsive design for desktop and tablet.  
  - WCAG AA accessible color contrasts and ARIA labels.  

## 7. Constraints & Assumptions

- **Pixelcut API Key** must be valid and have sufficient rate limit.  
- **Supabase Service Role Key** needed for server-side operations (uploads, DB writes).  
- **Node.js v18+** is available in dev and production.  
- Docker is installed locally for development.  
- Developers have access to a Supabase project with Auth, Database, Storage set up.  

## 8. Known Issues & Potential Pitfalls

- **API Rate Limits:** Pixelcut may throttle requests. Mitigation: implement retry logic with exponential backoff and surface errors clearly to the user.  
- **Supabase RLS Misconfiguration:** Without proper policies, users could read/write others’ data. Mitigation: define RLS rules for each table before dev.  
- **CORS & Signed URLs:** Signed upload URLs must expire correctly. Mitigation: test upload flow end-to-end early.  
- **Error Handling:** Various failure points (auth expired, storage full, network errors). Mitigation: wrap every async call with try/catch and show user-friendly messages via a toast library (e.g., sonner).  

---
*This PRD is the single source of truth for your VTON Studio app. It should guide all follow-on documents: tech stack details, frontend guidelines, backend structure, file organization, and IDE conventions.*