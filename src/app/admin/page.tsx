import { redirect } from "next/navigation";
import { asc, desc } from "drizzle-orm";
import { db, hasDatabase } from "@/db";
import { ensureDatabase } from "@/lib/ensure-db";
import { destinations, enquiries, faqs, media, settings, trips } from "@/db/schema";
import { isAdmin } from "@/lib/auth";
import AdminDashboard from "@/components/admin/dashboard";

export const dynamic = "force-dynamic";

function serialize<T>(rows: T[]): T[] {
  return JSON.parse(JSON.stringify(rows)) as T[];
}

function DatabaseNotice() {
  return (
    <main className="grid min-h-screen place-items-center bg-brand-green-dark px-4">
      <div className="w-full max-w-lg rounded-3xl bg-white p-8 shadow-2xl">
        <h1 className="text-xl font-extrabold text-brand-green-dark">Database not configured</h1>
        <p className="mt-3 text-sm leading-relaxed text-slate-600">
          You are signed in, but this site has no Postgres connection string yet, so there is nothing
          to read or edit in the admin panel.
        </p>
        <p className="mt-3 text-sm leading-relaxed text-slate-600">
          Add a <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[13px]">DATABASE_URL</code>{" "}
          value under <strong>Sites → Secrets</strong> for the production environment, then redeploy.
          The tables and starter content are created automatically on the first request after that.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <a href="/" className="btn-primary">
            Back to the website
          </a>
        </div>
      </div>
    </main>
  );
}

export default async function AdminPage() {
  if (!(await isAdmin())) redirect("/admin/login");

  if (!hasDatabase()) return <DatabaseNotice />;

  await ensureDatabase();

  const [settingRows, destinationRows, tripRows, faqRows, mediaRows, enquiryRows] = await Promise.all([
    db.select().from(settings).orderBy(asc(settings.key)),
    db.select().from(destinations).orderBy(asc(destinations.sortOrder), asc(destinations.name)),
    db.select().from(trips).orderBy(asc(trips.sortOrder), asc(trips.title)),
    db.select().from(faqs).orderBy(asc(faqs.sortOrder), asc(faqs.id)),
    db.select().from(media).orderBy(desc(media.createdAt)),
    db.select().from(enquiries).orderBy(desc(enquiries.createdAt)),
  ]);

  return (
    <AdminDashboard
      initialSettings={serialize(settingRows)}
      initialDestinations={serialize(destinationRows)}
      initialTrips={serialize(tripRows)}
      initialFaqs={serialize(faqRows)}
      initialMedia={serialize(mediaRows)}
      initialEnquiries={serialize(enquiryRows)}
    />
  );
}
