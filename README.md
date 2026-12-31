# CaterPro — Catering Service Management Platform

CaterPro is a catering discovery and event-booking platform concept connecting customers with catering businesses. This repository currently contains the responsive frontend prototype and an API starter; production authentication, MongoDB persistence, payment verification and AI provider integration must be configured before real transactions.

## Live URL
- Configure after deployment: `https://<your-vercel-domain>`

## Key features in the current frontend
- Catering package discovery with category, text and price filters
- Package detail view and booking request form
- Customer / catering manager / admin dashboard preview
- Booking status and pay-after-completion UI flow
- CaterPro Assistant demo interface (not connected to an AI provider)
- Responsive navigation, loading/empty states and accessible form labels

## Planned production stack
- Frontend: Next.js App Router, TypeScript, Tailwind CSS, Motion
- Authentication: BetterAuth, MongoDB adapter, JWT plugin
- API: Express.js, MongoDB aggregation pipelines
- Payment: SSLCommerz or Stripe, with server-side verification
- AI: Gemini API called only from the backend

## Run the current frontend
Open `index.html` in a browser or run:
```bash
npx serve .
``

## API starter
```bash
cd server
cp .env.example .env
npm install
npm run dev
``
The API starter validates inputs and exposes health/package endpoints. Configure MongoDB and authentication before enabling protected production workflows.

## Environment variables
See `server/.env.example`. Never commit real database credentials, JWT secrets, payment keys or AI API keys.

## Security and payment notes
- Customers cannot choose their own privileged role.
- Booking totals must be calculated from the database package price and guest count.
- Payment is enabled only after a manager marks an event Completed.
- The server must verify gateway callbacks before changing a booking to Paid.
- The current repository prototype does not process real payments or store real bookings.

## npm packages (API starter)
`express`, `cors`, `dotenv`, `mongodb`, `helmet`, `express-rate-limit`, `zod`, `jsonwebtoken`.

## Project structure
- `index.html`, `styles.css`, `app.js`: responsive frontend prototype
- `server/`: Express API starter and environment template
