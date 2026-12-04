import Link from "next/link";

export interface FooterProps {
  siteName: string;
  tagline: string;
  logoPath: string;
  footerAbout: string;
  contactName: string;
  contactPhone: string;
  contactPhoneHref: string;
  whatsappHref: string;
  contactEmail: string;
  contactAddress: string;
  contactHours: string;
  tripLinks: { slug: string; title: string }[];
}

export default function Footer(props: FooterProps) {
  const year = new Date().getFullYear();
  return (
    <footer className="bg-brand-green-dark text-white">
      <div className="container-x grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <Link href="/" className="inline-block rounded-lg bg-white p-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={props.logoPath} alt={`${props.siteName} logo`} className="h-14 w-auto" />
          </Link>
          <p className="mt-1 text-[11px] font-semibold lowercase tracking-wide text-brand-orange">{props.tagline}</p>
          <p className="mt-4 text-sm leading-relaxed text-white/75">{props.footerAbout}</p>
        </div>

        <nav aria-label="Footer — explore">
          <h3 className="text-sm font-bold uppercase tracking-wider text-brand-orange">Explore</h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li><Link className="text-white/80 hover:text-brand-orange" href="/">Home</Link></li>
            <li><Link className="text-white/80 hover:text-brand-orange" href="/destinations">Destinations</Link></li>
            <li><Link className="text-white/80 hover:text-brand-orange" href="/safaris">Safari Trips</Link></li>
            <li><Link className="text-white/80 hover:text-brand-orange" href="/kenya-tanzania-trips">Kenya &amp; Tanzania Trips</Link></li>
            <li><Link className="text-white/80 hover:text-brand-orange" href="/about">About Us</Link></li>
            <li><Link className="text-white/80 hover:text-brand-orange" href="/contact">Contact</Link></li>
          </ul>
        </nav>

        <div>
          <h3 className="text-sm font-bold uppercase tracking-wider text-brand-orange">Popular Safari Trips</h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            {props.tripLinks.map((t) => (
              <li key={t.slug}>
                <Link className="text-white/80 hover:text-brand-orange" href={`/safaris/${t.slug}`}>
                  {t.title}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-bold uppercase tracking-wider text-brand-orange">Contact</h3>
          <ul className="mt-4 space-y-3 text-sm text-white/80">
            <li className="font-semibold text-white">{props.contactName}</li>
            <li>
              <a href={props.contactPhoneHref} className="hover:text-brand-orange">
                Tel: {props.contactPhone}
              </a>
            </li>
            <li>
              <a
                href={props.whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 hover:text-brand-orange"
              >
                <svg viewBox="0 0 24 24" fill="currentColor" className="h-3.5 w-3.5" aria-hidden>
                  <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38a9.9 9.9 0 0 0 4.79 1.22c5.46 0 9.91-4.45 9.91-9.91S17.5 2 12.04 2Zm0 18.15a8.2 8.2 0 0 1-4.2-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.2 8.2 0 0 1-1.26-4.38c0-4.54 3.7-8.23 8.25-8.23a8.2 8.2 0 0 1 8.24 8.24c0 4.54-3.7 8.23-8.24 8.23Zm4.52-6.16c-.25-.12-1.47-.72-1.69-.8-.23-.09-.39-.13-.56.12-.16.25-.64.8-.79.97-.14.16-.29.18-.54.06-.25-.12-1.05-.39-2-1.23-.74-.66-1.24-1.47-1.38-1.72-.15-.25-.02-.39.11-.51.11-.11.25-.29.37-.43.12-.15.16-.25.25-.41.08-.16.04-.31-.02-.43-.06-.12-.56-1.34-.76-1.84-.2-.48-.4-.42-.56-.43h-.48c-.16 0-.43.06-.66.31-.23.25-.86.84-.86 2.05s.88 2.38 1 2.54c.12.16 1.73 2.64 4.19 3.7.58.25 1.04.4 1.4.51.59.19 1.13.16 1.55.1.47-.07 1.47-.6 1.68-1.18.21-.58.21-1.07.14-1.18-.06-.1-.22-.16-.47-.28Z" />
                </svg>
                WhatsApp
              </a>
            </li>
            <li>
              <a href={`mailto:${props.contactEmail}`} className="hover:text-brand-orange">
                {props.contactEmail}
              </a>
            </li>
            <li>{props.contactAddress}</li>
            <li className="text-white/60">{props.contactHours}</li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="container-x flex flex-col items-center justify-between gap-2 py-5 text-xs text-white/60 sm:flex-row">
          <p>
            © {year} {props.siteName} · {props.tagline}
          </p>
          <p>
            Kenya &amp; Tanzania safari trips · <Link href="/admin" className="underline hover:text-brand-orange">Admin</Link>
          </p>
        </div>
      </div>
    </footer>
  );
}
