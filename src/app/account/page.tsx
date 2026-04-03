import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export default async function AccountPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login?next=/account");
  }

  const metadataRole = user.app_metadata?.role;
  const metadataSuperAdmin = Boolean(user.app_metadata?.is_super_admin);

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, phone, address, role, is_super_admin")
    .eq("id", user.id)
    .maybeSingle();

  if (
    metadataSuperAdmin ||
    metadataRole === "admin" ||
    profile?.is_super_admin ||
    profile?.role === "admin"
  ) {
    redirect("/admin");
  }

  return (
    <main className="min-h-screen bg-surface px-6 py-16">
      <section className="mx-auto w-full max-w-3xl rounded-2xl border border-stone-200 bg-white p-8 shadow-sm">
        <h1
          className="text-3xl font-bold text-emerald-900"
          style={{ fontFamily: "var(--font-headline)" }}
        >
          Tài khoản của tôi
        </h1>

        <p className="mt-2 text-sm text-stone-600">
          Xin chào {profile?.full_name || user.email || "bạn"}.
        </p>

        <div className="mt-6 grid gap-3 text-sm text-stone-700 sm:grid-cols-2">
          <div className="rounded-xl border border-stone-200 bg-stone-50 p-4">
            <div className="text-xs uppercase tracking-widest text-stone-500">
              Số điện thoại
            </div>
            <div className="mt-1 font-medium text-stone-900">
              {profile?.phone || "Chưa cập nhật"}
            </div>
          </div>

          <div className="rounded-xl border border-stone-200 bg-stone-50 p-4">
            <div className="text-xs uppercase tracking-widest text-stone-500">
              Địa chỉ
            </div>
            <div className="mt-1 font-medium text-stone-900">
              {profile?.address || "Chưa cập nhật"}
            </div>
          </div>
        </div>

        <div className="mt-8 rounded-xl border border-emerald-100 bg-emerald-50/50 p-5">
          <p className="text-sm text-emerald-900">
            Khu vực khách hàng đã đăng nhập sẵn sàng. Phần lịch sử đơn hàng có thể
            được mở rộng tại trang này.
          </p>
        </div>
      </section>
    </main>
  );
}
