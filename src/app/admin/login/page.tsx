import { redirect } from "next/navigation";
import AdminLoginForm from "@/components/admin/login-form";
import { hasAdminPassword, isAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Admin Sign In | TSM Tours & Travel",
  robots: { index: false, follow: false },
};

export default async function AdminLoginPage() {
  if (await isAdmin()) redirect("/admin");
  return <AdminLoginForm configured={hasAdminPassword()} />;
}
