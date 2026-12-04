"use client";

import { useState } from "react";
import type { DestinationRow, MediaRow } from "@/db/schema";

interface Props {
  items: DestinationRow[];
  media: MediaRow[];
  onChange: (items: DestinationRow[]) => void;
}

type Form = {
  id?: number;
  slug: string;
  name: string;
  country: string;
  tagline: string;
  description: string;
  highlights: string;
  image: string;
  featured: boolean;
  active: boolean;
  sortOrder: number;
};

const EMPTY: Form = {
  slug: "",
  name: "",
  country: "Kenya",
  tagline: "",
  description: "",
  highlights: "",
  image: "",
  featured: false,
  active: true,
  sortOrder: 0,
};

export default function DestinationsManager({ items, media, onChange }: Props) {
  const [editing, setEditing] = useState<Form | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  function startEdit(d: DestinationRow) {
    setEditing({
      id: d.id,
      slug: d.slug,
      name: d.name,
      country: d.country,
      tagline: d.tagline,
      description: d.description,
      highlights: (d.highlights ?? []).join("\n"),
      image: d.image,
      featured: d.featured,
      active: d.active,
      sortOrder: d.sortOrder,
    });
    setError("");
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    setBusy(true);
    setError("");
    try {
      const payload = {
        ...editing,
        highlights: editing.highlights.split("\n").map((s) => s.trim()).filter(Boolean),
        sortOrder: Number(editing.sortOrder) || 0,
      };
      const res = await fetch(
        editing.id ? `/api/admin/destinations/${editing.id}` : "/api/admin/destinations",
        {
          method: editing.id ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        },
      );
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) throw new Error(data.error || "Save failed");
      const item = data.item as DestinationRow;
      if (editing.id) {
        onChange(items.map((x) => (x.id === item.id ? item : x)));
      } else {
        onChange([...items, item]);
      }
      setEditing(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Save failed");
    } finally {
      setBusy(false);
    }
  }

  async function remove(id: number) {
    if (!confirm("Delete this destination?")) return;
    const res = await fetch(`/api/admin/destinations/${id}`, { method: "DELETE" });
    if (res.ok) onChange(items.filter((x) => x.id !== id));
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-brand-green-dark">Destinations</h1>
          <p className="mt-1 text-sm text-slate-600">Parks &amp; reserves shown on the Destinations pages.</p>
        </div>
        <button onClick={() => { setEditing({ ...EMPTY }); setError(""); }} className="btn-primary !px-5 !py-2.5 text-xs">
          + New Destination
        </button>
      </div>

      {editing && (
        <form onSubmit={save} className="card space-y-4 p-6">
          <h2 className="text-lg font-extrabold text-brand-green-dark">{editing.id ? "Edit Destination" : "New Destination"}</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label">Name *</label>
              <input className="input" value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} required />
            </div>
            <div>
              <label className="label">Slug (URL)</label>
              <input className="input" value={editing.slug} onChange={(e) => setEditing({ ...editing, slug: e.target.value })} placeholder="auto from name if empty" />
            </div>
            <div>
              <label className="label">Country</label>
              <select className="input" value={editing.country} onChange={(e) => setEditing({ ...editing, country: e.target.value })}>
                <option>Kenya</option>
                <option>Tanzania</option>
                <option>Uganda</option>
                <option>Rwanda</option>
              </select>
            </div>
            <div>
              <label className="label">Tagline</label>
              <input className="input" value={editing.tagline} onChange={(e) => setEditing({ ...editing, tagline: e.target.value })} />
            </div>
            <div>
              <label className="label">Sort order</label>
              <input className="input" type="number" value={editing.sortOrder} onChange={(e) => setEditing({ ...editing, sortOrder: Number(e.target.value) })} />
            </div>
            <div>
              <label className="label">Image</label>
              <select className="input" value={editing.image} onChange={(e) => setEditing({ ...editing, image: e.target.value })}>
                <option value="">— choose a picture —</option>
                {media.map((m) => (
                  <option key={m.id} value={m.path}>{m.path}</option>
                ))}
              </select>
              <input className="input mt-2" value={editing.image} onChange={(e) => setEditing({ ...editing, image: e.target.value })} placeholder="or paste a path: /images/... or /uploads/..." />
            </div>
          </div>
          <div>
            <label className="label">Description</label>
            <textarea className="input min-h-28" value={editing.description} onChange={(e) => setEditing({ ...editing, description: e.target.value })} />
          </div>
          <div>
            <label className="label">Highlights (one per line)</label>
            <textarea className="input min-h-24 font-mono text-xs" value={editing.highlights} onChange={(e) => setEditing({ ...editing, highlights: e.target.value })} />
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
              {busy ? "Saving..." : "Save Destination"}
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
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Country</th>
              <th className="px-4 py-3">Featured</th>
              <th className="px-4 py-3">Visible</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {items.map((d) => (
              <tr key={d.id} className="border-t border-black/5">
                <td className="px-4 py-2">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={d.image || "/images/hero-savanna-sunset.jpg"} alt="" className="h-10 w-16 rounded object-cover" />
                </td>
                <td className="px-4 py-2 font-bold text-brand-green-dark">{d.name}<span className="block text-xs font-normal text-slate-400">/{d.slug}</span></td>
                <td className="px-4 py-2 text-slate-600">{d.country}</td>
                <td className="px-4 py-2">{d.featured ? <span className="font-bold text-brand-orange">★</span> : "—"}</td>
                <td className="px-4 py-2">{d.active ? "Yes" : "No"}</td>
                <td className="px-4 py-2">
                  <div className="flex gap-2">
                    <button onClick={() => startEdit(d)} className="rounded-lg bg-brand-green px-3 py-1.5 text-xs font-bold text-white hover:bg-brand-green-dark">Edit</button>
                    <button onClick={() => remove(d.id)} className="rounded-lg bg-red-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-red-700">Delete</button>
                  </div>
                </td>
              </tr>
            ))}
            {items.length === 0 && (
              <tr><td colSpan={6} className="px-4 py-8 text-center text-slate-500">No destinations yet.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
