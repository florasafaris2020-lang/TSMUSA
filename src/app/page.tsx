import Link from "next/link";
import type { Metadata } from "next";
import {
  getAllSettings,
  getDestinations,
  getFaqs,
  getSettingJson,
  getTrips,
  toDestinationDTO,
  toTripDTO,
} from "@/lib/content";
import TripGrid, { TripCard } from "@/components/trip-grid";
import FaqAccordion from "@/components/faq-accordion";
import EnquiryForm from "@/components/enquiry-form";

export const metadata: Metadata = {
  title: "Kenya Safari Trips & Tanzania Safaris | TSM Tours & Travel",
};

export const dynamic = "force-dynamic";

interface Cta { label: string; href: string; style?: string }
interface WhyCard { title: string; body: string; extra?: string }
interface Stat { value: string; label: string }
interface Step { title: string; body: string }
interface LogisticsCard { title: string; body: string; cta?: Cta }

export default async function HomePage() {
  const all = await getAllSettings();
  const g = (key: string, fallback = "") => all.get(key)?.body ?? fallback;

  const heroTitle = g("hero_title", "Kenya & Tanzania Safari Trips, Built Around You");
  const heroSubtitle = g(
    "hero_subtitle",
    "Private, tailor-made safaris across Kenya and Tanzania — designed around your dates, your budget and the wildlife you want to see.",
  );
  const heroImage = all.get("hero_image")?.image || all.get("hero_image")?.body || "/images/hero-savanna-sunset.jpg";
  const heroCtas = await getSettingJson<Cta[]>("hero_ctas", [
    { label: "View Safari Trips", href: "/safaris", style: "primary" },
    { label: "Talk to Us", href: "/contact", style: "outline" },
  ]);

  const destSection = await getSettingJson<{
    heading: string;
    ctaLabel: string;
    ctaHref: string;
  }>("destinations_section", {
    heading: "Explore Kenya & Tanzania Safari Destinations",
    ctaLabel: "View All Destinations",
    ctaHref: "/destinations",
  });
  const tripsSection = await getSettingJson<{ heading: string; ctaLabel: string; ctaHref: string }>(
    "trips_section",
    { heading: "Kenya & Tanzania Safari Trips", ctaLabel: "View All Safari Trips", ctaHref: "/safaris" },
  );
  const why = await getSettingJson<{ heading: string; cards: WhyCard[]; stats: Stat[] }>("why_section", {
    heading: "What Separates a Good Kenya Safari from an Exceptional One",
    cards: [],
    stats: [],
  });
  const steps = await getSettingJson<{ heading: string; steps: Step[] }>("steps_section", {
    heading: "How Your Safari Gets Built: 4 Steps",
    steps: [],
  });
  const logistics = await getSettingJson<{
    eyebrow?: string;
    heading: string;
    points: string[];
    cards: LogisticsCard[];
  }>("logistics_section", { heading: "The Planning Details Behind Every Itinerary", points: [], cards: [] });
  const tailor = await getSettingJson<{
    eyebrow: string;
    heading: string;
    ctaLabel: string;
    ctaHref: string;
  }>("tailor_cta", {
    eyebrow: "Tailor Made Trip",
    heading: "Want to Know More? Talk to Us",
    ctaLabel: "Send an Enquiry",
    ctaHref: "/contact",
  });
  const tailorImage = all.get("tailor_cta")?.image || "/images/game-drive-tourists.jpg";

  const allDestinations = await getDestinations();
  const destinations = allDestinations.filter((d) => d.featured).slice(0, 6);
  const trips = await getTrips();
  const featuredTrips = trips.filter((t) => t.featured).slice(0, 6);
  const homeFaqs = (await getFaqs("home")).map((f) => ({ q: f.question, a: f.answer }));

  return (
    <main>
      {/* ------------------------------- Hero ------------------------------- */}
      <section className="relative flex min-h-[82vh] items-center overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={heroImage}
          alt="African savanna at golden hour"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-brand-green-dark/85 via-brand-green-dark/55 to-brand-green-dark/20" />
        <div className="container-x relative py-24">
          <div className="max-w-2xl">
            <p className="eyebrow !text-brand-orange">Kenya &amp; Tanzania Safari Specialists</p>
            <h1 className="mt-4 font-display text-4xl font-extrabold leading-[1.05] text-white sm:text-5xl lg:text-6xl">
              {heroTitle}
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-white/85 sm:text-lg">{heroSubtitle}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              {heroCtas.map((cta) =>
                cta.style === "outline" ? (
                  <Link key={cta.href + cta.label} href={cta.href} className="btn-outline">
                    {cta.label}
                  </Link>
                ) : (
                  <Link key={cta.href + cta.label} href={cta.href} className="btn-primary">
                    {cta.label}
                  </Link>
                ),
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ---------------------------- Destinations ---------------------------- */}
      <section className="section-pad">
        <div className="container-x">
          <div className="max-w-3xl">
            <h2 className="h2">{destSection.heading}</h2>
            <p className="lead">{g("destinations_section")}</p>
            <Link href={destSection.ctaHref} className="mt-4 inline-flex items-center gap-1.5 font-bold text-brand-orange hover:underline">
              {destSection.ctaLabel}
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="h-4 w-4">
                <path d="M5 12h14m-6-6 6 6-6 6" />
              </svg>
            </Link>
          </div>
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {destinations.map((d) => (
              <Link
                key={d.slug}
                href={`/destinations/${d.slug}`}
                className="card group relative h-64 overflow-hidden"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={d.image || "/images/hero-savanna-sunset.jpg"}
                  alt={d.name}
                  className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-brand-green-dark/90 via-brand-green-dark/25 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-5">
                  <p className="text-xs font-bold uppercase tracking-wider text-brand-orange">{d.tagline}</p>
                  <h3 className="mt-1 text-xl font-extrabold text-white">{d.name}</h3>
                  <p className="mt-1 text-xs font-semibold text-white/70">{d.country}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------------------- Safari trips ---------------------------- */}
      <section className="section-pad bg-white">
        <div className="container-x">
          <div className="max-w-3xl">
            <h2 className="h2">{tripsSection.heading}</h2>
            <p className="lead">{g("trips_section")}</p>
            <Link href={tripsSection.ctaHref} className="mt-4 inline-flex items-center gap-1.5 font-bold text-brand-orange hover:underline">
              {tripsSection.ctaLabel}
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="h-4 w-4">
                <path d="M5 12h14m-6-6 6 6-6 6" />
              </svg>
            </Link>
          </div>
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featuredTrips.map((t) => (
              <TripCard key={t.slug} trip={toTripDTO(t)} />
            ))}
          </div>
        </div>
      </section>

      {/* ------------------------------- Why us ------------------------------- */}
      <section className="section-pad">
        <div className="container-x">
          <div className="max-w-3xl">
            <h2 className="h2">{why.heading}</h2>
            <p className="lead">{g("why_section")}</p>
          </div>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {why.cards.map((c, i) => (
              <article key={i} className="card p-6">
                <h3 className="text-lg font-extrabold text-brand-green-dark">{c.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{c.body}</p>
                {c.extra && <p className="mt-3 text-sm font-semibold text-brand-orange">{c.extra}</p>}
              </article>
            ))}
          </div>
          {why.stats.length > 0 && (
            <ul className="mt-10 grid grid-cols-2 gap-4 lg:grid-cols-3" aria-label="Trust signals">
              {why.stats.map((s, i) => (
                <li key={i} className="card flex items-baseline justify-center gap-2 px-6 py-5 text-center">
                  <strong className="text-2xl font-extrabold text-brand-orange">{s.value}</strong>
                  <span className="text-sm font-semibold text-slate-600">{s.label}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      {/* -------------------------------- Steps ------------------------------- */}
      <section className="section-pad bg-brand-sand">
        <div className="container-x">
          <div className="max-w-3xl">
            <h2 className="h2">{steps.heading}</h2>
            <p className="lead">{g("steps_section")}</p>
          </div>
          <ol className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {steps.steps.map((s, i) => (
              <li key={i} className="card relative p-6">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-orange text-lg font-extrabold text-white">
                  {i + 1}
                </span>
                <h3 className="mt-4 text-base font-extrabold text-brand-green-dark">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{s.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ------------------------------ Logistics ----------------------------- */}
      <section className="section-pad">
        <div className="container-x grid gap-10 lg:grid-cols-[1.1fr_1fr]">
          <div>
            {logistics.eyebrow && <p className="eyebrow">{logistics.eyebrow}</p>}
            <h2 className="h2">{logistics.heading}</h2>
            <p className="lead prose-blocks">{g("logistics_section")}</p>
            {logistics.points.length > 0 && (
              <ul className="mt-6 space-y-2.5">
                {logistics.points.map((p, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-sm text-slate-700">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" className="mt-0.5 h-4 w-4 shrink-0 text-brand-orange">
                      <path d="m5 13 4 4L19 7" />
                    </svg>
                    {p}
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div className="space-y-5">
            {logistics.cards.map((c, i) => (
              <article key={i} className="card p-6">
                <h3 className="text-base font-extrabold text-brand-green-dark">{c.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{c.body}</p>
                {c.cta && (
                  <Link href={c.cta.href} className="mt-3 inline-flex items-center gap-1.5 text-sm font-bold text-brand-orange hover:underline">
                    {c.cta.label} →
                  </Link>
                )}
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* -------------------------------- FAQ -------------------------------- */}
      <div className="bg-white">
        <FaqAccordion items={homeFaqs} heading="Kenya & Tanzania Safari Trips — Key Questions" />
      </div>

      {/* ------------------------------ Tailor CTA ----------------------------- */}
      <section className="section-pad">
        <div className="container-x">
          <div className="card grid overflow-hidden lg:grid-cols-2">
            <div className="relative min-h-64">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={tailorImage} alt="Guided safari game drive" className="absolute inset-0 h-full w-full object-cover" loading="lazy" />
            </div>
            <div className="p-8 sm:p-10">
              <p className="eyebrow">{tailor.eyebrow}</p>
              <h2 className="h2 !text-3xl">{tailor.heading}</h2>
              <p className="lead !text-base">{g("tailor_cta")}</p>
              <div className="mt-6">
                <EnquiryForm
                  compact
                  destinationOptions={allDestinations.map((d) => d.name)}
                />
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
