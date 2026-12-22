"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Sparkles, LogOut, ArrowLeft, Settings } from "lucide-react";

interface User {
  id: string;
  email: string;
  name: string | null;
}

export default function SettingsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((res) => {
        if (!res.ok) throw new Error("unauthenticated");
        return res.json();
      })
      .then((data: { user: User }) => setUser(data.user))
      .catch(() => router.replace("/login"));
  }, [router]);

  useEffect(() => {
    if (user) setLoading(false);
  }, [user]);

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } finally {
      router.replace("/login");
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center bg-[#090405] text-[#F5E9E5]">
        <div className="relative flex h-12 w-12 items-center justify-center">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#C9A46A]/20" />
          <span className="font-serif text-2xl text-[#C9A46A]">✦</span>
        </div>
        <p className="mt-4 font-serif text-sm tracking-widest text-[#BFA8A8] uppercase">
          Entering Settings…
        </p>
      </div>
    );
  }

  return (
    <div className="relative min-h-dvh bg-[#090405] text-[#F5E9E5]">
      <div className="pointer-events-none fixed inset-0 -z-10 bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(110,7,23,0.15),rgba(9,4,5,0))]" />

      <header className="sticky top-0 z-40 flex items-center justify-between border-b border-[#430D15]/40 bg-[#090405]/80 px-4 py-3 sm:px-8 backdrop-blur-md">
        <Link
          href="/app"
          className="group inline-flex items-center gap-2.5 transition-opacity hover:opacity-90"
        >
          <ArrowLeft className="h-4 w-4" />
          <span className="font-serif text-lg tracking-[0.2em] uppercase font-light text-[#F5E9E5]">
            Return to Sanctuary
          </span>
        </Link>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 rounded-full border border-[#430D15]/60 bg-[#120507]/80 px-3 py-1 text-xs text-[#BFA8A8]">
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#C9A46A]" />
            <span className="font-medium text-[#F5E9E5]">
              {user?.name ?? user?.email?.split("@")[0]}
            </span>
          </div>

          <button
            onClick={handleLogout}
            disabled={loggingOut}
            className="flex items-center gap-1.5 rounded-full border border-[#430D15]/60 bg-[#120507]/60 px-3 py-1.5 text-xs text-[#BFA8A8] transition-all duration-200 hover:border-[#6E0717] hover:bg-[#21080C] hover:text-[#F5E9E5] disabled:cursor-not-allowed disabled:opacity-50"
            title="Log out"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">
              {loggingOut ? "Leaving…" : "Log out"}
            </span>
          </button>
        </div>
      </header>

      <main className="px-4 py-6 sm:px-8 sm:py-10 max-w-2xl mx-auto">{children}</main>
    </div>
  );
}
