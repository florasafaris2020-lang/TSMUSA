import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getDestinationBySlug, getTrips, toTripDTO } from "@/lib/content";
import { TripCard } from "@/components/trip-grid";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const dest = await getDestinationBySlug(slug);
  if (!dest) return { title: "Destination Not Found" };
  return { title: `${dest.name} | TSM Tours & Travel`, description: dest.description.slice(0, 160) };
}

export default async function DestinationDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const dest = await getDestinationBySlug(slug);
  if (!dest || !dest.active) notFound();

  const trips = await getTrips();
  const related = trips
    .filter(
      (t) =>
        t.active &&
        (t.highlights.join(" ").toLowerCase().includes(dest.name.split(" ")[0].toLowerCase()) ||
          (dest.country === "Tanzania" && t.region !== "kenya") ||
          (dest.country === "Kenya" && t.region === "kenya")),
    )
    .slice(0, 3);

  return (
    <main>
      <section className="relative flex min-h-[50vh] items-end overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={dest.image || "/images/hero-savanna-sunset.jpg"}
          alt={dest.name}
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-brand-green-dark/90 via-brand-green-dark/40 to-transparent" />
        <div className="container-x relative py-16">
          <nav className="text-xs font-semibold text-white/70" aria-label="Breadcrumb">
            <Link href="/" className="hover:text-brand-orange">Home</Link>
            <span className="mx-2">/</span>
            <Link href="/destinations" className="hover:text-brand-orange">Destinations</Link>
            <span className="mx-2">/</span>
            <span className="text-brand-orange">{dest.name}</span>
          </nav>
          <p className="eyebrow mt-4">{dest.tagline}</p>
          <h1 className="mt-2 font-display text-4xl font-extrabold text-white sm:text-5xl">{dest.name}</h1>
          <p className="mt-2 text-sm font-semibold text-white/70">{dest.country}</p>
        </div>
      </section>

      <section className="section-pad">
        <div className="container-x grid gap-10 lg:grid-cols-[1.4fr_1fr]">
          <div>
            <h2 className="h2 !text-3xl">About {dest.name}</h2>
            <p className="lead !text-base">{dest.description}</p>
            <Link href="/contact" className="btn-primary mt-8">Plan a Visit</Link>
          </div>
          <aside className="card h-fit p-6">
            <h3 className="text-base font-extrabold text-brand-green-dark">Highlights</h3>
            <ul className="mt-4 space-y-2.5">
              {dest.highlights.map((h, i) => (
                <li key={i} className="flex items-start gap-2.5 text-sm text-slate-700">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" className="mt-0.5 h-4 w-4 shrink-0 text-brand-orange">
                    <path d="m5 13 4 4L19 7" />
                  </svg>
                  {h}
                </li>
              ))}
            </ul>
          </aside>
        </div>
      </section>

      {related.length > 0 && (
        <section className="section-pad bg-white">
          <div className="container-x">
            <h2 className="h2">Safari Trips Including {dest.name}</h2>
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
