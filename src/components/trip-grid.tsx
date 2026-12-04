"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { TripDTO } from "@/lib/content";

const REGIONS = [
  { value: "all", label: "All Trips" },
  { value: "kenya", label: "Kenya" },
  { value: "tanzania", label: "Tanzania" },
  { value: "combined", label: "Kenya & Tanzania" },
];

const LENGTHS = [
  { value: "all", label: "Any length" },
  { value: "short", label: "1–5 days" },
  { value: "week", label: "6–9 days" },
  { value: "long", label: "10+ days" },
];

export function TripCard({ trip }: { trip: TripDTO }) {
  return (
    <Link
      href={`/safaris/${trip.slug}`}
      className="card group flex flex-col overflow-hidden transition hover:-translate-y-1 hover:shadow-[0_20px_50px_rgba(29,56,14,0.16)]"
    >
      <div className="relative h-52 overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={trip.image || "/images/hero-savanna-sunset.jpg"}
          alt={trip.title}
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          loading="lazy"
        />
        <span className="absolute left-3 top-3 rounded-full bg-brand-green/90 px-3 py-1 text-xs font-bold text-white">
          {trip.country}
        </span>
        {trip.featured && (
          <span className="absolute right-3 top-3 rounded-full bg-brand-orange px-3 py-1 text-xs font-bold text-white">
            Popular
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col p-5">
        <p className="text-xs font-bold uppercase tracking-wider text-brand-orange">
          {trip.days} Day{trip.days === 1 ? "" : "s"}
          {trip.nights > 0 ? ` · ${trip.nights} Night${trip.nights === 1 ? "" : "s"}` : ""}
        </p>
        <h3 className="mt-1.5 text-lg font-extrabold leading-snug text-brand-green-dark group-hover:text-brand-orange">
          {trip.title}
        </h3>
        <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600">{trip.summary}</p>
        <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-brand-green">
          View Trip
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="h-4 w-4 transition group-hover:translate-x-1">
            <path d="M5 12h14m-6-6 6 6-6 6" />
          </svg>
        </span>
      </div>
    </Link>
  );
}

export default function TripGrid({ trips, showFilters = true }: { trips: TripDTO[]; showFilters?: boolean }) {
  const [region, setRegion] = useState("all");
  const [length, setLength] = useState("all");

  const filtered = useMemo(() => {
    return trips.filter((t) => {
      if (region !== "all" && t.region !== region) return false;
      if (length === "short" && t.days > 5) return false;
      if (length === "week" && (t.days < 6 || t.days > 9)) return false;
      if (length === "long" && t.days < 10) return false;
      return true;
    });
  }, [trips, region, length]);

  return (
    <div>
      {showFilters && (
        <div className="mb-8 flex flex-wrap items-center gap-3">
          <div className="flex flex-wrap gap-2">
            {REGIONS.map((r) => (
              <button
                key={r.value}
                type="button"
                onClick={() => setRegion(r.value)}
                className={`rounded-full px-4 py-2 text-sm font-bold transition ${
                  region === r.value
                    ? "bg-brand-green text-white"
                    : "bg-white text-slate-600 ring-1 ring-black/10 hover:bg-brand-sand"
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>
          <select
            value={length}
            onChange={(e) => setLength(e.target.value)}
            className="rounded-full bg-white px-4 py-2 text-sm font-bold text-slate-600 ring-1 ring-black/10 focus:outline-none focus:ring-2 focus:ring-brand-orange"
            aria-label="Filter by trip length"
          >
            {LENGTHS.map((l) => (
              <option key={l.value} value={l.value}>{l.label}</option>
            ))}
          </select>
        </div>
      )}

      {filtered.length === 0 ? (
        <p className="rounded-2xl bg-white p-8 text-center text-slate-500 ring-1 ring-black/5">
          No trips match your current filters.
        </p>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((t) => (
            <TripCard key={t.slug} trip={t} />
          ))}
        </div>
      )}
    </div>
  );
}
