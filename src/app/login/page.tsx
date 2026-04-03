"use client";

import { FormEvent, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

const FORBIDDEN_MESSAGE =
  "Tài khoản của bạn không có quyền truy cập khu vực quản trị.";
const CUSTOMER_DEFAULT_PATH = "/account";

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const nextPath = useMemo(() => {
    const next = searchParams.get("next") ?? CUSTOMER_DEFAULT_PATH;
    return next.startsWith("/") ? next : CUSTOMER_DEFAULT_PATH;
  }, [searchParams]);

  const urlError = searchParams.get("error");
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(
    urlError === "forbidden" ? FORBIDDEN_MESSAGE : null
  );
  const [notice, setNotice] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError(null);
    setNotice(null);

    const supabase = createClient();

    if (mode === "signup") {
      const {
        data: signUpData,
        error: signUpError,
      } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: fullName,
            phone,
            role: "customer",
          },
        },
      });

      if (signUpError) {
        setError(signUpError.message);
        setSubmitting(false);
        return;
      }

      if (!signUpData.session) {
        setNotice("Đăng ký thành công. Vui lòng kiểm tra email để xác nhận tài khoản.");
        setSubmitting(false);
        return;
      }

      router.replace(CUSTOMER_DEFAULT_PATH);
      router.refresh();
      return;
    }

    const {
      data: { user },
      error: signInError,
    } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (signInError) {
      setError("Email hoặc mật khẩu không đúng.");
      setSubmitting(false);
      return;
    }

    let destination = nextPath;

    if (user) {
      const metadataRole = user.app_metadata?.role;
      const metadataSuperAdmin = Boolean(user.app_metadata?.is_super_admin);

      const { data: profile } = await supabase
        .from("profiles")
        .select("role, is_super_admin")
        .eq("id", user.id)
        .maybeSingle();

      if (
        metadataSuperAdmin ||
        metadataRole === "admin" ||
        profile?.is_super_admin ||
        profile?.role === "admin"
      ) {
        destination = "/admin";
      } else if (destination.startsWith("/admin")) {
        destination = CUSTOMER_DEFAULT_PATH;
      }
    }

    router.replace(destination);
    router.refresh();
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-emerald-50 via-stone-50 to-amber-50 px-6 py-16">
      <div className="mx-auto w-full max-w-md rounded-2xl border border-emerald-100 bg-white/90 p-8 shadow-xl shadow-emerald-900/10 backdrop-blur">
        <h1
          className="text-3xl font-bold text-emerald-900 tracking-tight"
          style={{ fontFamily: "var(--font-headline)" }}
        >
          {mode === "signin" ? "Đăng nhập" : "Tạo tài khoản"}
        </h1>
        <p className="mt-2 text-sm text-stone-600">
          Đăng nhập để tiếp tục mua sắm tại The Jade Narrative.
        </p>

        <div className="mt-6 grid grid-cols-2 rounded-lg border border-stone-200 p-1">
          <button
            type="button"
            onClick={() => {
              setMode("signin");
              setError(null);
              setNotice(null);
            }}
            className={`rounded-md px-3 py-2 text-sm font-semibold transition ${
              mode === "signin"
                ? "bg-emerald-700 text-white"
                : "text-stone-600 hover:bg-stone-100"
            }`}
          >
            Đăng nhập
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("signup");
              setError(null);
              setNotice(null);
            }}
            className={`rounded-md px-3 py-2 text-sm font-semibold transition ${
              mode === "signup"
                ? "bg-emerald-700 text-white"
                : "text-stone-600 hover:bg-stone-100"
            }`}
          >
            Tạo tài khoản
          </button>
        </div>

        <form className="mt-8 space-y-4" onSubmit={onSubmit}>
          {mode === "signup" && (
            <>
              <label className="block text-sm text-stone-700">
                Họ và tên
                <input
                  type="text"
                  required
                  autoComplete="name"
                  className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2 text-sm outline-none transition focus:border-emerald-500"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                />
              </label>

              <label className="block text-sm text-stone-700">
                Số điện thoại
                <input
                  type="tel"
                  required
                  inputMode="tel"
                  autoComplete="tel"
                  className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2 text-sm outline-none transition focus:border-emerald-500"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </label>
            </>
          )}

          <label className="block text-sm text-stone-700">
            Email
            <input
              type="email"
              required
              autoComplete="email"
              className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2 text-sm outline-none transition focus:border-emerald-500"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </label>

          <label className="block text-sm text-stone-700">
            Mật khẩu
            <input
              type="password"
              required
              autoComplete="current-password"
              className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2 text-sm outline-none transition focus:border-emerald-500"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </label>

          {error && (
            <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
              {error}
            </p>
          )}

          {notice && (
            <p className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
              {notice}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-lg bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting
              ? mode === "signin"
                ? "Đang đăng nhập..."
                : "Đang tạo tài khoản..."
              : mode === "signin"
                ? "Đăng nhập"
                : "Tạo tài khoản"}
          </button>
        </form>
      </div>
    </main>
  );
}
