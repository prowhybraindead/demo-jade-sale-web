import AdminSidebar from "@/components/layout/AdminSidebar";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Admin | The Jade Narrative Management Suite",
};

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login?next=/admin");
  }

  const metadataRole = user.app_metadata?.role;
  const metadataSuperAdmin = Boolean(user.app_metadata?.is_super_admin);

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, role")
    .eq("id", user.id)
    .maybeSingle();

  const isAdmin =
    metadataSuperAdmin || metadataRole === "admin" || profile?.role === "admin";

  if (!isAdmin) {
    redirect("/login?next=/admin&error=forbidden");
  }

  return (
    <div className="bg-surface min-h-screen">
      <AdminSidebar
        adminName={profile?.full_name || user.email || "Admin User"}
        adminEmail={user.email || undefined}
      />
      <div className="ml-64 min-h-screen">{children}</div>
    </div>
  );
}
