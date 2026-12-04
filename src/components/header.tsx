"use client";

import Link from "next/link";
import { useState } from "react";

export interface HeaderProps {
  siteName: string;
  tagline: string;
  contactName: string;
  contactPhone: string;
  contactPhoneHref: string;
  whatsappHref: string;
  contactEmail: string;
  logoPath: string;
}

const NAV = [
  { label: "Home", href: "/" },
  { label: "Destinations", href: "/destinations" },
  { label: "Safari Trips", href: "/safaris" },
  { label: "Kenya & Tanzania", href: "/kenya-tanzania-trips" },
  { label: "About Us", href: "/about" },
  { label: "Contact", href: "/contact" },
];

export default function Header(props: HeaderProps) {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50">
      {/* Top contact strip */}
      <div className="bg-brand-green-dark text-white">
        <div className="container-x flex flex-wrap items-center justify-between gap-x-6 gap-y-1 py-2 text-xs sm:text-[13px]">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
            <span className="font-semibold text-brand-orange">{props.contactName}</span>
            {/* Call and WhatsApp stay on one line together, even on narrow phones */}
            <span className="inline-flex items-center gap-x-5 whitespace-nowrap">
              <a href={props.contactPhoneHref} className="inline-flex items-center gap-1.5 hover:text-brand-orange">
                <svg viewBox="0 0 24 24" fill="currentColor" className="h-3.5 w-3.5" aria-hidden>
                  <path d="M6.6 10.8c1.4 2.8 3.8 5.1 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1C10.6 21 3 13.4 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.2.2 2.4.6 3.6.1.3 0 .7-.2 1l-2.3 2.2Z" />
                </svg>
                Tel: {props.contactPhone}
              </a>
              <a
                href={props.whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 hover:text-brand-orange"
                aria-label={`Chat with us on WhatsApp at ${props.contactPhone}`}
              >
                <svg viewBox="0 0 24 24" fill="currentColor" className="h-3.5 w-3.5" aria-hidden>
                  <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38a9.9 9.9 0 0 0 4.79 1.22c5.46 0 9.91-4.45 9.91-9.91S17.5 2 12.04 2Zm0 18.15a8.2 8.2 0 0 1-4.2-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.2 8.2 0 0 1-1.26-4.38c0-4.54 3.7-8.23 8.25-8.23a8.2 8.2 0 0 1 8.24 8.24c0 4.54-3.7 8.23-8.24 8.23Zm4.52-6.16c-.25-.12-1.47-.72-1.69-.8-.23-.09-.39-.13-.56.12-.16.25-.64.8-.79.97-.14.16-.29.18-.54.06-.25-.12-1.05-.39-2-1.23-.74-.66-1.24-1.47-1.38-1.72-.15-.25-.02-.39.11-.51.11-.11.25-.29.37-.43.12-.15.16-.25.25-.41.08-.16.04-.31-.02-.43-.06-.12-.56-1.34-.76-1.84-.2-.48-.4-.42-.56-.43h-.48c-.16 0-.43.06-.66.31-.23.25-.86.84-.86 2.05s.88 2.38 1 2.54c.12.16 1.73 2.64 4.19 3.7.58.25 1.04.4 1.4.51.59.19 1.13.16 1.55.1.47-.07 1.47-.6 1.68-1.18.21-.58.21-1.07.14-1.18-.06-.1-.22-.16-.47-.28Z" />
                </svg>
                WhatsApp
              </a>
            </span>
            <a href={`mailto:${props.contactEmail}`} className="inline-flex items-center gap-1.5 hover:text-brand-orange">
              <svg viewBox="0 0 24 24" fill="currentColor" className="h-3.5 w-3.5" aria-hidden>
                <path d="M20 4H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2Zm0 4-8 5-8-5V6l8 5 8-5v2Z" />
              </svg>
              {props.contactEmail}
            </a>
          </div>
          <span className="hidden text-white/80 sm:inline">{props.tagline}</span>
        </div>
      </div>

      {/* Main bar */}
      <div className="border-b border-black/5 bg-white/95 shadow-sm backdrop-blur">
        <div className="container-x flex items-center justify-between gap-4 py-3">
          <Link href="/" className="flex flex-col items-start leading-none" aria-label={`${props.siteName} home`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={props.logoPath} alt={`${props.siteName} logo`} className="h-14 w-auto sm:h-16" />
            <span className="mt-1 text-[11px] font-semibold lowercase tracking-wide text-brand-orange">
              {props.tagline}
            </span>
          </Link>

          <nav className="hidden items-center gap-1 lg:flex" aria-label="Main navigation">
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="rounded-full px-4 py-2 text-sm font-semibold text-brand-ink transition hover:bg-brand-sand hover:text-brand-green-dark"
              >
                {item.label}
              </Link>
            ))}
            <Link href="/contact" className="btn-primary ml-3 !px-5 !py-2.5">
              Get a Free Quote
            </Link>
          </nav>

          <button
            type="button"
            className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 text-brand-green lg:hidden"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-label="Toggle menu"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-6 w-6">
              {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
          </button>
        </div>

        {open && (
          <nav className="border-t border-black/5 bg-white lg:hidden" aria-label="Mobile navigation">
            <div className="container-x flex flex-col py-3">
              {NAV.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className="rounded-xl px-4 py-3 text-sm font-semibold text-brand-ink hover:bg-brand-sand"
                >
                  {item.label}
                </Link>
              ))}
              <Link href="/contact" onClick={() => setOpen(false)} className="btn-primary mt-2">
                Get a Free Quote
              </Link>
            </div>
          </nav>
        )}
      </div>
    </header>
  );
}
