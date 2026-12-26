"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, KeyRound, Lock, ShieldCheck } from "lucide-react";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("ahmednedal25@gmail.com");
  const [password, setPassword] = useState("");
  const [mode, setMode] = useState<"supabase" | "local">("local");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/admin/auth")
      .then((r) => r.json())
      .then((data) => {
        if (data?.mode) setMode(data.mode);
        if (data?.authenticated) router.replace("/admin");
      })
      .catch(() => {});
  }, [router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.error || "Sign-in failed.");
      }
      router.push("/admin");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Authentication error.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid min-h-screen grid-cols-1 bg-white lg:grid-cols-12">
      {/* Left Branded Emerald Panel */}
      <div className="pm-emerald-gradient relative hidden flex-col justify-between overflow-hidden p-12 text-white lg:col-span-5 lg:flex">
        <div
          aria-hidden
          className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-[#b08831]/15 blur-3xl"
        />
        <Link href="/" className="inline-flex items-center gap-2 text-xs font-bold text-white/75 hover:text-[#e2c069]">
          <ArrowLeft className="h-4 w-4" />
          Back to Public Showroom
        </Link>

        <div>
          <img
            src="/images/prince-motors-logo-light.png"
            alt="Prince Motors Crown Logo"
            className="h-24 w-auto object-contain"
          />
          <span className="mt-6 inline-block rounded-full border border-[#b08831]/55 bg-white/10 px-3.5 py-1 text-[10.5px] font-bold tracking-[0.18em] text-[#e2c069] uppercase">
            Dealer Operating System
          </span>
          <h1 className="mt-3 font-serif text-4xl font-bold leading-tight">
            Prince Motors Owner Admin Studio
          </h1>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-white/80">
            Add or remove vehicles, adjust showroom pricing live, upload vehicle photography, edit website copy &amp; hours, and respond to incoming GTA leads.
          </p>
        </div>

        <div className="flex items-center gap-2.5 text-xs text-white/75">
          <ShieldCheck className="h-4 w-4 text-[#e2c069]" />
          <span>Role-Protected Access • Supabase Auth &amp; Strict RLS Ready</span>
        </div>
      </div>

      {/* Right Crisp White Login Form */}
      <div className="flex flex-col items-center justify-center px-6 py-12 lg:col-span-7">
        <div className="w-full max-w-md">
          <div className="mb-8 text-center lg:hidden">
            <img
              src="/images/prince-motors-logo.png"
              alt="Prince Motors Logo"
              className="mx-auto h-16 w-auto object-contain"
            />
          </div>

          <div className="rounded-3xl border border-[#e1e8e3] bg-white p-8 shadow-[0_22px_60px_rgba(2,48,22,0.08)]">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold tracking-[0.16em] text-[#b08831] uppercase">
                <Lock className="h-3.5 w-3.5" />
                Owner Authentication
              </span>
              <span className="rounded-full bg-[#f7f9f7] px-2.5 py-0.5 text-[10.5px] font-bold text-[#023016] ring-1 ring-[#e1e8e3]">
                {mode === "supabase" ? "Supabase Auth" : "Local Studio Mode"}
              </span>
            </div>

            <h2 className="mt-2 font-serif text-3xl font-bold text-[#023016]">
              Sign In to Admin Studio
            </h2>
            <p className="mt-1 text-sm text-[#6b7d72]">
              Manage inventory, pricing, site settings, and customer leads.
            </p>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#023016] uppercase">
                  Owner Email
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="ahmednedal25@gmail.com"
                  className="mt-1.5 w-full rounded-xl border border-[#e1e8e3] bg-[#f7f9f7] px-4 py-3 text-sm font-medium text-[#023016] outline-none focus:border-[#b08831] focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#023016] uppercase">
                  Password
                </label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter owner password"
                  className="mt-1.5 w-full rounded-xl border border-[#e1e8e3] bg-[#f7f9f7] px-4 py-3 text-sm font-medium text-[#023016] outline-none focus:border-[#b08831] focus:bg-white"
                />
              </div>

              {error ? (
                <p className="rounded-xl bg-red-50 px-4 py-2.5 text-xs font-semibold text-red-700">
                  {error}
                </p>
              ) : null}

              <button
                type="submit"
                disabled={loading}
                className="pm-gold-shimmer inline-flex w-full items-center justify-center gap-2 rounded-xl px-6 py-3.5 text-sm font-extrabold text-white shadow-[0_10px_24px_rgba(176,136,49,0.34)] disabled:opacity-60"
              >
                <KeyRound className="h-4 w-4" />
                {loading ? "Signing In..." : "Enter Owner Admin Studio"}
              </button>
            </form>

            {mode === "local" ? (
              <div className="mt-6 rounded-2xl border border-[#b08831]/35 bg-[#fbf6e9] p-4 text-xs leading-relaxed text-[#023016]">
                <p className="font-bold">Local Studio Preview Credentials:</p>
                <p className="mt-1 text-[#43574b]">
                  Email: <code className="font-bold text-[#023016]">ahmednedal25@gmail.com</code>
                  <br />
                  Password: <code className="font-bold text-[#023016]">PrinceAdmin2026!</code>
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setEmail("ahmednedal25@gmail.com");
                    setPassword("PrinceAdmin2026!");
                  }}
                  className="mt-2.5 rounded-full bg-[#023016] px-3.5 py-1.5 text-[11px] font-bold text-[#e2c069] hover:bg-[#064b24]"
                >
                  Auto-Fill Owner Credentials
                </button>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
