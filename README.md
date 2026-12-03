# ELIM — Salles des Fêtes

Website prototype for ELIM in Cotonou. French-language, responsive website with a reservation enquiry form.

## Stack
- Node.js 20+
- Express
- PostgreSQL (Neon)
- Plain HTML, CSS and JavaScript

## Run locally
```bash
npm install
DATABASE_URL="postgresql://..." npm start
``
Open http://localhost:10000.

## Environment variables
- `DATABASE_URL`: Neon PostgreSQL connection string. Keep it private; never commit it.
- `PORT`: provided by Render automatically.
- `NODE_ENV`: set to `production` on Render.

The API creates the `reservation_requests` table on first valid form submission. The reference schema is also available in `db/schema.sql`.

## Deploy on Render
Create a Node web service from this repository:
- Runtime: Node
- Build command: `npm install`
- Start command: `npm start`
- Region: Frankfurt
- Plan: Free for prototype/testing
- Environment variable: `DATABASE_URL` (add in Render Dashboard)

Health endpoint: `/api/health`.

## Before public launch
This is a demonstration build. Confirm the venue's authorization to publish its name, logo and photographs. Verify the address, telephone, event types and all operational details with ELIM. Replace demonstration photography with authorized venue photographs. Confirm privacy wording and the process for handling enquiries. The form submits an enquiry only; it does not confirm a booking.

## Security notes
- Parameterized SQL statements
- Server-side field validation
- Request rate limiting
- Security headers and JSON body size limit
- No public admin dashboard or guest login
- Do not store payment-card data or sensitive identity documents