# Frontend Guideline Document

This document outlines the frontend setup for the **vton-studio-starter** project. It covers architecture, design principles, styling, components, state management, routing, performance, testing, and more. Anyone reading this—whether you’re a developer or a stakeholder—will understand how the frontend is structured and why certain choices were made.

## 1. Frontend Architecture

### 1.1 Overview
- **Framework:** Next.js with the App Router (TypeScript) handles both client and server code.  
- **UI Library:** Tailwind CSS for utility-first styling, supplemented by shadcn/ui for accessible, prebuilt components.  
- **Serverless API Layer:** Next.js API Routes act as a secure proxy to external services (e.g., Pixelcut API).  
- **Containerization:** Docker for consistent local development; fully supportable on Vercel.  

### 1.2 Scalability, Maintainability, Performance
- **Scalability:**  Modular folder structure (`/app`, `/components`, `/lib`, `/api`) makes it easy to add pages or features without clutter.  
- **Maintainability:**  TypeScript and Zod schemas ensure type safety from database to UI. Clear separation of concerns between layout, components, and API logic.  
- **Performance:**  Next.js built-in optimizations (server components, image optimization, incremental static regeneration). Tailwind’s purge removes unused CSS.  

## 2. Design Principles

### 2.1 Key Principles
1. **Usability:**  Intuitive layouts, clear calls to action, consistent navigation.  
2. **Accessibility:**  shadcn/ui components adhere to WCAG standards (keyboard navigation, ARIA roles).  
3. **Responsiveness:**  Mobile-first approach; fluid layouts and breakpoints defined in Tailwind’s config.  
4. **Consistency:**  Common UI patterns (buttons, modals, forms) share behavior and style across the app.  

### 2.2 Applying the Principles
- **Forms & Validation:**  React Hook Form + Zod for inline feedback and error messages.  
- **Keyboard & Screen Reader Support:**  All interactive elements use semantic HTML and `aria-*` attributes.  
- **Responsive Grids:**  Tailwind’s grid and flex utilities adjust automatically across screen sizes.  

## 3. Styling and Theming

### 3.1 Styling Approach
- **Utility-First CSS:**  Tailwind CSS is the primary styling method—fast to prototype, easy to maintain.  
- **Component Primitives:**  shadcn/ui offers headless primitives styled with Tailwind, ensuring consistency.  

### 3.2 Theming
- **Single Theme:**  A light theme with consistent use of primary, secondary, accent, and neutral colors.  
- **Dark Mode (Optional):**  Tailwind’s `dark` variant can be enabled for a dark theme switch.  

### 3.3 Visual Style
- **Style:**  Modern flat design with subtle glassmorphism on modals and cards (semi-transparent backgrounds and soft shadows).  
- **Color Palette:**  
  • Primary: #7C3AED (Violet-600)  
  • Secondary: #06B6D4 (Cyan-500)  
  • Accent: #FBBF24 (Yellow-400)  
  • Neutral Light: #F3F4F6 (Gray-100)  
  • Neutral Dark: #374151 (Gray-700)  
  • Danger: #EF4444 (Red-500)  

### 3.4 Typography
- **Font Family:**  Inter (system-fallback: `-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif`).  
- **Hierarchy:**  Tailwind’s typographic scale—`text-xl` for headings, `text-base` for paragraphs, `text-sm` for captions.  

## 4. Component Structure

### 4.1 Organization
```
/components               # Reusable UI components (ImageGrid, ModelCard, GarmentSelector)
  /ui                    # shadcn/ui primitives (Button, Input, Modal)
  /vton                  # VTON-specific composites (TryOnCanvas, SelectionControls)
/hooks                    # Custom React hooks (useUser, useCreditBalance)
/lib                      # Utilities (supabase-client.ts, api clients)
```

### 4.2 Reusability & Benefits
- **Atomic Components:**  Small, focused components (buttons, inputs) can be combined into more complex widgets.  
- **DRY Principle:**  Shared logic (e.g., fetching data) lives in hooks or lib functions—no duplication.  
- **Maintainability:**  Changes to a base component (e.g., button style) propagate throughout the app.  

## 5. State Management

### 5.1 Libraries and Patterns
- **Server State:**  TanStack Query for fetching wardrobe items, models, and generation history; handles caching, revalidation, and retries.  
- **Client State:**  Zustand (or React Context) for local UI state—e.g., current selection of model + garment.  
- **Form State:**  React Hook Form + Zod for schema-driven form validation and management.  

### 5.2 Data Flow
1. **Fetch Data:**  TanStack Query calls Next.js API routes (which use Supabase under the hood).  
2. **Local State Changes:**  Zustand stores temporary UI selections; updates trigger rerenders of the VTON studio.  
3. **Mutations:**  Submitting a generation request uses TanStack Query’s `useMutation`. On success, the history query is invalidated and refetched.  

## 6. Routing and Navigation

### 6.1 Next.js App Router
- **File-based Routing:**  `/app/dashboard/page.tsx`, `/app/wardrobe/page.tsx`, `/app/models/page.tsx`, `/app/history/page.tsx`.  
- **Layouts:**  Shared layout in `/app/layout.tsx` for header, navigation menu, and footer.  

### 6.2 Protected Routes
- **Auth Checks:**  ̀Layout.tsx` server component fetches session via Supabase. If unauthenticated, redirect to `/sign-in`.  

### 6.3 Navigation Structure
- Main nav items:  
  • Dashboard (VTON Studio)  
  • Wardrobe  
  • Models  
  • History  
  • Profile / Sign Out  

## 7. Performance Optimization

### 7.1 Key Strategies
- **Code Splitting:**  Automatic by Next.js; each route loads only the necessary JS.  
- **Lazy Loading:**  Dynamic imports for heavy components (e.g., image editor or large 3D viewers).  
- **Image Optimization:**  Next.js `Image` component for responsive, lazy-loaded images.  
- **Asset Compression:**  Tailwind CSS purge, gzip/Brotli via Vercel.  

### 7.2 Impact
- Faster initial load, lower bandwidth usage, smoother interactions in the VTON studio.  

## 8. Testing and Quality Assurance

### 8.1 Unit & Integration Tests
- **Tools:**  Vitest (or Jest) for unit tests of utility functions (e.g., credit logic), React component snapshots, and integration tests of small flows.  
- **Coverage:**  Aim for >80% on critical modules (API handlers, data-fetch hooks).  

### 8.2 End-to-End Tests
- **Tools:**  Playwright (or Cypress) to simulate user journeys—sign in, upload garment, select model, generate try-on, view history.  
- **CI Integration:**  Run E2E suite on every merge via GitHub Actions before deploying to Vercel.  

### 8.3 Linting & Formatting
- **ESLint:**  Enforce code quality and consistency (React Hooks rules, import sorting).  
- **Prettier:**  Automatic code formatting on save/commit.  

## 9. Conclusion and Overall Frontend Summary

This frontend setup combines Next.js App Router, TypeScript, Tailwind CSS, shadcn/ui, Supabase Auth & Storage, and a modern state-management stack. It’s designed for:
- **Rapid Development:**  A clear folder layout and prebuilt UI primitives let you focus on VTON logic.  
- **Robust Security:**  API proxy ensures secrets stay server-side; Supabase RLS protects user data.  
- **Excellent User Experience:**  Fast loads, responsive design, clear feedback during the try-on flow.  

Unique to this project is the seamless integration of a VTON pipeline—selecting models and garments, calling the Pixelcut API, and storing results—all wrapped in a cohesive, type-safe codebase. With these guidelines, any developer can confidently navigate and extend the frontend to meet evolving VTON requirements.