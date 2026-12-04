"use client";

import { useState } from "react";
import type { SettingRow } from "@/db/schema";

interface Props {
  items: SettingRow[];
  onSaved: (item: SettingRow) => void;
}

export default function SettingsEditor({ items, onSaved }: Props) {
  const [drafts, setDrafts] = useState<Record<string, { body: string; image: string; json: string }>>({});
  const [saving, setSaving] = useState<string | null>(null);
  const [message, setMessage] = useState<Record<string, string>>({});

  function draft(key: string, item: SettingRow) {
    return (
      drafts[key] ?? {
        body: item.body,
        image: item.image ?? "",
        json: item.json ? JSON.stringify(item.json, null, 2) : "",
      }
    );
  }

  function setDraft(key: string, item: SettingRow, patch: Partial<{ body: string; image: string; json: string }>) {
    setDrafts((d) => ({ ...d, [key]: { ...draft(key, item), ...patch } }));
  }

  async function save(item: SettingRow) {
    const d = draft(item.key, item);
    setSaving(item.key);
    setMessage((m) => ({ ...m, [item.key]: "" }));
    try {
      let jsonPayload: unknown = null;
      if (d.json.trim()) {
        try {
          jsonPayload = JSON.parse(d.json);
        } catch {
          setMessage((m) => ({ ...m, [item.key]: "JSON is invalid — fix it or clear the field." }));
          setSaving(null);
          return;
        }
      }
      const res = await fetch(`/api/admin/settings/${encodeURIComponent(item.key)}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ body: d.body, image: d.image, json: jsonPayload }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) throw new Error(data.error || "Save failed");
      onSaved(data.item as SettingRow);
      setMessage((m) => ({ ...m, [item.key]: "Saved ✓" }));
    } catch (err) {
      setMessage((m) => ({ ...m, [item.key]: err instanceof Error ? err.message : "Save failed" }));
    } finally {
      setSaving(null);
    }
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-extrabold text-brand-green-dark">Website Text (Narration)</h1>
        <p className="mt-1 text-sm text-slate-600">
          Edit any wording on the site. The <em>JSON</em> field holds structured content (cards, buttons, stats) —
          edit carefully, or clear it to fall back to the default.
        </p>
      </div>
      {items.map((item) => {
        const d = draft(item.key, item);
        return (
          <div key={item.key} className="card p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-extrabold uppercase tracking-wide text-brand-green-dark">{item.label}</h2>
                <p className="text-xs text-slate-400">key: {item.key}</p>
              </div>
              <div className="flex items-center gap-3">
                {message[item.key] && (
                  <span className={`text-xs font-bold ${message[item.key].includes("✓") ? "text-brand-green" : "text-red-600"}`}>
                    {message[item.key]}
                  </span>
                )}
                <button
                  onClick={() => save(item)}
                  disabled={saving === item.key}
                  className="btn-primary !px-4 !py-2 text-xs disabled:opacity-60"
                >
                  {saving === item.key ? "Saving..." : "Save"}
                </button>
              </div>
            </div>
            <div className="mt-4 grid gap-4 lg:grid-cols-2">
              <div>
                <label className="label">Text</label>
                <textarea
                  className="input min-h-32 font-mono text-xs"
                  value={d.body}
                  onChange={(e) => setDraft(item.key, item, { body: e.target.value })}
                />
              </div>
              <div className="space-y-4">
                <div>
                  <label className="label">Image path (e.g. /images/mara-lion.jpg or /uploads/...)</label>
                  <input
                    className="input"
                    value={d.image}
                    onChange={(e) => setDraft(item.key, item, { image: e.target.value })}
                    placeholder="/images/..."
                  />
                </div>
                <div>
                  <label className="label">Structured content (JSON, optional)</label>
                  <textarea
                    className="input min-h-24 font-mono text-xs"
                    value={d.json}
                    onChange={(e) => setDraft(item.key, item, { json: e.target.value })}
                    placeholder='[{"label":"Button","href":"/contact"}]'
                  />
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
