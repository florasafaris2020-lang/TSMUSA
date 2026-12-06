import { redirect } from "next/navigation";
import AdminLoginForm from "@/components/admin/login-form";
import { adminPassword, isAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Admin Sign In | TSM Tours & Travel",
  robots: { index: false, follow: false },
};

export default async function AdminLoginPage() {
  if (await isAdmin()) redirect("/admin");
  const configured = adminPassword() !== null;

  return (
    <main className="grid min-h-screen place-items-center bg-brand-green-dark px-4 py-12">
      <div className="w-full max-w-sm rounded-3xl bg-white p-8 shadow-2xl">
        <div className="flex flex-col items-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/logo.png" alt="TSM Tours & Travel logo" className="h-16 w-auto" />
        </div>
        <h1 className="mt-6 text-center text-xl font-extrabold text-brand-green-dark">Admin Sign In</h1>
        <p className="mt-1 text-center text-sm text-slate-500">
          Edit website text, pictures, destinations and safari trips.
        </p>

        {configured ? (
          <AdminLoginForm />
        ) : (
          <div className="mt-6 rounded-2xl border border-brand-orange/40 bg-brand-orange/5 p-5">
            <p className="text-sm font-bold text-brand-green-dark">No admin password set yet</p>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              This site has no <span className="font-semibold">ADMIN_PASSWORD</span> secret, so sign-in is
              disabled. Add it in the site&apos;s hosting settings (Sites → Secrets), then reload this page.
            </p>
          </div>
        )}
      </div>
    </main>
  );
}
