"use client";

import { useState } from "react";
import type { FaqItem, ItineraryDay, MediaRow, TripRow } from "@/db/schema";

interface Props {
  items: TripRow[];
  media: MediaRow[];
  onChange: (items: TripRow[]) => void;
}

type Form = {
  id?: number;
  slug: string;
  title: string;
  country: string;
  region: string;
  days: number;
  nights: number;
  summary: string;
  description: string;
  highlights: string;
  included: string;
  excluded: string;
  itinerary: string;
  faqs: string;
  priceNote: string;
  image: string;
  featured: boolean;
  active: boolean;
  sortOrder: number;
};

const EMPTY: Form = {
  slug: "",
  title: "",
  country: "Kenya",
  region: "kenya",
  days: 7,
  nights: 6,
  summary: "",
  description: "",
  highlights: "",
  included: "",
  excluded: "",
  itinerary: "",
  faqs: "",
  priceNote: "",
  image: "",
  featured: false,
  active: true,
  sortOrder: 0,
};

const ITINERARY_HINT = '[{"day":1,"title":"Nairobi to Masai Mara","description":"...","image":"/images/mara-lion.jpg"}]';
const FAQ_HINT = '[{"q":"Is this private?","a":"Yes..."}]';

function lines(v: string): string[] {
  return v.split("\n").map((s) => s.trim()).filter(Boolean);
}

export default function TripsManager({ items, media, onChange }: Props) {
  const [editing, setEditing] = useState<Form | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  function startEdit(t: TripRow) {
    setEditing({
      id: t.id,
      slug: t.slug,
      title: t.title,
      country: t.country,
      region: t.region,
      days: t.days,
      nights: t.nights,
      summary: t.summary,
      description: t.description,
      highlights: (t.highlights ?? []).join("\n"),
      included: (t.included ?? []).join("\n"),
      excluded: (t.excluded ?? []).join("\n"),
      itinerary: t.itinerary?.length ? JSON.stringify(t.itinerary, null, 2) : "",
      faqs: t.faqs?.length ? JSON.stringify(t.faqs, null, 2) : "",
      priceNote: t.priceNote ?? "",
      image: t.image,
      featured: t.featured,
      active: t.active,
      sortOrder: t.sortOrder,
    });
    setError("");
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    setBusy(true);
    setError("");
    let itinerary: ItineraryDay[] = [];
    let faqs: FaqItem[] = [];
    try {
      if (editing.itinerary.trim()) itinerary = JSON.parse(editing.itinerary) as ItineraryDay[];
      if (editing.faqs.trim()) faqs = JSON.parse(editing.faqs) as FaqItem[];
    } catch {
      setError("The itinerary or FAQ field is not valid JSON. Fix it or clear the field.");
      setBusy(false);
      return;
    }
    try {
      const payload = {
        slug: editing.slug,
        title: editing.title,
        country: editing.country,
        region: editing.region,
        days: Number(editing.days) || 1,
        nights: Number(editing.nights) || 0,
        summary: editing.summary,
        description: editing.description,
        highlights: lines(editing.highlights),
        included: lines(editing.included),
        excluded: lines(editing.excluded),
        itinerary,
        faqs,
        priceNote: editing.priceNote,
        image: editing.image,
        featured: editing.featured,
        active: editing.active,
        sortOrder: Number(editing.sortOrder) || 0,
      };
      const res = await fetch(editing.id ? `/api/admin/trips/${editing.id}` : "/api/admin/trips", {
        method: editing.id ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) throw new Error(data.error || "Save failed");
      const item = data.item as TripRow;
      if (editing.id) onChange(items.map((x) => (x.id === item.id ? item : x)));
      else onChange([...items, item]);
      setEditing(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Save failed");
    } finally {
      setBusy(false);
    }
  }

  async function remove(id: number) {
    if (!confirm("Delete this safari trip?")) return;
    const res = await fetch(`/api/admin/trips/${id}`, { method: "DELETE" });
    if (res.ok) onChange(items.filter((x) => x.id !== id));
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-brand-green-dark">Safari Trips</h1>
          <p className="mt-1 text-sm text-slate-600">All itineraries listed under “Safari Trips” on the site. Create a new one with the button below.</p>
        </div>
        <button onClick={() => { setEditing({ ...EMPTY, sortOrder: items.length + 1 }); setError(""); }} className="btn-primary !px-5 !py-2.5 text-xs">
          + New Safari Trip
        </button>
      </div>

      {editing && (
        <form onSubmit={save} className="card space-y-4 p-6">
          <h2 className="text-lg font-extrabold text-brand-green-dark">{editing.id ? "Edit Safari Trip" : "New Safari Trip"}</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div className="sm:col-span-2 lg:col-span-3">
              <label className="label">Title *</label>
              <input className="input" value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} required placeholder="e.g. 7 Days Kenya Classic Circuit" />
            </div>
            <div>
              <label className="label">Slug (URL)</label>
              <input className="input" value={editing.slug} onChange={(e) => setEditing({ ...editing, slug: e.target.value })} placeholder="auto from title if empty" />
            </div>
            <div>
              <label className="label">Country label</label>
              <input className="input" value={editing.country} onChange={(e) => setEditing({ ...editing, country: e.target.value })} placeholder="Kenya / Tanzania / Kenya & Tanzania" />
            </div>
            <div>
              <label className="label">Region (filter)</label>
              <select className="input" value={editing.region} onChange={(e) => setEditing({ ...editing, region: e.target.value })}>
                <option value="kenya">Kenya</option>
                <option value="tanzania">Tanzania</option>
                <option value="combined">Kenya &amp; Tanzania (combined)</option>
              </select>
            </div>
            <div>
              <label className="label">Days</label>
              <input className="input" type="number" min={1} value={editing.days} onChange={(e) => setEditing({ ...editing, days: Number(e.target.value) })} />
            </div>
            <div>
              <label className="label">Nights</label>
              <input className="input" type="number" min={0} value={editing.nights} onChange={(e) => setEditing({ ...editing, nights: Number(e.target.value) })} />
            </div>
            <div>
              <label className="label">Sort order</label>
              <input className="input" type="number" value={editing.sortOrder} onChange={(e) => setEditing({ ...editing, sortOrder: Number(e.target.value) })} />
            </div>
            <div className="sm:col-span-2 lg:col-span-3">
              <label className="label">Hero picture</label>
              <select className="input" value={editing.image} onChange={(e) => setEditing({ ...editing, image: e.target.value })}>
                <option value="">— choose a picture —</option>
                {media.map((m) => (
                  <option key={m.id} value={m.path}>{m.path} — {m.alt}</option>
                ))}
              </select>
              <input className="input mt-2" value={editing.image} onChange={(e) => setEditing({ ...editing, image: e.target.value })} placeholder="or paste a path: /images/... or /uploads/..." />
              {editing.image && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={editing.image} alt="preview" className="mt-2 h-24 w-40 rounded-lg object-cover" />
              )}
            </div>
          </div>
          <div>
            <label className="label">Short summary (shown on cards)</label>
            <textarea className="input min-h-16" value={editing.summary} onChange={(e) => setEditing({ ...editing, summary: e.target.value })} />
          </div>
          <div>
            <label className="label">Full description (use blank lines between paragraphs)</label>
            <textarea className="input min-h-32" value={editing.description} onChange={(e) => setEditing({ ...editing, description: e.target.value })} />
          </div>
          <div className="grid gap-4 lg:grid-cols-3">
            <div>
              <label className="label">Highlights (one per line)</label>
              <textarea className="input min-h-36 font-mono text-xs" value={editing.highlights} onChange={(e) => setEditing({ ...editing, highlights: e.target.value })} />
            </div>
            <div>
              <label className="label">Included (one per line)</label>
              <textarea className="input min-h-36 font-mono text-xs" value={editing.included} onChange={(e) => setEditing({ ...editing, included: e.target.value })} />
            </div>
            <div>
              <label className="label">Excluded (one per line)</label>
              <textarea className="input min-h-36 font-mono text-xs" value={editing.excluded} onChange={(e) => setEditing({ ...editing, excluded: e.target.value })} />
            </div>
          </div>
          <div>
            <label className="label">Day-by-day itinerary (JSON array — leave empty if none)</label>
            <textarea className="input min-h-28 font-mono text-xs" value={editing.itinerary} onChange={(e) => setEditing({ ...editing, itinerary: e.target.value })} placeholder={ITINERARY_HINT} />
          </div>
          <div>
            <label className="label">Trip FAQs (JSON array — leave empty if none)</label>
            <textarea className="input min-h-24 font-mono text-xs" value={editing.faqs} onChange={(e) => setEditing({ ...editing, faqs: e.target.value })} placeholder={FAQ_HINT} />
          </div>
          <div>
            <label className="label">Pricing note</label>
            <textarea className="input min-h-20" value={editing.priceNote} onChange={(e) => setEditing({ ...editing, priceNote: e.target.value })} />
          </div>
          <div className="flex flex-wrap gap-6">
            <label className="flex items-center gap-2 text-sm font-semibold text-slate-700">
              <input type="checkbox" checked={editing.featured} onChange={(e) => setEditing({ ...editing, featured: e.target.checked })} />
              Featured on home page
            </label>
            <label className="flex items-center gap-2 text-sm font-semibold text-slate-700">
              <input type="checkbox" checked={editing.active} onChange={(e) => setEditing({ ...editing, active: e.target.checked })} />
              Visible on the site
            </label>
          </div>
          {error && <p className="text-sm font-semibold text-red-600">{error}</p>}
          <div className="flex gap-2">
            <button type="submit" disabled={busy} className="btn-primary !px-5 !py-2.5 text-xs disabled:opacity-60">
              {busy ? "Saving..." : "Save Trip"}
            </button>
            <button type="button" onClick={() => setEditing(null)} className="rounded-full px-5 py-2.5 text-xs font-bold text-slate-600 ring-1 ring-black/10 hover:bg-brand-sand">
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="overflow-x-auto rounded-2xl bg-white shadow ring-1 ring-black/5">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="bg-brand-green text-white">
              <th className="px-4 py-3">Picture</th>
              <th className="px-4 py-3">Trip</th>
              <th className="px-4 py-3">Region</th>
              <th className="px-4 py-3">Length</th>
              <th className="px-4 py-3">Featured</th>
              <th className="px-4 py-3">Visible</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {items.map((t) => (
              <tr key={t.id} className="border-t border-black/5">
                <td className="px-4 py-2">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={t.image || "/images/hero-savanna-sunset.jpg"} alt="" className="h-10 w-16 rounded object-cover" />
                </td>
                <td className="px-4 py-2 font-bold text-brand-green-dark">
                  {t.title}
                  <span className="block text-xs font-normal text-slate-400">/safaris/{t.slug}</span>
                </td>
                <td className="px-4 py-2 text-slate-600">{t.region}</td>
                <td className="px-4 py-2 text-slate-600">{t.days}D{t.nights > 0 ? ` ${t.nights}N` : ""}</td>
                <td className="px-4 py-2">{t.featured ? <span className="font-bold text-brand-orange">★</span> : "—"}</td>
                <td className="px-4 py-2">{t.active ? "Yes" : "No"}</td>
                <td className="px-4 py-2">
                  <div className="flex gap-2">
                    <button onClick={() => startEdit(t)} className="rounded-lg bg-brand-green px-3 py-1.5 text-xs font-bold text-white hover:bg-brand-green-dark">Edit</button>
                    <button onClick={() => remove(t.id)} className="rounded-lg bg-red-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-red-700">Delete</button>
                  </div>
                </td>
              </tr>
            ))}
            {items.length === 0 && (
              <tr><td colSpan={7} className="px-4 py-8 text-center text-slate-500">No safari trips yet — create the first one.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
