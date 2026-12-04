"use client";

import { useState } from "react";
import Link from "next/link";
import type { EnquiryRow } from "@/db/schema";

interface Props {
  items: EnquiryRow[];
  onChange: (items: EnquiryRow[]) => void;
}

export default function EnquiriesManager({ items, onChange }: Props) {
  const [filter, setFilter] = useState<"all" | "unread">("all");

  async function toggleRead(e: EnquiryRow) {
    const res = await fetch(`/api/admin/enquiries/${e.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isRead: !e.isRead }),
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok && data.ok) onChange(items.map((x) => (x.id === e.id ? (data.item as EnquiryRow) : x)));
  }

  async function remove(id: number) {
    if (!confirm("Delete this enquiry?")) return;
    const res = await fetch(`/api/admin/enquiries/${id}`, { method: "DELETE" });
    if (res.ok) onChange(items.filter((x) => x.id !== id));
  }

  const shown = filter === "unread" ? items.filter((i) => !i.isRead) : items;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-brand-green-dark">Enquiries</h1>
          <p className="mt-1 text-sm text-slate-600">Messages sent through the contact / quote forms on the website.</p>
        </div>
        <div className="flex gap-2">
          {(["all", "unread"] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`rounded-full px-4 py-2 text-xs font-bold ${
                filter === f ? "bg-brand-green text-white" : "bg-white text-slate-600 ring-1 ring-black/10 hover:bg-brand-sand"
              }`}
            >
              {f === "all" ? "All" : `Unread (${items.filter((i) => !i.isRead).length})`}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        {shown.map((e) => (
          <div key={e.id} className={`card p-5 ${e.isRead ? "" : "border-l-4 border-brand-orange"}`}>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-sm font-extrabold text-brand-green-dark">
                  {e.name}
                  {!e.isRead && <span className="ml-2 rounded-full bg-brand-orange px-2 py-0.5 text-[10px] font-bold text-white">NEW</span>}
                </p>
                <p className="mt-0.5 text-xs text-slate-500">
                  {new Date(e.createdAt).toLocaleString()} · {e.email} · {e.phone || "no phone"}
                  {e.travelDates && <> · dates: {e.travelDates}</>}
                  {e.travellers ? <> · travellers: {e.travellers}</> : null}
                  {e.interest && <> · interest: {e.interest}</>}
                  {e.tripSlug && (
                    <> · trip: <Link className="font-semibold text-brand-green hover:underline" href={`/safaris/${e.tripSlug}`}>{e.tripSlug}</Link></>
                  )}
                </p>
                <p className="mt-2 whitespace-pre-wrap text-sm text-slate-700">{e.message}</p>
                <p className="mt-2 text-xs">
                  Reply to:{" "}
                  <a className="font-semibold text-brand-green hover:text-brand-orange" href={`mailto:${e.email}`}>{e.email}</a>
                </p>
              </div>
              <div className="flex gap-2">
                <button onClick={() => toggleRead(e)} className="rounded-lg bg-brand-sand px-3 py-1.5 text-xs font-bold text-brand-green-dark hover:bg-brand-cream">
                  {e.isRead ? "Mark unread" : "Mark read"}
                </button>
                <button onClick={() => remove(e.id)} className="rounded-lg bg-red-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-red-700">Delete</button>
              </div>
            </div>
          </div>
        ))}
        {shown.length === 0 && (
          <p className="rounded-2xl bg-white p-8 text-center text-slate-500 ring-1 ring-black/5">No enquiries yet.</p>
        )}
      </div>
    </div>
  );
}
