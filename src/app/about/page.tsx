import type { Metadata } from "next";
import Link from "next/link";
import { getAllSettings, getSettingJson } from "@/lib/content";

export const metadata: Metadata = {
  title: "About Us — Locally Owned Kenya Safari Specialists | TSM Tours & Travel",
  description:
    "TSM Tours & Travel is a locally owned and operated Kenya safari specialist crafting tailor-made wildlife adventures across Kenya and Tanzania.",
};

export const dynamic = "force-dynamic";

interface Stat { value: string; label: string }
interface Service { title: string; body: string }
interface Sust { title: string; body: string }

export default async function AboutPage() {
  const all = await getAllSettings();
  const body = all.get("about_page")?.body ?? "";
  const image = all.get("about_page")?.image || "/images/game-drive-tourists.jpg";
  const j = await getSettingJson<{
    eyebrow?: string;
    heading: string;
    stats?: Stat[];
    servicesHeading?: string;
    services?: Service[];
    guidesHeading?: string;
    guidesBody?: string;
    guidesImage?: string;
    sustainabilityHeading?: string;
    sustainabilityBody?: string;
    sustainability?: Sust[];
    ctaHeading?: string;
    ctaBody?: string;
  }>("about_page", { heading: "Locally Owned. Locally Led. Deeply Rooted." });

  return (
    <main>
      <section className="relative flex min-h-[46vh] items-center overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={image} alt="Guided game drive in Kenya" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-brand-green-dark/75" />
        <div className="container-x relative py-20">
          <nav className="text-xs font-semibold text-white/70" aria-label="Breadcrumb">
            <Link href="/" className="hover:text-brand-orange">Home</Link>
            <span className="mx-2">/</span>
            <span className="text-brand-orange">About Us</span>
          </nav>
          {j.eyebrow && <p className="eyebrow mt-4">{j.eyebrow}</p>}
          <h1 className="mt-3 max-w-3xl font-display text-4xl font-extrabold text-white sm:text-5xl">{j.heading}</h1>
        </div>
      </section>

      <section className="section-pad">
        <div className="container-x grid gap-10 lg:grid-cols-[1.3fr_1fr]">
          <div>
            <h2 className="h2 !text-3xl">Who We Are</h2>
            <div className="lead prose-blocks !text-base">
              {body.split(/\n\n+/).filter(Boolean).map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
            <p className="mt-4 text-sm text-slate-600">
              We are a fully bonded member of the{" "}
              <a
                href="https://katokenya.org/kato-members-directory/"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-brand-green underline hover:text-brand-orange"
              >
                Kenya Association of Tour Operators (KATO)
              </a>
              , operating to Kenya Tourism Regulatory Authority standards.
            </p>
          </div>
          {j.stats && j.stats.length > 0 && (
            <div className="grid grid-cols-2 gap-4 self-start">
              {j.stats.map((s, i) => (
                <div key={i} className="card p-5 text-center">
                  <p className="text-2xl font-extrabold text-brand-orange">{s.value}</p>
                  <p className="mt-1 text-xs font-bold uppercase tracking-wide text-slate-500">{s.label}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {j.services && j.services.length > 0 && (
        <section className="section-pad bg-white">
          <div className="container-x">
            <h2 className="h2 max-w-3xl">{j.servicesHeading}</h2>
            <div className="mt-10 grid gap-5 lg:grid-cols-3">
              {j.services.map((s, i) => (
                <article key={i} className="card p-7">
                  <span className="text-sm font-extrabold text-brand-orange">0{i + 1}</span>
                  <h3 className="mt-2 text-lg font-extrabold text-brand-green-dark">{s.title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-slate-600">{s.body}</p>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="section-pad">
        <div className="container-x grid items-center gap-10 lg:grid-cols-2">
          <div className="relative h-80 overflow-hidden rounded-2xl shadow-lg">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={j.guidesImage || "/images/game-drive-tourists.jpg"}
              alt="TSM Tours & Travel guides with guests on safari"
              className="absolute inset-0 h-full w-full object-cover"
              loading="lazy"
            />
          </div>
          <div>
            <h2 className="h2 !text-3xl">{j.guidesHeading ?? "The Guides Make the Difference"}</h2>
            <p className="lead !text-base">{j.guidesBody}</p>
          </div>
        </div>
      </section>

      {j.sustainability && j.sustainability.length > 0 && (
        <section className="section-pad bg-brand-sand">
          <div className="container-x">
            <h2 className="h2 max-w-3xl">{j.sustainabilityHeading ?? "Africa's Wilderness Deserves Our Respect"}</h2>
            <p className="lead max-w-3xl !text-base">{j.sustainabilityBody}</p>
            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {j.sustainability.map((s, i) => (
                <article key={i} className="card p-6">
                  <span className="text-sm font-extrabold text-brand-orange">0{i + 1}</span>
                  <h3 className="mt-2 text-base font-extrabold text-brand-green-dark">{s.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{s.body}</p>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="section-pad">
        <div className="container-x">
          <div className="card relative overflow-hidden bg-brand-green-dark p-10 text-center sm:p-14">
            <h2 className="mx-auto max-w-3xl font-display text-3xl font-extrabold text-white sm:text-4xl">
              {j.ctaHeading ?? "Your Africa Is Waiting. Let's Build Your Journey Together."}
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-white/80">{j.ctaBody}</p>
            <Link href="/contact" className="btn-primary mt-8">Talk to Us</Link>
          </div>
        </div>
      </section>
    </main>
  );
}
