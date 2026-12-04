import { asc, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { destinations, enquiries, faqs, media, settings, trips } from "@/db/schema";
import type { DestinationRow, EnquiryRow, FaqRow, MediaRow, SettingRow, TripRow } from "@/db/schema";
import { SEED_DESTINATIONS, SEED_FAQS, SEED_MEDIA, SEED_SETTINGS, SEED_TRIPS } from "@/lib/seed-data";

/* ------------------------------------------------------------------ */
/*  Content getters. Each one queries Postgres through Drizzle and     */
/*  falls back to the built-in seed copy if the database is empty or   */
/*  unreachable, so the site always renders.                           */
/* ------------------------------------------------------------------ */

function seedSettingsMap(): Map<string, SettingRow> {
  return new Map(
    SEED_SETTINGS.map((s, i) => [
      s.key,
      {
        id: i + 1,
        key: s.key,
        label: s.label,
        body: s.body,
        image: s.image ?? null,
        json: s.json ?? null,
        updatedAt: new Date(),
      } satisfies SettingRow,
    ]),
  );
}

export async function getAllSettings(): Promise<Map<string, SettingRow>> {
  try {
    const rows = await db.select().from(settings);
    if (rows.length > 0) return new Map(rows.map((r) => [r.key, r]));
  } catch {
    /* fall through to seed */
  }
  return seedSettingsMap();
}

export async function getSetting(key: string): Promise<SettingRow | undefined> {
  return (await getAllSettings()).get(key);
}

export async function getSettingJson<T>(key: string, fallback: T): Promise<T> {
  const row = await getSetting(key);
  if (row?.json) return row.json as T;
  const seed = seedSettingsMap().get(key);
  if (seed?.json) return seed.json as T;
  return fallback;
}

export async function getDestinations(opts?: { activeOnly?: boolean }): Promise<DestinationRow[]> {
  try {
    const rows = await db
      .select()
      .from(destinations)
      .orderBy(asc(destinations.sortOrder), asc(destinations.name));
    const list =
      rows.length > 0
        ? rows
        : SEED_DESTINATIONS.map((d, i) => ({ ...d, id: i + 1, createdAt: new Date(), updatedAt: new Date() }));
    return opts?.activeOnly === false ? list : list.filter((d) => d.active);
  } catch {
    const list = SEED_DESTINATIONS.map((d, i) => ({ ...d, id: i + 1, createdAt: new Date(), updatedAt: new Date() }));
    return opts?.activeOnly === false ? list : list.filter((d) => d.active);
  }
}

export async function getDestinationBySlug(slug: string): Promise<DestinationRow | undefined> {
  return (await getDestinations({ activeOnly: false })).find((d) => d.slug === slug);
}

export async function getTrips(opts?: { activeOnly?: boolean }): Promise<TripRow[]> {
  const fallback = SEED_TRIPS.map((t, i) => ({ ...t, id: i + 1, createdAt: new Date(), updatedAt: new Date() }));
  try {
    const rows = await db.select().from(trips).orderBy(asc(trips.sortOrder), asc(trips.title));
    const list = rows.length > 0 ? rows : fallback;
    return opts?.activeOnly === false ? list : list.filter((t) => t.active);
  } catch {
    return opts?.activeOnly === false ? fallback : fallback.filter((t) => t.active);
  }
}

export async function getTripBySlug(slug: string): Promise<TripRow | undefined> {
  return (await getTrips({ activeOnly: false })).find((t) => t.slug === slug);
}

export async function getFaqs(scope: string, tripSlug?: string | null): Promise<FaqRow[]> {
  const fallback = SEED_FAQS.map((f, i) => ({
    ...f,
    id: i + 1,
    tripSlug: f.tripSlug ?? null,
  }));
  try {
    const rows = await db.select().from(faqs).orderBy(asc(faqs.sortOrder), asc(faqs.id));
    const list = rows.length > 0 ? rows : fallback;
    return list.filter((f) => f.active && f.scope === scope && (tripSlug ? f.tripSlug === tripSlug : true));
  } catch {
    return fallback.filter((f) => f.active && f.scope === scope && (tripSlug ? f.tripSlug === tripSlug : true));
  }
}

export async function getMedia(): Promise<MediaRow[]> {
  try {
    const rows = await db.select().from(media).orderBy(desc(media.createdAt));
    if (rows.length > 0) return rows;
  } catch {
    /* fall through */
  }
  return SEED_MEDIA.map((m, i) => ({ ...m, caption: "", id: i + 1, createdAt: new Date() }));
}

export async function getEnquiries(): Promise<EnquiryRow[]> {
  try {
    return await db.select().from(enquiries).orderBy(desc(enquiries.createdAt));
  } catch {
    return [];
  }
}

/** Serialize helpers so rows can be passed from server to client components. */
export type TripDTO = Omit<TripRow, "createdAt" | "updatedAt"> & { createdAt: string; updatedAt: string };
export function toTripDTO(t: TripRow): TripDTO {
  return { ...t, createdAt: t.createdAt.toISOString(), updatedAt: t.updatedAt.toISOString() };
}
export type DestinationDTO = Omit<DestinationRow, "createdAt" | "updatedAt"> & { createdAt: string; updatedAt: string };
export function toDestinationDTO(d: DestinationRow): DestinationDTO {
  return { ...d, createdAt: d.createdAt.toISOString(), updatedAt: d.updatedAt.toISOString() };
}
