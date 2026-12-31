# CaterPro — Catering Service Management Platform

CaterPro is a catering discovery and event-booking platform concept connecting customers with catering businesses. The repository includes a Next.js App Router frontend scaffold, an Express/MongoDB API starter, role-aware dashboard shells, booking workflow foundations and a grounded AI assistant endpoint.

## Live URL
Not deployed yet. Configure the Vercel project after the required production environment variables and API hosting are available.

## Key features scaffolded
- Responsive CaterPro landing, about, contact, package, login and registration pages
- Package search/filter UI and package detail/booking form foundations
- Customer, manager and admin dashboard entry screens
- BetterAuth email/password and Google provider configuration
- BetterAuth JWT/JWKS verification middleware for Express
- MongoDB package CRUD, booking lifecycle, role checks and analytics aggregation
- Pay-after-completion payment eligibility guard
- Gemini assistant endpoint grounded in published package data
- Input validation, CORS allowlist, Helmet and API rate limiting

## Tech stack
Next.js App Router, React, TypeScript, BetterAuth, MongoDB, Express, Zod, jose and Gemini API.

## Local setup
1. Copy root `.env.example` to `.env.local` and set credentials.
2. Copy `server/.env.example` to `server/.env`.
3. Install dependencies with `npm install` in the root and `npm install` in `server/`.
4. Start the Next.js frontend using `npm run dev`.
5. Start the Express API using `npm run api:dev`.

## Environment variables
See root and server `.env.example` files. Never commit real MongoDB credentials, BetterAuth secrets, Google credentials, Gemini keys or payment gateway secrets.

## Important implementation status
This is a development scaffold, not a production-complete submission. BetterAuth/JWKS issuer and audience settings must be verified against the deployed BetterAuth JWT plugin. The Express API needs its own production host and the frontend needs an API base/rewrite configuration. SSLCommerz session creation and callback validation are intentionally not enabled: the payment route returns a safe not-configured response until gateway verification is implemented. AI requires a Gemini key. Role-protected manager/admin UI pages are shells; production authorization must be enforced on every API and page. Add tests and complete deployment verification before submission.

## API starter packages
Express, CORS, dotenv, MongoDB, Helmet, express-rate-limit, Zod and jose.
