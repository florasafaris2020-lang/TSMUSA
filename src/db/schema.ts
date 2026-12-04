import {
  boolean,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
} from "drizzle-orm/pg-core";

/** Key/value blocks of editable website narration (hero, sections, footer, contact). */
export const settings = pgTable("settings", {
  id: serial("id").primaryKey(),
  key: text("key").notNull().unique(),
  label: text("label").notNull().default(""),
  body: text("body").notNull().default(""),
  image: text("image"),
  json: jsonb("json"),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export type SettingRow = typeof settings.$inferSelect;

/** Safari destinations (parks & reserves). */
export const destinations = pgTable("destinations", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  country: text("country").notNull().default("Kenya"),
  tagline: text("tagline").notNull().default(""),
  description: text("description").notNull().default(""),
  highlights: jsonb("highlights").$type<string[]>().notNull().default([]),
  image: text("image").notNull().default(""),
  featured: boolean("featured").notNull().default(false),
  sortOrder: integer("sort_order").notNull().default(0),
  active: boolean("active").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export type DestinationRow = typeof destinations.$inferSelect;

export interface ItineraryDay {
  day: number;
  title: string;
  description: string;
  image?: string;
}

export interface FaqItem {
  q: string;
  a: string;
}

/** Safari trips (formerly "packages" on the reference site). */
export const trips = pgTable("trips", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  country: text("country").notNull().default("Kenya"),
  region: text("region").notNull().default("kenya"), // kenya | tanzania | combined
  days: integer("days").notNull().default(7),
  nights: integer("nights").notNull().default(6),
  summary: text("summary").notNull().default(""),
  description: text("description").notNull().default(""),
  highlights: jsonb("highlights").$type<string[]>().notNull().default([]),
  itinerary: jsonb("itinerary").$type<ItineraryDay[]>().notNull().default([]),
  included: jsonb("included").$type<string[]>().notNull().default([]),
  excluded: jsonb("excluded").$type<string[]>().notNull().default([]),
  faqs: jsonb("faqs").$type<FaqItem[]>().notNull().default([]),
  priceNote: text("price_note").notNull().default(""),
  image: text("image").notNull().default(""),
  featured: boolean("featured").notNull().default(false),
  active: boolean("active").notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export type TripRow = typeof trips.$inferSelect;

/** Uploaded / catalogued pictures. */
export const media = pgTable("media", {
  id: serial("id").primaryKey(),
  filename: text("filename").notNull().default(""),
  path: text("path").notNull().unique(),
  alt: text("alt").notNull().default(""),
  caption: text("caption").notNull().default(""),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export type MediaRow = typeof media.$inferSelect;

/** Contact-form enquiries from the public site. */
export const enquiries = pgTable("enquiries", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  phone: text("phone").notNull().default(""),
  travelDates: text("travel_dates").notNull().default(""),
  interest: text("interest").notNull().default(""),
  message: text("message").notNull(),
  tripSlug: text("trip_slug").notNull().default(""),
  travellers: integer("travellers"),
  isRead: boolean("is_read").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export type EnquiryRow = typeof enquiries.$inferSelect;

/** FAQs, scoped to the home page or to a specific trip slug. */
export const faqs = pgTable("faqs", {
  id: serial("id").primaryKey(),
  scope: text("scope").notNull().default("home"), // home | trip
  tripSlug: text("trip_slug"),
  question: text("question").notNull(),
  answer: text("answer").notNull(),
  sortOrder: integer("sort_order").notNull().default(0),
  active: boolean("active").notNull().default(true),
});

export type FaqRow = typeof faqs.$inferSelect;
