"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { DestinationRow, EnquiryRow, FaqRow, MediaRow, SettingRow, TripRow } from "@/db/schema";
import SettingsEditor from "@/components/admin/settings-editor";
import DestinationsManager from "@/components/admin/destinations-manager";
import TripsManager from "@/components/admin/trips-manager";
import FaqsManager from "@/components/admin/faqs-manager";
import MediaManager from "@/components/admin/media-manager";
import EnquiriesManager from "@/components/admin/enquiries-manager";

export interface AdminData {
  initialSettings: SettingRow[];
  initialDestinations: DestinationRow[];
  initialTrips: TripRow[];
  initialFaqs: FaqRow[];
  initialMedia: MediaRow[];
  initialEnquiries: EnquiryRow[];
}

const TABS = [
  { id: "overview", label: "Overview" },
  { id: "text", label: "Website Text" },
  { id: "destinations", label: "Destinations" },
  { id: "trips", label: "Safari Trips" },
  { id: "faqs", label: "FAQs" },
  { id: "pictures", label: "Pictures" },
  { id: "enquiries", label: "Enquiries" },
] as const;

export type TabId = (typeof TABS)[number]["id"];

export default function AdminDashboard(props: AdminData) {
  const router = useRouter();
  const [tab, setTab] = useState<TabId>("overview");
  const [settings, setSettings] = useState(props.initialSettings);
  const [destinations, setDestinations] = useState(props.initialDestinations);
  const [trips, setTrips] = useState(props.initialTrips);
  const [faqs, setFaqs] = useState(props.initialFaqs);
  const [media, setMedia] = useState(props.initialMedia);
  const [enquiries, setEnquiries] = useState(props.initialEnquiries);

  async function logout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  const unread = enquiries.filter((e) => !e.isRead).length;

  return (
    <main className="min-h-screen bg-brand-cream">
      <div className="border-b border-black/5 bg-white">
        <div className="container-x flex flex-wrap items-center justify-between gap-3 py-4">
          <div className="flex items-center gap-3">
            <Link href="/">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/images/logo.png" alt="TSM Tours & Travel" className="h-11 w-auto" />
            </Link>
            <div>
              <p className="text-sm font-extrabold text-brand-green-dark">Site Admin</p>
              <p className="text-[11px] lowercase text-brand-orange">book under sleek12</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Link href="/" className="rounded-full px-4 py-2 text-sm font-bold text-brand-green ring-1 ring-black/10 hover:bg-brand-sand">
              View Site
            </Link>
            <button onClick={logout} className="rounded-full bg-red-600 px-4 py-2 text-sm font-bold text-white hover:bg-red-700">
              Log Out
            </button>
          </div>
        </div>
        <div className="container-x flex gap-1 overflow-x-auto pb-2">
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`relative whitespace-nowrap rounded-full px-4 py-2 text-sm font-bold transition ${
                tab === t.id ? "bg-brand-green text-white" : "text-slate-600 hover:bg-brand-sand"
              }`}
            >
              {t.label}
              {t.id === "enquiries" && unread > 0 && (
                <span className="ml-1.5 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-orange px-1 text-[11px] font-extrabold text-white">
                  {unread}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      <div className="container-x py-8">
        {tab === "overview" && (
          <div className="space-y-6">
            <h1 className="text-2xl font-extrabold text-brand-green-dark">Dashboard</h1>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { label: "Safari trips", value: trips.filter((t) => t.active).length, tab: "trips" as TabId },
                { label: "Destinations", value: destinations.filter((d) => d.active).length, tab: "destinations" as TabId },
                { label: "Pictures", value: media.length, tab: "pictures" as TabId },
                { label: "Enquiries", value: enquiries.length, tab: "enquiries" as TabId, badge: unread },
              ].map((c) => (
                <button
                  key={c.label}
                  onClick={() => setTab(c.tab)}
                  className="card p-6 text-left transition hover:-translate-y-0.5"
                >
                  <p className="text-3xl font-extrabold text-brand-orange">{c.value}</p>
                  <p className="mt-1 text-sm font-bold text-slate-600">
                    {c.label}
                    {c.badge ? ` (${c.badge} unread)` : ""}
                  </p>
                </button>
              ))}
            </div>
            <div className="card p-6">
              <h2 className="text-lg font-extrabold text-brand-green-dark">How to use this admin</h2>
              <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-slate-600">
                <li><strong>Website Text</strong> — edit the narration of every section (hero, home page, about, contact, footer) and the contact details shown everywhere.</li>
                <li><strong>Destinations</strong> — add or edit parks &amp; reserves (Maasai Mara, Amboseli, Serengeti...) with their photos and highlight chips.</li>
                <li><strong>Safari Trips</strong> — create new safari trips or edit existing ones: title, days, route, day-by-day itinerary, inclusions, FAQs and photo.</li>
                <li><strong>Pictures</strong> — upload new photos; copy their path and paste it into any trip, destination or text block.</li>
                <li><strong>Enquiries</strong> — messages sent through the contact form on the website.</li>
              </ul>
            </div>
          </div>
        )}

        {tab === "text" && <SettingsEditor items={settings} onSaved={(item) => setSettings((s) => s.map((x) => (x.key === item.key ? item : x)))} />}

        {tab === "destinations" && (
          <DestinationsManager
            items={destinations}
            media={media}
            onChange={(items) => setDestinations(items)}
          />
        )}

        {tab === "trips" && <TripsManager items={trips} media={media} onChange={(items) => setTrips(items)} />}

        {tab === "faqs" && <FaqsManager items={faqs} trips={trips} onChange={(items) => setFaqs(items)} />}

        {tab === "pictures" && <MediaManager items={media} onChange={(items) => setMedia(items)} />}

        {tab === "enquiries" && <EnquiriesManager items={enquiries} onChange={(items) => setEnquiries(items)} />}
      </div>
    </main>
  );
}
