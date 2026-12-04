"use client";

import { useRef, useState } from "react";
import type { MediaRow } from "@/db/schema";

interface Props {
  items: MediaRow[];
  onChange: (items: MediaRow[]) => void;
}

export default function MediaManager({ items, onChange }: Props) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [alt, setAlt] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [copied, setCopied] = useState("");

  async function upload(e: React.FormEvent) {
    e.preventDefault();
    const file = fileRef.current?.files?.[0];
    if (!file) {
      setMessage("Choose an image file first.");
      return;
    }
    setBusy(true);
    setMessage("");
    try {
      const fd = new FormData();
      fd.set("file", file);
      fd.set("alt", alt);
      const res = await fetch("/api/admin/media", { method: "POST", body: fd });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) throw new Error(data.error || "Upload failed");
      onChange([data.item as MediaRow, ...items]);
      setMessage(`Uploaded ✓ ${data.item.path}`);
      setAlt("");
      if (fileRef.current) fileRef.current.value = "";
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setBusy(false);
    }
  }

  async function remove(id: number, path: string) {
    if (!confirm(`Delete ${path}?`)) return;
    const res = await fetch(`/api/admin/media/${id}`, { method: "DELETE" });
    if (res.ok) onChange(items.filter((x) => x.id !== id));
  }

  async function copy(path: string) {
    try {
      await navigator.clipboard.writeText(path);
      setCopied(path);
      setTimeout(() => setCopied(""), 1500);
    } catch {
      setCopied("");
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-brand-green-dark">Pictures</h1>
        <p className="mt-1 text-sm text-slate-600">
          Upload new photos here, then paste the path into any trip, destination or text block. Max 12 MB per image.
        </p>
      </div>

      <form onSubmit={upload} className="card flex flex-wrap items-end gap-3 p-5">
        <div>
          <label className="label">Image file</label>
          <input ref={fileRef} type="file" accept="image/*" required className="text-sm" />
        </div>
        <div className="min-w-56 flex-1">
          <label className="label">Alt text (description)</label>
          <input className="input" value={alt} onChange={(e) => setAlt(e.target.value)} placeholder="e.g. Lion in the Masai Mara" />
        </div>
        <button type="submit" disabled={busy} className="btn-primary !px-5 !py-2.5 text-xs disabled:opacity-60">
          {busy ? "Uploading..." : "Upload Picture"}
        </button>
        {message && <p className="w-full text-xs font-bold text-brand-green">{message}</p>}
      </form>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {items.map((m) => (
          <div key={m.id} className="card overflow-hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={m.path} alt={m.alt} className="h-40 w-full object-cover" loading="lazy" />
            <div className="p-3">
              <p className="truncate font-mono text-[11px] text-slate-600" title={m.path}>{m.path}</p>
              <p className="mt-1 truncate text-xs text-slate-500">{m.alt}</p>
              <div className="mt-2 flex gap-2">
                <button onClick={() => copy(m.path)} className="rounded-lg bg-brand-green px-2.5 py-1.5 text-[11px] font-bold text-white hover:bg-brand-green-dark">
                  {copied === m.path ? "Copied ✓" : "Copy path"}
                </button>
                <button onClick={() => remove(m.id, m.path)} className="rounded-lg bg-red-600 px-2.5 py-1.5 text-[11px] font-bold text-white hover:bg-red-700">
                  Delete
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
