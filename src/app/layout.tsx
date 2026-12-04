import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import Header from "@/components/header";
import Footer from "@/components/footer";
import { getAllSettings, getTrips } from "@/lib/content";
import {
  BRAND_NAME,
  BRAND_TAGLINE,
  CONTACT_ADDRESS,
  CONTACT_EMAIL,
  CONTACT_HOURS,
  CONTACT_NAME,
  CONTACT_PHONE,
  CONTACT_PHONE_HREF,
  CONTACT_WHATSAPP_HREF,
} from "@/lib/seed-data";

export const metadata: Metadata = {
  title: {
    default: `${BRAND_NAME} | Kenya & Tanzania Safari Trips`,
    // Page titles already end with the brand name.
    template: "%s",
  },
  description:
    "TSM Tours & Travel — locally owned Kenya safari specialists crafting tailor-made Kenya & Tanzania safari trips, Zanzibar beach extensions and Great Migration itineraries. Contact S.Lakhani: +254101490036 / s.lakhani1@aim.com.",
};

export const dynamic = "force-dynamic";

export default async function RootLayout({ children }: { children: ReactNode }) {
  const all = await getAllSettings();
  const g = (key: string, fallback: string) => all.get(key)?.body || fallback;

  const siteName = g("site_name", BRAND_NAME);
  const tagline = g("brand_tagline", BRAND_TAGLINE);
  const logoPath = all.get("site_name")?.image || "/images/logo.png";
  const contactName = g("contact_name", CONTACT_NAME);
  const contactPhone = g("contact_phone", CONTACT_PHONE);
  const contactPhoneHref =
    (all.get("contact_phone")?.json as { href?: string } | null)?.href ?? CONTACT_PHONE_HREF;
  const whatsappHref = CONTACT_WHATSAPP_HREF;
  const contactEmail = g("contact_email", CONTACT_EMAIL);
  const contactAddress = g("contact_address", CONTACT_ADDRESS);
  const contactHours = g("contact_hours", CONTACT_HOURS);
  const footerAbout = g("footer_about", "");

  const allTrips = await getTrips();
  const tripLinks = allTrips
    .filter((t) => t.featured)
    .slice(0, 5)
    .map((t) => ({ slug: t.slug, title: t.title }));

  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col bg-brand-cream font-sans text-brand-ink antialiased">
        <Header
          siteName={siteName}
          tagline={tagline}
          contactName={contactName}
          contactPhone={contactPhone}
          contactPhoneHref={contactPhoneHref}
          whatsappHref={whatsappHref}
          contactEmail={contactEmail}
          logoPath={logoPath}
        />
        <div className="flex-1">{children}</div>
        <Footer
          siteName={siteName}
          tagline={tagline}
          logoPath={logoPath}
          footerAbout={footerAbout}
          contactName={contactName}
          contactPhone={contactPhone}
          contactPhoneHref={contactPhoneHref}
          whatsappHref={whatsappHref}
          contactEmail={contactEmail}
          contactAddress={contactAddress}
          contactHours={contactHours}
          tripLinks={tripLinks}
        />
      </body>
    </html>
  );
}
