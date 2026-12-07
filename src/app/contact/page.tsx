import type { Metadata } from "next";
import Link from "next/link";
import { getAllSettings, getDestinations, getSettingJson } from "@/lib/content";
import EnquiryForm from "@/components/enquiry-form";
import { CONTACT_ADDRESS, CONTACT_PHONE, CONTACT_PHONE_HREF, CONTACT_WHATSAPP_HREF } from "@/lib/seed-data";

export const metadata: Metadata = {
  title: "Contact Us — S.Lakhani | TSM Tours & Travel",
  description:
    "Contact TSM Tours & Travel — S.Lakhani, Tel +254101490036, s.lakhani1@aim.com. Start planning your Kenya & Tanzania safari trip; we respond within 24 hours on working days.",
};

export const dynamic = "force-dynamic";

export default async function ContactPage() {
  const all = await getAllSettings();
  const g = (key: string, fallback = "") => all.get(key)?.body ?? fallback;
  const body = g(
    "contact_page",
    "Tell us your travel dates, group size, and destinations. We will come back to you with a tailored itinerary and a transparent cost breakdown — no obligation, no hidden fees.",
  );
  const j = await getSettingJson<{ eyebrow?: string; heading?: string; trustPoints?: string[]; locationsHeading?: string }>(
    "contact_page",
    { heading: "Start Planning Your Safari" },
  );

  const contactName = g("contact_name", "S.Lakhani");
  const contactPhone = g("contact_phone", CONTACT_PHONE);
  const contactPhoneHref =
    (all.get("contact_phone")?.json as { href?: string } | null)?.href ?? CONTACT_PHONE_HREF;
  const contactEmail = g("contact_email", "s.lakhani1@aim.com");
  const contactAddress = g("contact_address", CONTACT_ADDRESS);
  const contactHours = g("contact_hours", "Open 24 hours, 7 days a week");
  const destinationOptions = (await getDestinations()).map((d) => d.name);

  return (
    <main>
      <section className="relative flex min-h-[40vh] items-center overflow-hidden bg-brand-green-dark">
        <div className="container-x relative py-20">
          <nav className="text-xs font-semibold text-white/70" aria-label="Breadcrumb">
            <Link href="/" className="hover:text-brand-orange">Home</Link>
            <span className="mx-2">/</span>
            <span className="text-brand-orange">Contact Us</span>
          </nav>
          <p className="eyebrow mt-4">{j.eyebrow ?? "Safari Enquiry"}</p>
          <h1 className="mt-3 max-w-3xl font-display text-4xl font-extrabold text-white sm:text-5xl">
            {j.heading ?? "Start Planning Your Safari"}
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-white/85">{body}</p>
        </div>
      </section>

      <section className="section-pad">
        <div className="container-x grid gap-10 lg:grid-cols-[1.2fr_1fr]">
          {/* Form */}
          <div className="card p-8 sm:p-10">
            <h2 className="h2 !text-3xl">Send Us Your Enquiry</h2>
            <p className="mt-3 text-sm text-slate-600">
              Fields marked * are required. Every enquiry is reviewed by a real member of our safari planning team.
            </p>
            <div className="mt-6">
              <EnquiryForm destinationOptions={destinationOptions} />
            </div>
          </div>

          {/* Details */}
          <div className="space-y-5">
            <div className="card p-6 sm:p-7">
              <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/sujeet-singh.webp"
                  alt="Mr Sujeet Singh, our tourism representative in India"
                  width={896}
                  height={1195}
                  className="aspect-[3/4] w-36 shrink-0 rounded-2xl object-cover sm:w-40"
                />
                <div>
                  <p className="label">Our representative in India</p>
                  <h2 className="mt-1 text-xl font-extrabold text-brand-green-dark">Mr Sujeet Singh</h2>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    Mr Sujeet Singh is our tourism representative with wide experience in Kenya tourism. He&apos;s
                    based in New Delhi, India.
                  </p>
                </div>
              </div>
              <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-2">
                  <a href="tel:+918076624033" className="font-bold text-brand-green hover:text-brand-orange">
                    Call +918076624033
                  </a>
                  <a
                    href="https://wa.me/918076624033"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full bg-brand-green/10 px-2.5 py-1 text-xs font-semibold text-brand-green hover:text-brand-orange"
                  >
                    <svg viewBox="0 0 24 24" fill="currentColor" className="h-3.5 w-3.5" aria-hidden>
                      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38a9.9 9.9 0 0 0 4.79 1.22c5.46 0 9.91-4.45 9.91-9.91S17.5 2 12.04 2Zm0 18.15a8.2 8.2 0 0 1-4.2-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.2 8.2 0 0 1-1.26-4.38c0-4.54 3.7-8.23 8.25-8.23a8.2 8.2 0 0 1 8.24 8.24c0 4.54-3.7 8.23-8.24 8.23Zm4.52-6.16c-.25-.12-1.47-.72-1.69-.8-.23-.09-.39-.13-.56.12-.16.25-.64.8-.79.97-.14.16-.29.18-.54.06-.25-.12-1.05-.39-2-1.23-.74-.66-1.24-1.47-1.38-1.72-.15-.25-.02-.39.11-.51.11-.11.25-.29.37-.43.12-.15.16-.25.25-.41.08-.16.04-.31-.02-.43-.06-.12-.56-1.34-.76-1.84-.2-.48-.4-.42-.56-.43h-.48c-.16 0-.43.06-.66.31-.23.25-.86.84-.86 2.05s.88 2.38 1 2.54c.12.16 1.73 2.64 4.19 3.7.58.25 1.04.4 1.4.51.59.19 1.13.16 1.55.1.47-.07 1.47-.6 1.68-1.18.21-.58.21-1.07.14-1.18-.06-.1-.22-.16-.47-.28Z" />
                    </svg>
                    WhatsApp
                  </a>
              </div>
            </div>

            <div className="card p-7">
              <h2 className="text-xl font-extrabold text-brand-green-dark">{j.locationsHeading ?? "Find Us"}</h2>
              <dl className="mt-4 space-y-4 text-sm">
                <div>
                  <dt className="label">Contact person</dt>
                  <dd className="font-bold text-brand-green-dark">{contactName}</dd>
                </div>
                <div>
                  <dt className="label">Telephone</dt>
                  <dd className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <a href={contactPhoneHref} className="font-bold text-brand-green hover:text-brand-orange">
                      {contactPhone}
                    </a>
                    <a
                      href={CONTACT_WHATSAPP_HREF}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-full bg-brand-green/10 px-2.5 py-1 text-xs font-semibold text-brand-green hover:text-brand-orange"
                    >
                      <svg viewBox="0 0 24 24" fill="currentColor" className="h-3.5 w-3.5" aria-hidden>
                        <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38a9.9 9.9 0 0 0 4.79 1.22c5.46 0 9.91-4.45 9.91-9.91S17.5 2 12.04 2Zm0 18.15a8.2 8.2 0 0 1-4.2-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.2 8.2 0 0 1-1.26-4.38c0-4.54 3.7-8.23 8.25-8.23a8.2 8.2 0 0 1 8.24 8.24c0 4.54-3.7 8.23-8.24 8.23Zm4.52-6.16c-.25-.12-1.47-.72-1.69-.8-.23-.09-.39-.13-.56.12-.16.25-.64.8-.79.97-.14.16-.29.18-.54.06-.25-.12-1.05-.39-2-1.23-.74-.66-1.24-1.47-1.38-1.72-.15-.25-.02-.39.11-.51.11-.11.25-.29.37-.43.12-.15.16-.25.25-.41.08-.16.04-.31-.02-.43-.06-.12-.56-1.34-.76-1.84-.2-.48-.4-.42-.56-.43h-.48c-.16 0-.43.06-.66.31-.23.25-.86.84-.86 2.05s.88 2.38 1 2.54c.12.16 1.73 2.64 4.19 3.7.58.25 1.04.4 1.4.51.59.19 1.13.16 1.55.1.47-.07 1.47-.6 1.68-1.18.21-.58.21-1.07.14-1.18-.06-.1-.22-.16-.47-.28Z" />
                      </svg>
                      WhatsApp
                    </a>
                  </dd>
                </div>
                <div>
                  <dt className="label">Email</dt>
                  <dd>
                    <a href={`mailto:${contactEmail}`} className="font-bold text-brand-green hover:text-brand-orange">
                      {contactEmail}
                    </a>
                  </dd>
                </div>
                <div>
                  <dt className="label">Address</dt>
                  <dd className="text-pretty text-slate-700">{contactAddress}</dd>
                </div>
                <div>
                  <dt className="label">Hours</dt>
                  <dd className="text-slate-700">{contactHours}</dd>
                </div>
              </dl>
            </div>

            <div className="card border-l-4 border-brand-orange p-7">
              <h2 className="text-lg font-extrabold text-brand-green-dark">Our Response Commitment</h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Every enquiry submitted through this page is reviewed by a member of our safari planning team — not a
                chatbot, not an automated system. We respond within 24 hours on working days, and our team monitors
                enquiries around the clock. If your travel dates are urgent, call or message us on the numbers above.
              </p>
              {j.trustPoints && (
                <ul className="mt-4 space-y-2">
                  {j.trustPoints.map((p, i) => (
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
          </div>
        </div>
      </section>

      <section className="section-pad bg-white">
        <div className="container-x">
          <h2 className="h2 max-w-2xl">What Happens After You Reach Out</h2>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            <article className="card p-7">
              <h3 className="text-base font-extrabold text-brand-green-dark">Custom Itinerary</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                We do not work from fixed trips. Every itinerary is built from scratch around your travel dates,
                interests, group size, and budget.
              </p>
            </article>
            <article className="card p-7">
              <h3 className="text-base font-extrabold text-brand-green-dark">Transparent Pricing</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Every cost — park fees, conservancy fees, vehicle charges, accommodation levies — is itemised clearly
                before you commit. No hidden additions.
              </p>
            </article>
            <article className="card p-7">
              <h3 className="text-base font-extrabold text-brand-green-dark">Local Expertise</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Our team operates on the ground in East Africa. We know the camps, the guides, the seasonal patterns,
                and the timing decisions that make a safari unforgettable.
              </p>
            </article>
          </div>
        </div>
      </section>
    </main>
  );
}
