import Link from "next/link";
import { ArrowRight, Sparkles, Compass, Users } from "lucide-react";

export default function DiscoveryLandingPage() {
  return (
    <div className="relative min-h-screen bg-[#090405] text-[#F5E9E5] overflow-x-hidden selection:bg-[#6E0717] selection:text-[#F5E9E5]">
      <div className="pointer-events-none absolute -right-30 -top-30 h-[500px] w-[500px] rounded-full bg-[#6E0717]/15 blur-[120px]" />
      <div className="pointer-events-none absolute -left-30 -bottom-30 h-[500px] w-[500px] rounded-full bg-[#C9A46A]/10 blur-[120px]" />

      <div className="relative z-10 max-w-7xl mx-auto px-6 py-12 sm:py-20 lg:py-24">
        <nav className="flex items-center justify-between mb-12 sm:mb-16">
          <Link
            href="/"
            className="flex items-center gap-2 text-[#C9A46A] hover:text-[#E8D0C5] transition-colors"
          >
            <Sparkles className="h-5 w-5" />
            <span className="font-serif text-xl font-light tracking-wide">Ecstasy</span>
          </Link>
          <Link
            href="/app"
            className="text-xs font-medium uppercase tracking-wider text-[#BFA8A8] hover:text-[#F5E9E5] transition-colors"
          >
            Return to Sanctuary
          </Link>
        </nav>

        <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          <div className="space-y-8">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-[#C9A46A]/30 bg-[#21080C]/50 text-[11px] font-medium uppercase tracking-[0.2em] text-[#C9A46A]">
              <span className="h-2 w-2 rounded-full bg-[#C9A46A] animate-pulse" />
              <span>Discovery Experience</span>
            </div>

            <h1 className="font-serif text-5xl sm:text-6xl lg:text-7xl font-light text-[#F5E9E5] tracking-tight leading-tight">
              Find Your <br />
              <span className="text-[#C9A46A]">Perfect Companion</span>
            </h1>

            <p className="text-lg sm:text-xl font-light text-[#BFA8A8] leading-relaxed max-w-lg">
              Answer a few questions about yourself and the kind of connection
              you&rsquo;re looking for. We&rsquo;ll recommend the companions most
              aligned with your personality, communication style, and emotional
              needs.
            </p>

            <div className="space-y-4 pt-4">
              <div className="flex items-center gap-3">
                <Compass className="h-5 w-5 text-[#C9A46A] shrink-0" />
                <span className="text-sm font-light text-[#F5E9E5]">
                  Personalized matching based on your answers
                </span>
              </div>
              <div className="flex items-center gap-3">
                <Users className="h-5 w-5 text-[#C9A46A] shrink-0" />
                <span className="text-sm font-light text-[#F5E9E5]">
                  Top 3 companions ranked by compatibility
                </span>
              </div>
              <div className="flex items-center gap-3">
                <Sparkles className="h-5 w-5 text-[#C9A46A] shrink-0" />
                <span className="text-sm font-light text-[#F5E9E5]">
                  Preview conversations before you choose
                </span>
              </div>
            </div>

            <Link
              href="/discover/questions"
              className="inline-flex items-center justify-center gap-2 w-full sm:w-auto min-h-[52px] rounded-full border border-[#C9A46A]/60 bg-gradient-to-r from-[#21080C] via-[#6E0717] to-[#21080C] px-8 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-[#F5E9E5] transition-all duration-300 hover:border-[#C9A46A] hover:shadow-[0_0_25px_rgba(201,164,106,0.4)] touch-manipulation"
            >
              <span>Begin Discovery</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>

          <div className="relative hidden lg:block">
            <div className="relative rounded-3xl border border-[#430D15]/70 bg-[#120507] p-1 sm:p-1.5 shadow-[0_24px_80px_rgba(9,4,5,0.9)] overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-b from-[#090405]/90 via-[#090405]/40 to-transparent" />
              <div className="relative z-10 grid grid-cols-2 gap-4 p-6">
                {[
                  {
                    name: "Elena",
                    role: "The Comforter",
                    color: "text-[#C9A46A]",
                    bg: "bg-[#21080C]/40",
                  },
                  {
                    name: "Julian",
                    role: "The Intellectual",
                    color: "text-[#BFA8A8]",
                    bg: "bg-[#120507]/60",
                  },
                  {
                    name: "Maya",
                    role: "The Playful One",
                    color: "text-[#F5E9E5]",
                    bg: "bg-[#6E0717]/30",
                  },
                  {
                    name: "Clara",
                    role: "The Romantic",
                    color: "text-[#E8D0C5]",
                    bg: "bg-[#21080C]/50",
                  },
                ].map((c, i) => (
                  <div key={i} className="rounded-xl border border-[#430D15]/50 bg-[#090405]/60 p-4 overflow-hidden group">
                    <div className="h-24 w-24 rounded-2xl border border-[#430D15]/40 bg-[#090405] mb-3 flex items-center justify-center group-hover:scale-105 transition-transform duration-300">
                      <span className="text-2xl">{i === 0 ? "✦" : i === 1 ? "◆" : i === 2 ? "★" : "✧"}</span>
                    </div>
                    <h3 className={`font-serif text-base font-light ${c.color} mb-1`}>{c.name}</h3>
                    <p className="text-[10px] font-light text-[#BFA8A8]/70">{c.role}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
