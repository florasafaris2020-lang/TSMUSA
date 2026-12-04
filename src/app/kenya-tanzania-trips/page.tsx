import type { Metadata } from "next";
import Link from "next/link";
import { getAllSettings, getSettingJson, getTrips, toTripDTO } from "@/lib/content";
import TripGrid from "@/components/trip-grid";

export const metadata: Metadata = {
  title: "Kenya & Tanzania Safari Trips — Combined Cross-Border | TSM Tours & Travel",
  description:
    "Combined Kenya & Tanzania safari trips across the Masai Mara, Serengeti and Ngorongoro Crater, with Zanzibar beach extensions. One ecosystem, two countries, one operator.",
};

export const dynamic = "force-dynamic";

interface WhyCard { title: string; body: string }
interface CrossingRow { detail: string; info: string }
interface Season { title: string; body: string }

export default async function KenyaTanzaniaPage() {
  const all = await getAllSettings();
  const body = all.get("kenya_tanzania_page")?.body ?? "";
  const image = all.get("kenya_tanzania_page")?.image || "/images/migration-river-crossing.jpg";
  const j = await getSettingJson<{
    eyebrow?: string;
    heading: string;
    ctaLabel?: string;
    whyHeading?: string;
    whyCards?: WhyCard[];
    crossingTable?: { heading: string; rows: CrossingRow[] };
    seasonsHeading?: string;
    seasons?: Season[];
    finalHeading?: string;
    finalBody?: string;
  }>("kenya_tanzania_page", { heading: "Kenya & Tanzania Safari Trips" });

  const trips = await getTrips();
  const combined = trips.filter((t) => t.region === "combined");

  return (
    <main>
      <section className="relative flex min-h-[46vh] items-center overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={image} alt="Wildebeest crossing a river during the Great Migration" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-brand-green-dark/75" />
        <div className="container-x relative py-20">
          <nav className="text-xs font-semibold text-white/70" aria-label="Breadcrumb">
            <Link href="/" className="hover:text-brand-orange">Home</Link>
            <span className="mx-2">/</span>
            <span className="text-brand-orange">Kenya &amp; Tanzania Safari Trips</span>
          </nav>
          {j.eyebrow && <p className="eyebrow mt-4">{j.eyebrow}</p>}
          <h1 className="mt-3 max-w-3xl font-display text-4xl font-extrabold text-white sm:text-5xl">{j.heading}</h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-white/85">{body}</p>
        </div>
      </section>

      {/* Why combine */}
      {j.whyCards && j.whyCards.length > 0 && (
        <section className="section-pad">
          <div className="container-x">
            <h2 className="h2 max-w-2xl">{j.whyHeading ?? "Why Combine Kenya & Tanzania?"}</h2>
            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {j.whyCards.map((c, i) => (
                <article key={i} className="card border-t-4 border-brand-orange p-6">
                  <h3 className="text-base font-extrabold text-brand-green-dark">{c.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{c.body}</p>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Combined trips */}
      <section className="section-pad bg-white">
        <div className="container-x">
          <h2 className="h2">Combined Kenya &amp; Tanzania Safari Trips</h2>
          <p className="lead max-w-3xl">
            Every itinerary below is a genuine cross-border trip, combining both countries in one route — from a
            short 7-day introduction to a full 14-day circuit with a Zanzibar finish.
          </p>
          <div className="mt-8">
            <TripGrid trips={combined.map(toTripDTO)} showFilters={false} />
          </div>
        </div>
      </section>

      {/* Crossing table */}
      {j.crossingTable && (
        <section className="section-pad">
          <div className="container-x grid gap-10 lg:grid-cols-2">
            <div>
              <h2 className="h2 !text-3xl">{j.crossingTable.heading}</h2>
              <p className="lead !text-base">
                Most combined itineraries cross overland at the Namanga or Isebania border posts, or fly directly
                between Nairobi/the Mara and Kilimanjaro/Arusha to skip the road transfer entirely.
              </p>
            </div>
            <div className="card overflow-hidden">
              <table className="w-full text-left text-sm">
                <tbody>
                  {j.crossingTable.rows.map((r, i) => (
                    <tr key={i} className="border-t border-black/5 first:border-0">
                      <td className="px-3 py-3 font-bold text-brand-green-dark sm:px-5 sm:py-3.5">{r.detail}</td>
                      <td className="px-3 py-3 text-slate-600 sm:px-5 sm:py-3.5">{r.info}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}

      {/* Seasons */}
      {j.seasons && j.seasons.length > 0 && (
        <section className="section-pad bg-brand-sand">
          <div className="container-x">
            <h2 className="h2 max-w-2xl">{j.seasonsHeading ?? "Kenya & Tanzania Safari Guide — by Season"}</h2>
            <div className="mt-10 grid gap-5 sm:grid-cols-2">
              {j.seasons.map((s, i) => (
                <article key={i} className="card p-7">
                  <h3 className="text-lg font-extrabold text-brand-green-dark">{s.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{s.body}</p>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* CTA */}
      <section className="section-pad">
        <div className="container-x">
          <div className="card relative overflow-hidden bg-brand-green-dark p-10 text-center sm:p-14">
            <h2 className="font-display text-3xl font-extrabold text-white sm:text-4xl">
              {j.finalHeading ?? "Plan Your Kenya & Tanzania Safari"}
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-white/80">
              {j.finalBody ?? "Tell us your dates, budget, and whether you want one country or both. We'll build a fully itemised itinerary with no hidden costs."}
            </p>
            <Link href="/contact" className="btn-primary mt-8">Get a Free Quote</Link>
          </div>
        </div>
      </section>
    </main>
  );
}
