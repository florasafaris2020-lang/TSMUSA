"use client";

import { useState } from "react";
import type { FaqRow, TripRow } from "@/db/schema";

interface Props {
  items: FaqRow[];
  trips: TripRow[];
  onChange: (items: FaqRow[]) => void;
}

type Form = { id?: number; scope: string; tripSlug: string; question: string; answer: string; sortOrder: number; active: boolean };

const EMPTY: Form = { scope: "home", tripSlug: "", question: "", answer: "", sortOrder: 0, active: true };

export default function FaqsManager({ items, trips, onChange }: Props) {
  const [editing, setEditing] = useState<Form | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  function startEdit(f: FaqRow) {
    setEditing({
      id: f.id,
      scope: f.scope,
      tripSlug: f.tripSlug ?? "",
      question: f.question,
      answer: f.answer,
      sortOrder: f.sortOrder,
      active: f.active,
    });
    setError("");
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    setBusy(true);
    setError("");
    try {
      const res = await fetch(editing.id ? `/api/admin/faqs/${editing.id}` : "/api/admin/faqs", {
        method: editing.id ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editing),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) throw new Error(data.error || "Save failed");
      const item = data.item as FaqRow;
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
    if (!confirm("Delete this FAQ?")) return;
    const res = await fetch(`/api/admin/faqs/${id}`, { method: "DELETE" });
    if (res.ok) onChange(items.filter((x) => x.id !== id));
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-brand-green-dark">FAQs</h1>
          <p className="mt-1 text-sm text-slate-600">Questions &amp; answers shown on the home page (scope: home).</p>
        </div>
        <button onClick={() => { setEditing({ ...EMPTY, sortOrder: items.length + 1 }); setError(""); }} className="btn-primary !px-5 !py-2.5 text-xs">
          + New FAQ
        </button>
      </div>

      {editing && (
        <form onSubmit={save} className="card space-y-4 p-6">
          <h2 className="text-lg font-extrabold text-brand-green-dark">{editing.id ? "Edit FAQ" : "New FAQ"}</h2>
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="label">Scope</label>
              <select className="input" value={editing.scope} onChange={(e) => setEditing({ ...editing, scope: e.target.value })}>
                <option value="home">Home page</option>
                <option value="trip">Specific trip</option>
              </select>
            </div>
            {editing.scope === "trip" && (
              <div>
                <label className="label">Trip</label>
                <select className="input" value={editing.tripSlug} onChange={(e) => setEditing({ ...editing, tripSlug: e.target.value })}>
                  <option value="">— choose trip —</option>
                  {trips.map((t) => (
                    <option key={t.id} value={t.slug}>{t.title}</option>
                  ))}
                </select>
              </div>
            )}
            <div>
              <label className="label">Sort order</label>
              <input className="input" type="number" value={editing.sortOrder} onChange={(e) => setEditing({ ...editing, sortOrder: Number(e.target.value) })} />
            </div>
          </div>
          <div>
            <label className="label">Question *</label>
            <input className="input" value={editing.question} onChange={(e) => setEditing({ ...editing, question: e.target.value })} required />
          </div>
          <div>
            <label className="label">Answer *</label>
            <textarea className="input min-h-24" value={editing.answer} onChange={(e) => setEditing({ ...editing, answer: e.target.value })} required />
          </div>
          <label className="flex items-center gap-2 text-sm font-semibold text-slate-700">
            <input type="checkbox" checked={editing.active} onChange={(e) => setEditing({ ...editing, active: e.target.checked })} />
            Visible on the site
          </label>
          {error && <p className="text-sm font-semibold text-red-600">{error}</p>}
          <div className="flex gap-2">
            <button type="submit" disabled={busy} className="btn-primary !px-5 !py-2.5 text-xs disabled:opacity-60">
              {busy ? "Saving..." : "Save FAQ"}
            </button>
            <button type="button" onClick={() => setEditing(null)} className="rounded-full px-5 py-2.5 text-xs font-bold text-slate-600 ring-1 ring-black/10 hover:bg-brand-sand">
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="space-y-3">
        {items.map((f) => (
          <div key={f.id} className="card flex flex-wrap items-start justify-between gap-3 p-5">
            <div>
              <p className="text-xs font-bold uppercase tracking-wide text-brand-orange">
                {f.scope === "trip" ? `Trip: ${f.tripSlug}` : "Home page"} {f.active ? "" : "· hidden"}
              </p>
              <p className="mt-1 text-sm font-extrabold text-brand-green-dark">{f.question}</p>
              <p className="mt-1 text-sm text-slate-600">{f.answer}</p>
            </div>
            <div className="flex gap-2">
              <button onClick={() => startEdit(f)} className="rounded-lg bg-brand-green px-3 py-1.5 text-xs font-bold text-white hover:bg-brand-green-dark">Edit</button>
              <button onClick={() => remove(f.id)} className="rounded-lg bg-red-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-red-700">Delete</button>
            </div>
          </div>
        ))}
        {items.length === 0 && <p className="rounded-2xl bg-white p-8 text-center text-slate-500 ring-1 ring-black/5">No FAQs yet.</p>}
      </div>
    </div>
  );
}
