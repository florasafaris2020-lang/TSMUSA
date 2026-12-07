# TSM Tours & Travel — website

Marketing site for **TSM Tours & Travel (S. Lakhani)**, a safari operator based on Mfulu Avenue, South C, Nairobi, Kenya. It presents the company's destinations and itineraries, and gives visitors a way to send a travel enquiry.

**Live site:** https://tsmusa-xekb1e-preview.freebuff.site

Pages: home, destinations, safari trips, Kenya & Tanzania, about, contact (with the enquiry form and the representative in India) and a small `/admin` area for reviewing enquiries and media.

- **Framework:** Next.js 16 (App Router, React 19, TypeScript)
- **Styling:** Tailwind CSS 4
- **Data:** Postgres through Drizzle ORM (only used by `/admin`)
- **Enquiries:** the contact form posts to a Formspree endpoint, so submissions arrive by email without a backend of their own

## Run it locally

Requires Node.js 20 or newer and npm.

```bash
npm install
npm run dev
```

The site is then at http://localhost:3000.

Other scripts:

```bash
npm run build      # production build
npm start          # serve the production build
npm run lint       # eslint
npm run typecheck  # tsc --noEmit
```

## Environment variables

Both are optional — the public site runs without them. Put them in a `.env` file at the project root.

| Variable | Purpose |
| --- | --- |
| `ADMIN_PASSWORD` | The password accepted at `/admin/login`. If it is unset, the admin login reports that no password is configured and refuses sign-in. |
| `DATABASE_URL` | Postgres connection string for `/admin`. Without it the admin area reports that the database is not configured and the public pages are unaffected. |

Never commit `.env`; it is ignored by Git.

## Deployment

The site is built for Cloudflare Workers with the OpenNext adapter (`@opennextjs/cloudflare`, `wrangler`) and is published through a managed hosting environment, so there is no separate server to run. Run `npm run build` locally to check a change before publishing.

## Repository layout

```
src/app/          routes (pages, admin, API routes)
src/components/   UI components, including the enquiry form
src/lib/          site content, auth and helpers
src/db/           Drizzle schema and database access
public/images/    photography and logo
```
