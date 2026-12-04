import { sql } from "drizzle-orm";
import { db } from "@/db";
import { destinations, faqs, media, settings, trips } from "@/db/schema";
import { SEED_DESTINATIONS, SEED_FAQS, SEED_MEDIA, SEED_SETTINGS, SEED_TRIPS } from "@/lib/seed-data";

let ensured: Promise<void> | null = null;

const DDL = sql`
  CREATE TABLE IF NOT EXISTS settings (
    id serial PRIMARY KEY,
    key text NOT NULL UNIQUE,
    label text NOT NULL DEFAULT '',
    body text NOT NULL DEFAULT '',
    image text,
    json jsonb,
    updated_at timestamptz NOT NULL DEFAULT now()
  );
  CREATE TABLE IF NOT EXISTS destinations (
    id serial PRIMARY KEY,
    slug text NOT NULL UNIQUE,
    name text NOT NULL,
    country text NOT NULL DEFAULT 'Kenya',
    tagline text NOT NULL DEFAULT '',
    description text NOT NULL DEFAULT '',
    highlights jsonb NOT NULL DEFAULT '[]'::jsonb,
    image text NOT NULL DEFAULT '',
    featured boolean NOT NULL DEFAULT false,
    sort_order integer NOT NULL DEFAULT 0,
    active boolean NOT NULL DEFAULT true,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
  );
  CREATE TABLE IF NOT EXISTS trips (
    id serial PRIMARY KEY,
    slug text NOT NULL UNIQUE,
    title text NOT NULL,
    country text NOT NULL DEFAULT 'Kenya',
    region text NOT NULL DEFAULT 'kenya',
    days integer NOT NULL DEFAULT 7,
    nights integer NOT NULL DEFAULT 6,
    summary text NOT NULL DEFAULT '',
    description text NOT NULL DEFAULT '',
    highlights jsonb NOT NULL DEFAULT '[]'::jsonb,
    itinerary jsonb NOT NULL DEFAULT '[]'::jsonb,
    included jsonb NOT NULL DEFAULT '[]'::jsonb,
    excluded jsonb NOT NULL DEFAULT '[]'::jsonb,
    faqs jsonb NOT NULL DEFAULT '[]'::jsonb,
    price_note text NOT NULL DEFAULT '',
    image text NOT NULL DEFAULT '',
    featured boolean NOT NULL DEFAULT false,
    active boolean NOT NULL DEFAULT true,
    sort_order integer NOT NULL DEFAULT 0,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
  );
  CREATE TABLE IF NOT EXISTS media (
    id serial PRIMARY KEY,
    filename text NOT NULL DEFAULT '',
    path text NOT NULL UNIQUE,
    alt text NOT NULL DEFAULT '',
    caption text NOT NULL DEFAULT '',
    created_at timestamptz NOT NULL DEFAULT now()
  );
  CREATE TABLE IF NOT EXISTS enquiries (
    id serial PRIMARY KEY,
    name text NOT NULL,
    email text NOT NULL,
    phone text NOT NULL DEFAULT '',
    travel_dates text NOT NULL DEFAULT '',
    interest text NOT NULL DEFAULT '',
    message text NOT NULL,
    trip_slug text NOT NULL DEFAULT '',
    travellers integer,
    is_read boolean NOT NULL DEFAULT false,
    created_at timestamptz NOT NULL DEFAULT now()
  );
  CREATE TABLE IF NOT EXISTS faqs (
    id serial PRIMARY KEY,
    scope text NOT NULL DEFAULT 'home',
    trip_slug text,
    question text NOT NULL,
    answer text NOT NULL,
    sort_order integer NOT NULL DEFAULT 0,
    active boolean NOT NULL DEFAULT true
  );
  ALTER TABLE enquiries ADD COLUMN IF NOT EXISTS travellers integer;
`;

async function count(table: "settings" | "trips" | "destinations" | "faqs" | "media"): Promise<number> {
  const result = await db.execute<{ c: string }>(sql.raw(`SELECT count(*)::text AS c FROM ${table}`));
  return Number(result.rows[0]?.c ?? 0);
}

/**
 * Creates the schema if needed and seeds demo content on first boot.
 * Safe to call repeatedly — it is idempotent.
 */
export function ensureDatabase(): Promise<void> {
  if (!ensured) {
    ensured = (async () => {
      await db.execute(DDL);

      if ((await count("settings")) === 0) {
        await db.insert(settings).values(
          SEED_SETTINGS.map((s) => ({
            key: s.key,
            label: s.label,
            body: s.body,
            image: s.image ?? null,
            json: s.json ?? null,
          })),
        );
      }
      if ((await count("destinations")) === 0) {
        await db.insert(destinations).values(SEED_DESTINATIONS);
      }
      if ((await count("trips")) === 0) {
        await db.insert(trips).values(SEED_TRIPS);
      }
      if ((await count("faqs")) === 0) {
        await db.insert(faqs).values(SEED_FAQS);
      }
      if ((await count("media")) === 0) {
        await db.insert(media).values(
          SEED_MEDIA.map((m) => ({ filename: m.filename, path: m.path, alt: m.alt })),
        );
      }
    })().catch((err) => {
      // allow retry on next call
      ensured = null;
      throw err;
    });
  }
  return ensured;
}
