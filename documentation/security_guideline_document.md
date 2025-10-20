# Security Guidelines for vton-studio-starter VTON Application

This document provides a comprehensive set of security best practices tailored to the **vton-studio-starter** boilerplate, with a focus on the Virtual Try-On (VTON) use case. It covers the entire stack—from user authentication and API design to deployment and dependency management—ensuring your application is secure by design, operates under the principle of least privilege, and employs defense-in-depth.

---

## 1. Secure Defaults & Configuration

- **Environment Variables**
  - Never hard-code secrets (Supabase service role key, Pixelcut API key) in source files. Use `.env.local` or your cloud provider’s secrets manager.
  - Check in only a `.env.example` with placeholders.
- **Docker Configuration**
  - Drop unnecessary Linux capabilities and disable root in containers.
  - Set `NODE_ENV=production` in your production image.
- **Next.js Settings**
  - Disable dev error overlays in production (`NEXT_PUBLIC_NODE_ENV`).
  - Restrict custom headers and rewrites to minimal, well-reviewed rules.

---

## 2. Authentication & Access Control

- **Supabase Auth Integration**
  - Enforce strong passwords: minimum 12 characters, mixed case, numbers, symbols.
  - Enable Multi-Factor Authentication (MFA) for sensitive accounts.
  - Rotate service role keys periodically.
- **JWT Security**
  - Validate token signatures (`HS256`/`RS256`) and claims (`exp`, `aud`, `sub`).
  - Reject tokens using the `none` algorithm.
- **Role-Based Access Control (RBAC)**
  - Define Supabase RLS policies so users can only read/write their own `profiles`, `wardrobe_items`, `generations`.
  - Grant API routes the minimum privileges: use anon key for public operations, service role key only on server side.
- **Session Cookies**
  - Set `HttpOnly`, `Secure`, and `SameSite=Strict`.
  - Use short idle timeouts (e.g., 30 minutes) and enforce absolute expiration (e.g., 24 hours).
  - Regenerate session IDs on privilege changes to prevent fixation.

---

## 3. Input Handling & Validation

- **Server-Side Validation**
  - Use **Zod** schemas in API routes (e.g., `/app/api/generate-try-on/route.ts`) to validate request bodies and query parameters.
  - Reject requests with unexpected or malformed fields.
- **Client-Side Validation**
  - Employ **React Hook Form** with Zod resolvers for immediate user feedback—but never rely solely on it.
- **SQL/NoSQL Injection Prevention**
  - All database interactions go through `@supabase/supabase-js`. Avoid constructing raw SQL strings.
  - Do not interpolate user input into SQL. Use the Supabase query builder.
- **Cross-Site Scripting (XSS)**
  - Encode all user-supplied data before rendering in React components.
  - Use a strict **Content Security Policy** (CSP) to forbid inline scripts/styles and only allow trusted sources.

---

## 4. API & Backend Security

- **Enforce HTTPS Everywhere**
  - Redirect all HTTP traffic to HTTPS. Use HSTS (`max-age=31536000; includeSubDomains; preload`).
- **CORS Configuration**
  - Restrict origins to your frontend domain(s).
  - Only allow necessary methods (`GET`, `POST`, `PUT`, `DELETE`).
- **Rate Limiting & Throttling**
  - Protect critical endpoints (e.g., `/api/generate-try-on`) using a serverless rate limiter (IP + user ID).
- **Error Handling & Information Leakage**
  - Catch and handle all errors in API routes. Return generic error messages (e.g., “Unable to process request”).
  - Log full error details to a secure, centralized logging service (e.g., Sentry) with PII redacted.
- **API Versioning**
  - Prefix routes with `/v1/` to allow safe, incremental changes.

---

## 5. File Upload Security

- **Signed URLs**
  - Generate short-lived upload URLs in `/api/upload-url` using Supabase Storage.
- **Type & Size Validation**
  - On the client, restrict file types to JPEG/PNG and size to a safe maximum (e.g., 10 MB).
  - On server, verify `Content-Type`, file extension, and re-validate size.
- **Storage Isolation**
  - Store user uploads in per-user buckets or directories. Do not expose a global `public` bucket.
- **Malware Scanning**
  - Integrate a third-party scanning service (e.g., VirusTotal) as an asynchronous post-upload step.

---

## 6. Data Protection & Privacy

- **Encryption in Transit & Rest**
  - Supabase automatically enforces TLS for database and storage.
  - Verify that your hosting provider (Vercel) is configured with TLS 1.2+.
- **Sensitive Data Handling**
  - Hash any user-provided secrets with Argon2/bcrypt if you ever store them (Supabase Auth is preferred).
  - Mask PII in logs and error messages.
- **GDPR/CCPA Compliance**
  - Provide user data export and deletion endpoints.
  - Log consent and honor “right to be forgotten” requests.

---

## 7. Security Headers & Browser Controls

Implement the following HTTP headers at the CDN or application level:

- Content-Security-Policy: 
  - `default-src 'self'; script-src 'self' https://cdn.jsdelivr.net; style-src 'self' https://cdn.jsdelivr.net; img-src 'self' data: supabase.co; frame-ancestors 'none';`
- Strict-Transport-Security: `max-age=31536000; includeSubDomains; preload`
- X-Content-Type-Options: `nosniff`
- X-Frame-Options: `DENY`
- Referrer-Policy: `strict-origin-when-cross-origin`
- Permissions-Policy: Disable unused features (e.g., `geolocation=()`, `camera=()`).

---

## 8. Infrastructure & CI/CD Security

- **Dependency Management**
  - Use lockfiles (`package-lock.json`). Run nightly SCA scans (e.g., Dependabot or GitHub Advanced Security).
  - Audit new dependencies for maintenance status and CVEs.
- **CI/CD Pipeline**
  - Run unit tests (Vitest/Jest) and E2E tests (Playwright) on every PR.
  - Scan for secrets using a GitHub Action (e.g., truffleHog).
  - Deploy to a staging environment first. Use Infrastructure as Code (e.g., Terraform) with least-privilege roles.
- **Runtime Hardening**
  - Disable SSH in containers. Expose only necessary ports (e.g., 443).
  - Apply automatic security updates for Docker base images.

---

## 9. Monitoring & Incident Response

- **Logging & Alerts**
  - Centralize logs (API access, errors, auth events) in a SIEM or APM platform.
  - Alert on anomalous spikes in 5xx errors or repeated authentication failures.
- **Incident Playbook**
  - Define roles and contacts for incident response.
  - Prepare rollback strategies and database backups.

---

## 10. Developer Best Practices

- **Code Reviews**
  - Enforce peer review for all security-sensitive changes (auth, file uploads, permissions).
- **Secure Coding Training**
  - Ensure team members understand OWASP Top 10 and Supabase RLS policies.
- **Documentation**
  - Keep this security guideline updated as features evolve.

---

Security is an ongoing process. Integrate these controls early, test continuously, and review periodically to keep the **vton-studio-starter** application resilient against emerging threats.