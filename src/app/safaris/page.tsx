import type { Metadata } from "next";
import Link from "next/link";
import { getAllSettings, getSettingJson, getTrips, toTripDTO } from "@/lib/content";
import TripGrid from "@/components/trip-grid";

export const metadata: Metadata = {
  title: "African Safari Trips — Kenya & Tanzania | TSM Tours & Travel",
  description:
    "Browse all TSM Tours & Travel safari trips across Kenya and Tanzania: budget, mid-range, luxury and all-inclusive itineraries from 1 to 15 days. Custom quotes within 24 hours.",
};

export const dynamic = "force-dynamic";

interface Experience { title: string; body: string }
interface TripType { title: string; body: string }
interface CostRow { type: string; rate: string; bestFor: string }
interface WhyCard { title: string; body: string }
interface Season { title: string; sub: string; points: string[] }

export default async function SafarisPage() {
  const all = await getAllSettings();
  const body = all.get("safaris_page")?.body ?? "";
  const image = all.get("safaris_page")?.image || "/images/land-cruiser-sunset.jpg";
  const j = await getSettingJson<{
    eyebrow?: string;
    heading: string;
    ctaLabel?: string;
    ctaHref?: string;
    experiences?: Experience[];
    tripTypes?: TripType[];
    costHeading?: string;
    costBody?: string;
    costTable?: CostRow[];
    whyHeading?: string;
    whyCards?: WhyCard[];
    bestTimeHeading?: string;
    seasons?: Season[];
    finalHeading?: string;
    finalBody?: string;
  }>("safaris_page", { heading: "African Safari Trips" });

  const trips = await getTrips();
  const dtos = trips.map(toTripDTO);

  return (
    <main>
      {/* Hero */}
      <section className="relative flex min-h-[46vh] items-center overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={image} alt="Safari vehicle on the savanna" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-brand-green-dark/75" />
        <div className="container-x relative py-20">
          <nav className="text-xs font-semibold text-white/70" aria-label="Breadcrumb">
            <Link href="/" className="hover:text-brand-orange">Home</Link>
            <span className="mx-2">/</span>
            <span className="text-brand-orange">Safari Trips</span>
          </nav>
          {j.eyebrow && <p className="eyebrow mt-4">{j.eyebrow}</p>}
          <h1 className="mt-3 max-w-3xl font-display text-4xl font-extrabold text-white sm:text-5xl">{j.heading}</h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-white/85">{body}</p>
          {j.ctaLabel && j.ctaHref && (
            <Link href={j.ctaHref} className="btn-primary mt-6">{j.ctaLabel}</Link>
          )}
        </div>
      </section>

      {/* Ways to experience */}
      {j.experiences && j.experiences.length > 0 && (
        <section className="section-pad">
          <div className="container-x">
            <h2 className="h2 max-w-2xl">Ways to Experience an African Safari</h2>
            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {j.experiences.map((e, i) => (
                <article key={i} className="card p-6">
                  <h3 className="text-base font-extrabold text-brand-green-dark">{e.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{e.body}</p>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* All trips with filters */}
      <section className="section-pad bg-white">
        <div className="container-x">
          <h2 className="h2">All Safari Trips</h2>
          <p className="lead max-w-3xl">
            Every itinerary below is a starting point — dates, parks, accommodation level, and pace are adjusted
            around your trip. Use the filters to narrow by destination and length.
          </p>
          <div className="mt-8">
            <TripGrid trips={dtos} showFilters />
          </div>
        </div>
      </section>

      {/* Trip types */}
      {j.tripTypes && j.tripTypes.length > 0 && (
        <section className="section-pad">
          <div className="container-x">
            <h2 className="h2 max-w-2xl">Safari Trip Types — All Price Points</h2>
            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {j.tripTypes.map((t, i) => (
                <article key={i} className="card border-t-4 border-brand-orange p-6">
                  <h3 className="text-base font-extrabold text-brand-green-dark">{t.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{t.body}</p>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Cost */}
      {j.costTable && j.costTable.length > 0 && (
        <section className="section-pad bg-brand-sand">
          <div className="container-x grid gap-10 lg:grid-cols-2">
            <div>
              <h2 className="h2">{j.costHeading ?? "African Safari Trip Cost: What to Expect"}</h2>
              <p className="lead !text-base">{j.costBody}</p>
            </div>
            <div className="card overflow-hidden">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="bg-brand-green text-white">
                    <th className="px-3 py-3 font-bold sm:px-5 sm:py-3.5">Safari Type</th>
                    <th className="px-3 py-3 font-bold sm:px-5 sm:py-3.5">Daily Rate / Person</th>
                    <th className="px-3 py-3 font-bold sm:px-5 sm:py-3.5">Best For</th>
                  </tr>
                </thead>
                <tbody>
                  {j.costTable.map((r, i) => (
                    <tr key={i} className="border-t border-black/5">
                      <td className="px-3 py-3 font-bold text-brand-green-dark sm:px-5 sm:py-3.5">{r.type}</td>
                      <td className="px-3 py-3 text-slate-700 sm:px-5 sm:py-3.5">{r.rate}</td>
                      <td className="px-3 py-3 text-slate-600 sm:px-5 sm:py-3.5">{r.bestFor}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}

      {/* Why us */}
      {j.whyCards && j.whyCards.length > 0 && (
        <section className="section-pad">
          <div className="container-x">
            <h2 className="h2 max-w-2xl">{j.whyHeading ?? "Why Choose TSM Tours & Travel"}</h2>
            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {j.whyCards.map((c, i) => (
                <article key={i} className="card p-6">
                  <span className="text-2xl font-extrabold text-brand-orange">{i + 1}</span>
                  <h3 className="mt-2 text-base font-extrabold text-brand-green-dark">{c.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{c.body}</p>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Best time */}
      {j.seasons && j.seasons.length > 0 && (
        <section className="section-pad bg-white">
          <div className="container-x">
            <h2 className="h2 max-w-2xl">{j.bestTimeHeading ?? "Best Time to Go on an African Safari"}</h2>
            <div className="mt-10 grid gap-6 lg:grid-cols-2">
              {j.seasons.map((s, i) => (
                <article key={i} className="card p-7">
                  <p className="text-xs font-bold uppercase tracking-wider text-brand-orange">{s.sub}</p>
                  <h3 className="mt-1 text-xl font-extrabold text-brand-green-dark">{s.title}</h3>
                  <ul className="mt-4 space-y-2">
                    {s.points.map((p, k) => (
                      <li key={k} className="flex items-start gap-2.5 text-sm text-slate-700">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" className="mt-0.5 h-4 w-4 shrink-0 text-brand-orange">
                          <path d="m5 13 4 4L19 7" />
                        </svg>
                        {p}
                      </li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Final CTA */}
      <section className="section-pad">
        <div className="container-x">
          <div className="card relative overflow-hidden bg-brand-green-dark p-10 text-center sm:p-14">
            <h2 className="font-display text-3xl font-extrabold text-white sm:text-4xl">
              {j.finalHeading ?? "Start Planning Your African Safari Trip Today"}
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-white/80">{j.finalBody}</p>
            <Link href="/contact" className="btn-primary mt-8">Get a Free Quote</Link>
          </div>
        </div>
      </section>
    </main>
  );
}
