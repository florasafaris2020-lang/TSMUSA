import type { Metadata } from "next";
import Link from "next/link";
import { getAllSettings, getDestinations, getSettingJson } from "@/lib/content";

export const metadata: Metadata = {
  title: "Kenya & Tanzania Safari Destinations | TSM Tours & Travel",
  description:
    "Explore all Kenya and Tanzania safari destinations with TSM Tours & Travel — Masai Mara, Amboseli, Samburu, Lake Nakuru, Tsavo, Ol Pejeta, Serengeti, Ngorongoro, Tarangire and Zanzibar.",
};

export const dynamic = "force-dynamic";

interface Stat { value: string; label: string }
interface Style { title: string; body: string }
interface Season { title: string; sub: string; body: string }

export default async function DestinationsPage() {
  const all = await getAllSettings();
  const body = all.get("destinations_page")?.body ?? "";
  const image = all.get("destinations_page")?.image || "/images/mara-lion.jpg";
  const j = await getSettingJson<{
    eyebrow?: string;
    heading: string;
    stats?: Stat[];
    stylesHeading?: string;
    styles?: Style[];
    bestTimeHeading?: string;
    seasons?: Season[];
  }>("destinations_page", { heading: "Kenya & Tanzania Safari Destinations" });

  const destinations = await getDestinations();

  return (
    <main>
      <section className="relative flex min-h-[46vh] items-center overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={image} alt="Lion in the Masai Mara" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-brand-green-dark/75" />
        <div className="container-x relative py-20">
          <nav className="text-xs font-semibold text-white/70" aria-label="Breadcrumb">
            <Link href="/" className="hover:text-brand-orange">Home</Link>
            <span className="mx-2">/</span>
            <span className="text-brand-orange">Destinations</span>
          </nav>
          {j.eyebrow && <p className="eyebrow mt-4">{j.eyebrow}</p>}
          <h1 className="mt-3 max-w-3xl font-display text-4xl font-extrabold text-white sm:text-5xl">{j.heading}</h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-white/85">{body}</p>
        </div>
      </section>

      {j.stats && j.stats.length > 0 && (
        <section className="border-b border-black/5 bg-white py-10">
          <div className="container-x grid grid-cols-2 gap-4 lg:grid-cols-4">
            {j.stats.map((s, i) => (
              <div key={i} className="text-center">
                <p className="text-3xl font-extrabold text-brand-orange">{s.value}</p>
                <p className="mt-1 text-sm font-semibold text-slate-600">{s.label}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* All destinations */}
      <section className="section-pad">
        <div className="container-x">
          <h2 className="h2">Explore All Parks &amp; Reserves</h2>
          <p className="lead max-w-3xl">
            From the coast to the highlands, every destination below is part of our active operations network —
            places our guides know deeply, their wildlife patterns, seasonal conditions, and the positions that
            deliver the best sightings.
          </p>
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {destinations.map((d) => (
              <Link
                key={d.slug}
                href={`/destinations/${d.slug}`}
                className="card group flex flex-col overflow-hidden transition hover:-translate-y-1 hover:shadow-[0_20px_50px_rgba(29,56,14,0.16)]"
              >
                <div className="relative h-52 overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={d.image || "/images/hero-savanna-sunset.jpg"}
                    alt={d.name}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    loading="lazy"
                  />
                  <span className="absolute left-3 top-3 rounded-full bg-brand-green/90 px-3 py-1 text-xs font-bold text-white">
                    {d.country}
                  </span>
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <p className="text-xs font-bold uppercase tracking-wider text-brand-orange">{d.tagline}</p>
                  <h3 className="mt-1.5 text-lg font-extrabold text-brand-green-dark">{d.name}</h3>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600">{d.description}</p>
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {d.highlights.slice(0, 4).map((h) => (
                      <span key={h} className="rounded-full bg-brand-sand px-2.5 py-1 text-[11px] font-semibold text-brand-green-dark">
                        {h}
                      </span>
                    ))}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Safari styles */}
      {j.styles && j.styles.length > 0 && (
        <section className="section-pad bg-white">
          <div className="container-x">
            <h2 className="h2 max-w-2xl">{j.stylesHeading ?? "Types of Safaris"}</h2>
            <p className="lead max-w-3xl">
              We match the safari type to the traveller — not the other way around. Every type below is available as
              a fully custom itinerary.
            </p>
            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {j.styles.map((s, i) => (
                <article key={i} className="card p-6">
                  <h3 className="text-base font-extrabold text-brand-green-dark">{s.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{s.body}</p>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Best time */}
      {j.seasons && j.seasons.length > 0 && (
        <section className="section-pad">
          <div className="container-x">
            <h2 className="h2 max-w-2xl">{j.bestTimeHeading ?? "Best Time to Visit"}</h2>
            <p className="lead max-w-3xl">
              Kenya and Tanzania offer year-round game viewing. Understanding the seasons helps you match your trip
              to what you want most to see.
            </p>
            <div className="mt-10 grid gap-5 sm:grid-cols-2">
              {j.seasons.map((s, i) => (
                <article key={i} className="card p-7">
                  <p className="text-xs font-bold uppercase tracking-wider text-brand-orange">{s.sub}</p>
                  <h3 className="mt-1 text-xl font-extrabold text-brand-green-dark">{s.title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-slate-600">{s.body}</p>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* CTA */}
      <section className="section-pad bg-white">
        <div className="container-x">
          <div className="card relative overflow-hidden bg-brand-green-dark p-10 text-center sm:p-14">
            <h2 className="font-display text-3xl font-extrabold text-white sm:text-4xl">
              Plan Your Safari with TSM Tours &amp; Travel
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-white/80">
              We are a team of local guides and safari specialists who have walked these parks and know the camps
              and seasonal patterns that determine whether a safari is good or unforgettable. Every trip we build is
              tailor-made.
            </p>
            <Link href="/contact" className="btn-primary mt-8">Get a Free Quote</Link>
          </div>
        </div>
      </section>
    </main>
  );
}
