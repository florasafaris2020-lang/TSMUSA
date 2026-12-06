"use client";

import { useEffect, useRef, useState } from "react";

interface Props {
  tripSlug?: string;
  compact?: boolean;
  destinationOptions?: string[];
}

const INTEREST_OPTIONS = [
  "Great Migration",
  "Big Five",
  "Honeymoon",
  "Family trip",
  "Luxury safari",
  "Budget safari",
  "Walking safari",
  "Beach extension (Zanzibar / Diani)",
  "Gorilla trekking",
  "Kilimanjaro climb",
];

// Order: USA / Canada (+1) first, then China, then India, then the rest
// alphabetically by country name.
const COUNTRY_CODES = [
  { code: "+1", label: "🇺🇸 USA / Canada (+1)" },
  { code: "+86", label: "🇨🇳 China (+86)" },
  { code: "+91", label: "🇮🇳 India (+91)" },
  { code: "+61", label: "🇦🇺 Australia (+61)" },
  { code: "+43", label: "🇦🇹 Austria (+43)" },
  { code: "+32", label: "🇧🇪 Belgium (+32)" },
  { code: "+55", label: "🇧🇷 Brazil (+55)" },
  { code: "+20", label: "🇪🇬 Egypt (+20)" },
  { code: "+33", label: "🇫🇷 France (+33)" },
  { code: "+49", label: "🇩🇪 Germany (+49)" },
  { code: "+353", label: "🇮🇪 Ireland (+353)" },
  { code: "+972", label: "🇮🇱 Israel (+972)" },
  { code: "+39", label: "🇮🇹 Italy (+39)" },
  { code: "+81", label: "🇯🇵 Japan (+81)" },
  { code: "+254", label: "🇰🇪 Kenya (+254)" },
  { code: "+31", label: "🇳🇱 Netherlands (+31)" },
  { code: "+64", label: "🇳🇿 New Zealand (+64)" },
  { code: "+47", label: "🇳🇴 Norway (+47)" },
  { code: "+92", label: "🇵🇰 Pakistan (+92)" },
  { code: "+48", label: "🇵🇱 Poland (+48)" },
  { code: "+974", label: "🇶🇦 Qatar (+974)" },
  { code: "+250", label: "🇷🇼 Rwanda (+250)" },
  { code: "+966", label: "🇸🇦 Saudi Arabia (+966)" },
  { code: "+65", label: "🇸🇬 Singapore (+65)" },
  { code: "+27", label: "🇿🇦 South Africa (+27)" },
  { code: "+34", label: "🇪🇸 Spain (+34)" },
  { code: "+46", label: "🇸🇪 Sweden (+46)" },
  { code: "+41", label: "🇨🇭 Switzerland (+41)" },
  { code: "+255", label: "🇹🇿 Tanzania (+255)" },
  { code: "+971", label: "🇦🇪 UAE (+971)" },
  { code: "+256", label: "🇺🇬 Uganda (+256)" },
  { code: "+44", label: "🇬🇧 UK (+44)" },
];

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

// Enquiries are emailed through Formspree; the admin panel keeps its own copy.
const FORMSPREE_ENDPOINT = "https://formspree.io/f/myejgbav";

// Today in the visitor's own timezone, as YYYY-MM-DD (what date inputs use).
function todayIso(): string {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

function formatIsoDate(iso: string): string {
  const [y, m, d] = iso.split("-");
  const mi = Number(m) - 1;
  if (!y || !d || Number.isNaN(mi) || mi < 0 || mi > 11) return iso;
  return `${Number(d)} ${MONTHS[mi]} ${y}`;
}

export default function EnquiryForm({ tripSlug = "", compact = false, destinationOptions = [] }: Props) {
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [error, setError] = useState("");
  const [countryCode, setCountryCode] = useState("+1");
  const [interest, setInterest] = useState("");
  const [showOther, setShowOther] = useState(false);
  const startDateRef = useRef<HTMLInputElement>(null);
  const endDateRef = useRef<HTMLInputElement>(null);

  // Today is decided in the browser, after mount, so the server-rendered
  // markup can't disagree with the visitor about the current date.
  useEffect(() => {
    const start = startDateRef.current;
    const today = todayIso();
    if (start) {
      start.min = today;
      start.defaultValue = today;
      start.value = today;
    }
    if (endDateRef.current) endDateRef.current.min = today;
  }, []);

  // The return date can never fall before the arrival date, so it follows the
  // arrival whenever that changes.
  function syncEndDateToArrival() {
    const end = endDateRef.current;
    if (!end) return;
    const arrival = startDateRef.current?.value || todayIso();
    end.min = arrival;
    if (end.value && end.value < arrival) end.value = arrival;
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    // React clears currentTarget after the handler yields, so keep the form now
    // or the reset below throws and a saved enquiry looks like a failure.
    const form = e.currentTarget;
    setStatus("sending");
    setError("");
    const fd = new FormData(form);

    const startIso = String(fd.get("startDate") ?? "");
    const endIso = String(fd.get("endDate") ?? "");
    const travelDates = [startIso && formatIsoDate(startIso), endIso && formatIsoDate(endIso)]
      .filter(Boolean)
      .join(" – ");

    const interestValue =
      interest === "other" ? `Other: ${String(fd.get("otherInterest") ?? "").trim()}` : interest;

    const travellers = Math.min(20, Math.max(1, Number(fd.get("travellers")) || 1));
    const localPhone = String(fd.get("phone") ?? "").trim();
    const phone = localPhone ? `${countryCode} ${localPhone}` : "";

    if (interest === "other" && !String(fd.get("otherInterest") ?? "").trim()) {
      setStatus("error");
      setError("Please tell us the destination or interest not listed.");
      return;
    }

    if (startIso && startIso < todayIso()) {
      setStatus("error");
      setError("Your arrival date cannot be in the past. Please pick today or a later date.");
      return;
    }

    if (endIso && startIso && endIso < startIso) {
      setStatus("error");
      setError("Your return date cannot be before your arrival date.");
      return;
    }

    const payload = {
      name: String(fd.get("name") ?? ""),
      email: String(fd.get("email") ?? ""),
      phone,
      travelDates,
      interest: interestValue,
      travellers,
      message: String(fd.get("message") ?? ""),
      tripSlug,
    };

    // Best-effort copy for the admin panel; never blocks the email.
    void fetch("/api/enquiry", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }).catch(() => undefined);

    try {
      const res = await fetch(FORMSPREE_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ ...payload, _subject: `Safari enquiry from ${payload.name || "website visitor"}` }),
      });
      const data = (await res.json().catch(() => ({}))) as { errors?: { message?: string }[] };
      if (!res.ok) {
        const detail = data.errors?.find((e) => e?.message)?.message;
        throw new Error(detail || "Could not send your enquiry. Please try again or call us on +254101490036.");
      }
      setStatus("sent");
      form.reset();
      // Reset clears the return date but leaves its min behind, so realign it
      // with the arrival date the reset restored.
      syncEndDateToArrival();
      setInterest("");
      setShowOther(false);
      setCountryCode("+1");
    } catch (err) {
      setStatus("error");
      setError(err instanceof Error ? err.message : "Something went wrong");
    }
  }

  if (status === "sent") {
    return (
      <div className="rounded-2xl border border-brand-green/20 bg-brand-green/5 p-6 text-center">
        <p className="text-lg font-bold text-brand-green-dark">Thank you — enquiry received!</p>
        <p className="mt-2 text-sm text-slate-600">
          Our safari planning team will come back to you within 24 hours on working days with a tailored
          itinerary and transparent cost breakdown.
        </p>
        <button
          type="button"
          onClick={() => setStatus("idle")}
          className="btn-green mt-4 !px-5 !py-2.5 text-xs"
        >
          Send another enquiry
        </button>
      </div>
    );
  }

  const selectClass =
    "w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-brand-orange focus:outline-none focus:ring-2 focus:ring-brand-orange/30";

  return (
    <form onSubmit={onSubmit} className={compact ? "space-y-3" : "grid gap-4 sm:grid-cols-2"}>
      <div>
        <label className="label" htmlFor="name">Full name *</label>
        <input className="input" id="name" name="name" required placeholder="Jane Traveller" />
      </div>
      <div>
        <label className="label" htmlFor="email">Email *</label>
        <input className="input" id="email" name="email" type="email" required placeholder="jane@example.com" />
      </div>

      {/* Phone with country-code dropdown */}
      <div>
        <label className="label" htmlFor="phone">Phone</label>
        <div className="flex flex-col gap-2 sm:flex-row sm:gap-0">
          <select
            className="w-full shrink-0 rounded-xl border border-slate-300 bg-white px-2 py-2.5 text-sm font-semibold text-slate-700 focus:border-brand-orange focus:outline-none focus:ring-2 focus:ring-brand-orange/30 sm:w-auto sm:rounded-l-xl sm:rounded-r-none sm:border-r-0"
            value={countryCode}
            onChange={(e) => setCountryCode(e.target.value)}
            aria-label="Country code"
          >
            {COUNTRY_CODES.map((c) => (
              <option key={c.code + c.label} value={c.code}>
                {c.label}
              </option>
            ))}
          </select>
          <input
            className="w-full min-w-0 rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-brand-orange focus:outline-none focus:ring-2 focus:ring-brand-orange/30 sm:rounded-l-none sm:rounded-r-xl"
            id="phone"
            name="phone"
            type="tel"
            placeholder="Phone number"
          />
        </div>
      </div>

      {/* Number of travellers — spin button, 1 to 20 */}
      <div>
        <label className="label" htmlFor="travellers">No. of travellers (max 20)</label>
        <input
          className="input"
          id="travellers"
          name="travellers"
          type="number"
          min={1}
          max={20}
          step={1}
          defaultValue={2}
          required
        />
      </div>

      {/* Travel dates — calendar pickers */}
      <div className={compact ? "" : "sm:col-span-2"}>
        <span className="label">Travel dates (pick from the calendar)</span>
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-500" htmlFor="startDate">Arrival / start date</label>
            <input
              className="input"
              id="startDate"
              name="startDate"
              type="date"
              ref={startDateRef}
              onChange={syncEndDateToArrival}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-500" htmlFor="endDate">Return / end date (optional)</label>
            <input className="input" id="endDate" name="endDate" type="date" ref={endDateRef} />
          </div>
        </div>
      </div>

      {/* Destinations / interests — dropdown with Other */}
      <div className={compact ? "" : "sm:col-span-2"}>
        <label className="label" htmlFor="interest">Destination / interest</label>
        <select
          id="interest"
          className={selectClass}
          value={interest}
          onChange={(e) => {
            setInterest(e.target.value);
            setShowOther(e.target.value === "other");
          }}
        >
          <option value="">— Select an option —</option>
          {destinationOptions.length > 0 && (
            <optgroup label="Destinations">
              {destinationOptions.map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </optgroup>
          )}
          <optgroup label="Interests">
            {INTEREST_OPTIONS.map((i) => (
              <option key={i} value={i}>{i}</option>
            ))}
          </optgroup>
          <option value="other">Other (destination not listed)…</option>
        </select>
        {showOther && (
          <input
            className="input mt-2"
            name="otherInterest"
            placeholder="Tell us the destination or interest not listed above"
            aria-label="Other destination or interest"
          />
        )}
      </div>

      <div className={compact ? "" : "sm:col-span-2"}>
        <label className="label" htmlFor="message">Your message *</label>
        <textarea
          className="input min-h-28"
          id="message"
          name="message"
          required
          placeholder="Tell us your budget range and what matters most..."
        />
      </div>

      {error && (
        <p className={compact ? "" : "sm:col-span-2"} role="alert" style={{ color: "#b91c1c", fontSize: "0.875rem" }}>
          {error}
        </p>
      )}

      <div className={compact ? "" : "sm:col-span-2"}>
        <button type="submit" disabled={status === "sending"} className="btn-primary w-full disabled:opacity-60 sm:w-auto">
          {status === "sending" ? "Sending..." : "Send Enquiry — Free Quote"}
        </button>
      </div>
    </form>
  );
}
