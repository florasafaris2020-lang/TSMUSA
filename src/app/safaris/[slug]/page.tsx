import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getDestinations, getFaqs, getTripBySlug, getTrips, toTripDTO } from "@/lib/content";
import { TripCard } from "@/components/trip-grid";
import FaqAccordion from "@/components/faq-accordion";
import EnquiryForm from "@/components/enquiry-form";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const trip = await getTripBySlug(slug);
  if (!trip) return { title: "Safari Trip Not Found" };
  return {
    title: `${trip.title} | TSM Tours & Travel`,
    description: trip.summary,
  };
}

export default async function TripDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const trip = await getTripBySlug(slug);
  if (!trip || !trip.active) notFound();

  const destinationOptions = (await getDestinations()).map((d) => d.name);
  const allTrips = await getTrips();
  const related = allTrips
    .filter((t) => t.active && t.slug !== trip.slug && (t.region === trip.region || t.country === trip.country))
    .slice(0, 3);

  const faqs = [
    ...trip.faqs,
    ...(await getFaqs("trip", trip.slug)).map((f) => ({ q: f.question, a: f.answer })),
  ];

  const paragraphs = trip.description.split(/\n\n+/).filter(Boolean);

  return (
    <main>
      {/* Hero */}
      <section className="relative flex min-h-[52vh] items-end overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={trip.image || "/images/hero-savanna-sunset.jpg"}
          alt={trip.title}
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-brand-green-dark/90 via-brand-green-dark/40 to-brand-green-dark/20" />
        <div className="container-x relative py-16">
          <nav className="text-xs font-semibold text-white/70" aria-label="Breadcrumb">
            <Link href="/" className="hover:text-brand-orange">Home</Link>
            <span className="mx-2">/</span>
            <Link href="/safaris" className="hover:text-brand-orange">Safari Trips</Link>
            <span className="mx-2">/</span>
            <span className="text-brand-orange">{trip.title}</span>
          </nav>
          <div className="mt-4 flex flex-wrap gap-2">
            <span className="rounded-full bg-brand-orange px-3.5 py-1.5 text-xs font-bold text-white">{trip.country}</span>
            <span className="rounded-full bg-white/15 px-3.5 py-1.5 text-xs font-bold text-white backdrop-blur">
              {trip.days} Day{trip.days === 1 ? "" : "s"}
              {trip.nights > 0 ? ` · ${trip.nights} Night${trip.nights === 1 ? "" : "s"}` : ""}
            </span>
            {trip.featured && (
              <span className="rounded-full bg-white/15 px-3.5 py-1.5 text-xs font-bold text-white backdrop-blur">Popular</span>
            )}
          </div>
          <h1 className="mt-4 max-w-3xl font-display text-4xl font-extrabold leading-tight text-white sm:text-5xl">
            {trip.title}
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-white/85 sm:text-lg">{trip.summary}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <a href="#enquiry" className="btn-primary">Get a Free Quote</a>
            <Link href="/safaris" className="btn-outline">All Safari Trips</Link>
          </div>
        </div>
      </section>

      {/* Overview */}
      <section className="section-pad">
        <div className="container-x grid gap-10 lg:grid-cols-[1.4fr_1fr]">
          <div>
            <h2 className="h2 !text-3xl">Trip Overview</h2>
            <div className="prose-blocks mt-4 text-base leading-relaxed text-slate-700">
              {paragraphs.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
          </div>
          <aside className="card h-fit p-6 lg:sticky lg:top-40">
            <h3 className="text-base font-extrabold text-brand-green-dark">Trip Highlights</h3>
            <ul className="mt-4 space-y-2.5">
              {trip.highlights.map((h, i) => (
                <li key={i} className="flex items-start gap-2.5 text-sm text-slate-700">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" className="mt-0.5 h-4 w-4 shrink-0 text-brand-orange">
                    <path d="m5 13 4 4L19 7" />
                  </svg>
                  {h}
                </li>
              ))}
            </ul>
            <a href="#enquiry" className="btn-primary mt-6 w-full">Get a Free Quote</a>
            <p className="mt-3 text-center text-xs text-slate-500">
              Custom quotes within 24 hours · No obligation
            </p>
          </aside>
        </div>
      </section>

      {/* Itinerary */}
      {trip.itinerary.length > 0 && (
        <section className="section-pad bg-white">
          <div className="container-x">
            <h2 className="h2">Day-by-Day Itinerary</h2>
            <ol className="mt-10 space-y-6">
              {trip.itinerary.map((d) => (
                <li key={d.day} className="card grid overflow-hidden md:grid-cols-[1fr_280px]">
                  <div className="p-6 sm:p-7">
                    <p className="text-xs font-bold uppercase tracking-wider text-brand-orange">Day {d.day}</p>
                    <h3 className="mt-1 text-lg font-extrabold text-brand-green-dark">{d.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">{d.description}</p>
                  </div>
                  {d.image && (
                    <div className="relative min-h-44">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={d.image} alt={d.title} className="absolute inset-0 h-full w-full object-cover" loading="lazy" />
                    </div>
                  )}
                </li>
              ))}
            </ol>
          </div>
        </section>
      )}

      {/* Pricing note */}
      <section className="section-pad">
        <div className="container-x">
          <div className="card border-l-4 border-brand-orange p-7">
            <h2 className="text-xl font-extrabold text-brand-green-dark">Trip Cost &amp; Pricing</h2>
            <p className="mt-3 max-w-3xl text-sm leading-relaxed text-slate-600 sm:text-base">{trip.priceNote}</p>
            <a href="#enquiry" className="btn-green mt-5 !px-5 !py-2.5 text-xs">
              Get a Live Quote for Your Dates
            </a>
          </div>
        </div>
      </section>

      {/* Included / excluded */}
      <section className="section-pad bg-brand-sand">
        <div className="container-x grid gap-6 lg:grid-cols-2">
          <div className="card p-7">
            <h2 className="text-xl font-extrabold text-brand-green-dark">What&apos;s Included</h2>
            <ul className="mt-4 space-y-2.5">
              {trip.included.map((h, i) => (
                <li key={i} className="flex items-start gap-2.5 text-sm text-slate-700">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" className="mt-0.5 h-4 w-4 shrink-0 text-brand-green">
                    <path d="m5 13 4 4L19 7" />
                  </svg>
                  {h}
                </li>
              ))}
            </ul>
          </div>
          <div className="card p-7">
            <h2 className="text-xl font-extrabold text-brand-green-dark">What&apos;s Excluded</h2>
            <ul className="mt-4 space-y-2.5">
              {trip.excluded.map((h, i) => (
                <li key={i} className="flex items-start gap-2.5 text-sm text-slate-700">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" className="mt-0.5 h-4 w-4 shrink-0 text-red-500">
                    <path d="M6 6l12 12M18 6 6 18" />
                  </svg>
                  {h}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* FAQ */}
      {faqs.length > 0 && (
        <div className="bg-white">
          <FaqAccordion items={faqs} heading="Frequently Asked Questions" />
        </div>
      )}

      {/* Enquiry */}
      <section id="enquiry" className="section-pad">
        <div className="container-x">
          <div className="card mx-auto max-w-3xl p-8 sm:p-10">
            <p className="eyebrow">Free · No Obligation</p>
            <h2 className="h2 !text-3xl">Get Your Free Quote for This Trip</h2>
            <p className="lead !text-base">
              Tell us your dates, group size and budget. We&apos;ll send a fully itemised itinerary with no hidden
              costs — usually within 24 hours.
            </p>
            <div className="mt-6">
              <EnquiryForm tripSlug={trip.slug} destinationOptions={destinationOptions} />
            </div>
          </div>
        </div>
      </section>

      {/* Related trips */}
      {related.length > 0 && (
        <section className="section-pad bg-white">
          <div className="container-x">
            <h2 className="h2">You May Also Like</h2>
            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((t) => (
                <TripCard key={t.slug} trip={toTripDTO(t)} />
              ))}
            </div>
          </div>
        </section>
      )}
    </main>
  );
}
