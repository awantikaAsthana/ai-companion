"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Sparkles,
  User,
  Trash2,
  Compass,
  Clock,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";

interface DiscoveryProfile {
  selectedCharacterId: string | null;
  questionnaireResponses: Record<string, unknown>;
  selectedCharacter?: {
    id: string;
    name: string;
    systemPrompt: string;
  } | null;
}

export default function CompanionSettingsPage() {
  const [profile, setProfile] = useState<DiscoveryProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [removing, setRemoving] = useState(false);

  useEffect(() => {
    fetch("/api/discover/profile", {
      headers: { Accept: "application/json" },
    })
      .then((res) => {
        if (!res.ok) throw new Error("Unable to load profile");
        return res.json();
      })
      .then((data: DiscoveryProfile) => {
        setProfile(data);
        setLoading(false);
      })
      .catch(() => {
        setLoading(false);
      });
  }, []);

  async function handleRemove() {
    if (!profile?.selectedCharacterId) return;
    setRemoving(true);
    try {
      const res = await fetch("/api/discover/select", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ characterId: profile.selectedCharacterId }),
      });
      if (!res.ok) {
        throw new Error("Failed to remove companion");
      }
      setProfile((p) => (p ? { ...p, selectedCharacterId: null } : null));
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to remove companion");
    } finally {
      setRemoving(false);
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center text-[#F5E9E5]">
        <span className="font-serif text-3xl text-[#C9A46A] animate-pulse">✦</span>
        <p className="mt-4 font-serif text-sm tracking-widest text-[#BFA8A8] uppercase">
          Loading Companion…
        </p>
      </div>
    );
  }

  const hasCompanion = Boolean(profile?.selectedCharacterId);
  const selected = profile?.selectedCharacter ?? null;
  const hasAnswered = profile
    ? Object.values(profile.questionnaireResponses).some(
        (v) => Array.isArray(v) && v.length > 0,
      )
    : false;

  return (
    <div className="space-y-8 pb-16">
      <div className="flex items-center justify-between">
        <div>
          <span className="text-xs uppercase tracking-[0.24em] text-[#C9A46A] font-medium">
            Companion Settings
          </span>
          <h1 className="mt-1 font-serif text-3xl font-light text-[#F5E9E5]">
            Your Selected Companion
          </h1>
        </div>
        <Link
          href="/discover"
          className="inline-flex items-center gap-2 rounded-full border border-[#C9A46A]/60 bg-gradient-to-r from-[#21080C] via-[#6E0717] to-[#21080C] px-5 py-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#F5E9E5] hover:border-[#C9A46A]"
        >
          <Compass className="h-3.5 w-3.5" />
          <span>Explore Discovery</span>
        </Link>
      </div>

      {!hasCompanion && (
        <div className="rounded-3xl border border-[#430D15]/70 bg-[#120507] p-8 sm:p-12 text-center">
          <div className="inline-flex h-16 w-16 items-center justify-center rounded-full border border-[#C9A46A]/20 bg-[#21080C]/40 mb-4 text-[#C9A46A]">
            <User className="h-8 w-8" />
          </div>
          <h2 className="font-serif text-2xl font-light text-[#F5E9E5] mb-2">
            No Companion Selected
          </h2>
          <p className="text-sm text-[#BFA8A8] leading-relaxed max-w-sm mx-auto mb-6">
            You haven't chosen a companion yet. Take the discovery questionnaire
            to find your ideal match, or browse the discovery realm directly.
          </p>
          {!hasAnswered && (
            <Link
              href="/discover/questions"
              className="inline-flex items-center gap-2 rounded-full border border-[#C9A46A]/60 bg-gradient-to-r from-[#21080C] via-[#6E0717] to-[#21080C] px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#F5E9E5] hover:border-[#C9A46A] hover:shadow-[0_0_25px_rgba(110,7,23,0.4)]"
            >
              <Sparkles className="h-4 w-4" />
              <span>Take the Questionnaire</span>
            </Link>
          )}
          {hasAnswered && (
            <Link
              href="/discover/results"
              className="inline-flex items-center gap-2 rounded-full border border-[#C9A46A]/60 bg-gradient-to-r from-[#21080C] via-[#6E0717] to-[#21080C] px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#F5E9E5] hover:border-[#C9A46A] hover:shadow-[0_0_25px_rgba(110,7,23,0.4)]"
            >
              <ArrowRight className="h-4 w-4" />
              <span>View Your Matches</span>
            </Link>
          )}
        </div>
      )}

      {hasCompanion && selected && (
        <div className="rounded-3xl border border-[#430D15]/70 bg-[#120507] p-8 sm:p-12">
          <div className="flex items-center gap-5 mb-6">
            <div className="relative overflow-hidden rounded-2xl bg-[#21080C] aspect-square">
              <span className="absolute inset-0 flex items-center justify-center text-6xl text-[#C9A46A]/20">
                ✦
              </span>
            </div>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="inline-flex h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-xs font-medium text-[#F5E9E5]">
                  {selected.name}
                </span>
              </div>
              <p className="text-sm text-[#BFA8A8] font-light">
                Your active companion
              </p>
            </div>
          </div>

          <div className="space-y-4 pt-4 border-t border-[#430D15]/50">
            <div className="flex items-center justify-between">
              <span className="text-xs uppercase tracking-[0.16em] text-[#BFA8A8]">
                Questionnaire Status
              </span>
              <span className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs backdrop-blur-md ${
                hasAnswered
                  ? "border-emerald-800/80 bg-emerald-950/80 text-emerald-300"
                  : "border-rose-900/60 bg-rose-950/30 text-rose-300"
              }`}>
                {hasAnswered ? (
                  <>
                    <CheckCircle2 className="h-3 w-3" />
                    <span>Complete</span>
                  </>
                ) : (
                  <>
                    <AlertCircle className="h-3 w-3" />
                    <span>Incomplete</span>
                  </>
                )}
              </span>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-xs uppercase tracking-[0.16em] text-[#BFA8A8]">
                Memory Message Limit
              </span>
              <span className="text-xs text-[#F5E9E5] font-light">
                20 recent messages
              </span>
            </div>
          </div>

          <div className="mt-8 flex items-center gap-3">
            <Link
              href={`/app/characters/${selected.id}`}
              className="flex-1 inline-flex items-center justify-center gap-2 rounded-full border border-[#C9A46A]/60 bg-gradient-to-r from-[#21080C] via-[#6E0717] to-[#21080C] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#F5E9E5] hover:border-[#C9A46A]"
            >
              <ArrowRight className="h-3.5 w-3.5" />
              <span>View Profile</span>
            </Link>
            <button
              onClick={handleRemove}
              disabled={removing}
              className="inline-flex items-center gap-2 rounded-full border border-rose-900/60 bg-rose-950/20 px-5 py-2.5 text-xs font-semibold text-rose-300 hover:bg-rose-900/40 hover:border-rose-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {removing ? (
                <span className="flex items-center gap-1">Removing…</span>
              ) : (
                <>
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Remove Companion</span>
                </>
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
