# Tech Stack Document

This document explains the technology choices behind the **vton-studio-starter** template in simple terms. It shows how each tool fits together to give you a solid base for building a Virtual Try-On (VTON) application.

## 1. Frontend Technologies

We chose tools that let you build a fast, interactive, and attractive user interface without reinventing basic pieces.

- **Next.js (App Router)**
  - Why: Combines server-side and client-side code in one framework. Makes routing (moving between pages) and data fetching easy.
  - Benefit: You get faster page loads, SEO-friendly pages, and built-in API routes for backend logic.

- **TypeScript**
  - Why: Adds type checking on top of JavaScript.
  - Benefit: Catches errors early, gives clear documentation for your code, and makes refactoring safer.

- **Tailwind CSS**
  - Why: Utility-first styling framework.
  - Benefit: Lets you design your UI quickly with small, reusable style classes. No more wrestling with custom CSS files.

- **shadcn/ui**
  - Why: A library of pre-built, accessible UI components that work with Tailwind.
  - Benefit: Gives you buttons, forms, modals, and more out-of-the-box, so you can focus on your app’s look and feel.

- **TanStack Query**
  - Why: Manages data fetching, caching, and synchronization with the server.
  - Benefit: Automatically keeps your UI up to date, retries failed requests, and minimizes boilerplate code.

- **Zustand (or React Context)**
  - Why: Lightweight state management for simple UI state (like which model or garment is selected).
  - Benefit: Easy to set up and use, with minimal code overhead.

- **React Hook Form & Zod**
  - Why: Handles form state and validation.
  - Benefit: Provides a smooth user experience on forms (e.g., image uploads or profile updates) with clear error messages.

## 2. Backend Technologies

We rely on Next.js API routes and a cloud service to power authentication, data storage, and the VTON image generation workflow.

- **Next.js API Routes**
  - Why: Lets you write backend functions alongside your frontend in the same project.
  - Benefit: Keeps your code organized and secure, since secret keys never go to the browser.

- **Supabase Auth**
  - Why: Provides user sign-up, sign-in, and session management out-of-the-box.
  - Benefit: Secure, scalable, and easy to hook into both client and server code with the `@supabase/supabase-js` library.

- **Supabase Database (PostgreSQL)**
  - Why: Hosts your app data (user profiles, wardrobe items, models, generation history).
  - Benefit: Managed service with built-in backups, row-level security, and auto-generated types for TypeScript.

- **Supabase Storage**
  - Why: Stores user-uploaded images and VTON results.
  - Benefit: Generates signed upload URLs for secure uploads and serves files with fast edge caching.

- **Pixelcut API**
  - Why: Third-party service that generates try-on images.
  - Benefit: Handles complex image processing so you don’t have to build your own algorithm.

- **Docker**
  - Why: Defines a consistent development environment.
  - Benefit: Ensures everyone on your team runs the same Node.js version and dependencies locally.

## 3. Infrastructure and Deployment

This section covers how we host, deploy, and keep your project stable as it grows.

- **Version Control: Git & GitHub**
  - Why: Tracks changes to your code and makes collaboration easy.
  - Benefit: You can review code, roll back changes, and manage branches.

- **Hosting Platform: Vercel**
  - Why: Designed for Next.js apps.
  - Benefit: Automatic deployments on push, global edge network for fast page loads, and zero-config support for Next.js API routes.

- **CI/CD Pipeline (GitHub Actions)**
  - Why: Automates testing and deployment whenever you push code.
  - Benefit: Catches issues early, enforces quality checks, and deploys updates reliably.

- **Environment Variables (`.env`)**
  - Why: Stores secrets (Supabase keys, Pixelcut key) outside your code.
  - Benefit: Keeps credentials secure and lets you change them without editing code.

## 4. Third-Party Integrations

We connect to external services that add essential features without reinventing the wheel.

- **Supabase**
  - Auth, Database, Storage—your full backend as a service.
  - Benefit: One provider handles user management, data, and files with a unified API.

- **Pixelcut API**
  - Provides the core VTON image generation.
  - Benefit: You simply send model and garment images and get back a combined result ready to display.

- **sonner (Toast Notifications)**
  - Why: Shows quick success or error messages to users.
  - Benefit: Keeps users informed about long‐running tasks (like image generation) and any issues.

## 5. Security and Performance Considerations

We built in best practices to keep your users’ data safe and your app responsive.

- **Authentication & Authorization**
  - Supabase Auth with JSON Web Tokens (JWT) secures every API route.
  - Row-Level Security (RLS) in Supabase ensures users only see their own data.

- **Secure API Proxy**
  - All calls to the Pixelcut API happen on the server side, so private keys never reach the browser.

- **Data Validation**
  - Zod schemas validate incoming data on both client and server.
  - Prevents malformed or malicious requests from reaching your database or external APIs.

- **Performance Optimizations**
  - **Next.js Server Components:** Fetch data on the server to reduce client JavaScript.
  - **TanStack Query Caching:** Minimizes duplicate network requests.
  - **Tailwind’s Purge:** Removes unused CSS for smaller file sizes.
  - **Edge Caching (Vercel):** Delivers static assets and images from the nearest location to the user.

## 6. Conclusion and Overall Tech Stack Summary

By combining these technologies, the **vton-studio-starter** gives you:

- A single framework (Next.js) for both frontend and backend, reducing context switching.
- Strong type safety (TypeScript + Zod) for fewer runtime errors.
- Ready-to-use UI components (Tailwind CSS + shadcn/ui) so you can build attractive pages quickly.
- A robust backend (Supabase) that covers auth, data, and file storage without managing servers.
- Secure and scalable image generation via the Pixelcut API.
- Smooth developer experience with Docker, GitHub Actions, and Vercel.

This stack was chosen to help you focus on your unique VTON features—selecting models, uploading garments, and generating try-on images—while relying on proven tools for everything else. Enjoy coding your VTON Studio!