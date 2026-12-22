"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Compass,
  Eye,
  Sparkles,
} from "lucide-react";

interface RecommendationResult {
  character: {
    id: string;
    name: string;
    tagline: string;
    description: string;
    avatarUrl: string;
    appearanceStyle: string;
    personalityTraits: string[];
    interests: string[];
    energy: string;
    communicationStyle: string;
  };
  score: number;
  scoreBreakdown: {
    desiredPersonality: number;
    communicationStyle: number;
    emotionalConnection: number;
    characterEnergy: number;
    interests: number;
    appearancePreference: number;
    conversationFrequency: number;
  };
  matchReasons: string[];
  sharedInterests: string[];
  personalityCompatibility: string;
  communicationCompatibility: string;
  conversationExpectations: string;
}

export default function ResultsPage() {
  const router = useRouter();
  const [recommendations, setRecommendations] = useState<RecommendationResult[]>(
    [],
  );
  const [loading, setLoading] = useState(true);
  const [hasAnswered, setHasAnswered] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/discover/results")
      .then((res) => {
        if (!res.ok) throw new Error("Failed to load recommendations");
        return res.json();
      })
      .then((data) => {
        setRecommendations(data.recommendations || []);
        setHasAnswered(data.hasAnswered ?? false);
      })
      .catch((err) => {
        setError(err instanceof Error ? err.message : "Unable to load matches");
      })
      .finally(() => setLoading(false));
  }, []);

  const handleRetake = () => {
    router.push("/discover/questions");
  };

  const handleChoose = async (characterId: string) => {
    try {
      const res = await fetch("/api/discover/select", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ characterId }),
      });
      if (!res.ok) throw new Error("Failed to select companion");
      router.push(`/app/characters/${characterId}`);
    } catch {
      setError("Unable to select companion. Please try again.");
    }
  };

  const handlePreview = (characterId: string) => {
    router.push(`/app/characters/${characterId}`);
  };

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#090405] text-[#F5E9E5]">
        <div className="flex h-12 w-12 items-center justify-center rounded-full border border-[#C9A46A]/30 bg-[#21080C]/80 animate-pulse">
          <Sparkles className="h-5 w-5 text-[#C9A46A]" />
        </div>
        <p className="mt-4 font-serif text-sm tracking-widest text-[#BFA8A8] uppercase">
          Finding your matches…
        </p>
      </div>
    );
  }

  if (!hasAnswered && recommendations.length === 0) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#090405] text-[#F5E9E5] px-6">
        <div className="text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-full border border-[#C9A46A]/30 bg-[#21080C]/80 mx-auto mb-6">
            <Compass className="h-8 w-8 text-[#C9A46A]" />
          </div>
          <h2 className="font-serif text-3xl font-light text-[#F5E9E5] mb-2">
            No Discovery Yet
          </h2>
          <p className="text-sm text-[#BFA8A8] max-w-xs mx-auto">
            Complete the questionnaire to receive personalized companion matches.
          </p>
          <button
            onClick={() => router.push("/discover/questions")}
            className="mt-8 inline-flex items-center gap-2 rounded-full border border-[#C9A46A]/60 bg-gradient-to-r from-[#21080C] via-[#6E0717] to-[#21080C] px-6 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#F5E9E5] hover:border-[#C9A46A] transition-colors touch-manipulation"
          >
            <ArrowRight className="h-3.5 w-3.5" />
            <span>Begin Questionnaire</span>
          </button>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#090405] text-[#F5E9E5] px-6">
        <div className="text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-full border border-rose-900/60 bg-rose-950/40 mx-auto mb-6">
            <span className="h-8 w-8 text-rose-400">⚠</span>
          </div>
          <h2 className="font-serif text-3xl font-light text-[#F5E9E5] mb-2">
            Something Went Wrong
          </h2>
          <p className="text-sm text-[#BFA8A8] max-w-xs mx-auto mb-6">
            {error || "Unable to load your matches."}
          </p>
          <button
            onClick={() => router.push("/discover/questions")}
            className="inline-flex items-center gap-2 rounded-full border border-[#C9A46A]/60 bg-gradient-to-r from-[#21080C] via-[#6E0717] to-[#21080C] px-6 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#F5E9E5] hover:border-[#C9A46A] transition-colors touch-manipulation"
          >
            <ArrowRight className="h-3.5 w-3.5" />
            <span>Try Again</span>
          </button>
        </div>
      </div>
    );
  }

  const topMatch = recommendations[0];
  const alternatives = recommendations.slice(1);

  return (
    <div className="relative min-h-screen bg-[#090405] text-[#F5E9E5] overflow-x-hidden selection:bg-[#6E0717] selection:text-[#F5E9E5]">
      <div className="pointer-events-none absolute -right-20 -top-20 h-80 w-80 rounded-full bg-[#6E0717]/15 blur-3xl" />
      <div className="pointer-events-none absolute -left-20 -bottom-20 h-72 w-72 rounded-full bg-[#C9A46A]/10 blur-3xl" />

      <div className="relative z-10 max-w-6xl mx-auto px-6 py-8 sm:py-12">
        <nav className="flex justify-between items-center mb-10">
          <button
            onClick={() => router.push("/discover/questions")}
            className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-[#BFA8A8] hover:text-[#F5E9E5] transition-colors touch-manipulation"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Edit Answers</span>
          </button>
          <button
            onClick={handleRetake}
            className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-[#BFA8A8] hover:text-[#F5E9E5] transition-colors touch-manipulation"
          >
            <Compass className="h-3.5 w-3.5" />
            <span>Retake Quiz</span>
          </button>
        </nav>

        <div className="mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-[#C9A46A]/30 bg-[#21080C]/50 text-[11px] font-medium uppercase tracking-[0.2em] text-[#C9A46A]">
            <Sparkles className="h-3 w-3" />
            <span>Your Personalized Matches</span>
          </div>
          <h1 className="mt-3 font-serif text-4xl sm:text-5xl font-light text-[#F5E9E5] tracking-tight">
            Companions Chosen for You
          </h1>
          <p className="mt-3 text-sm font-light text-[#BFA8A8] leading-relaxed max-w-lg">
            Based on your answers, here are the top {recommendations.length}
            companions ranked by compatibility. Choose the one that feels right.
          </p>
        </div>

        {topMatch && (
          <section className="mb-12 relative rounded-3xl border border-[#C9A46A]/40 bg-gradient-to-b from-[#120507] via-[#0E0406] to-[#090405] p-6 sm:p-10 shadow-[0_24px_80px_rgba(110,7,23,0.4)] overflow-hidden">
            <div className="pointer-events-none absolute top-0 right-0 -mt-4 -mr-4 h-48 w-48 rounded-full bg-[#C9A46A]/10 blur-[80px]" />
            <div className="flex flex-col lg:flex-row lg:items-start gap-8">
              <div className="lg:w-1/3">
                <div className="relative h-64 sm:h-80 rounded-3xl border border-[#430D15]/60 bg-[#120507] overflow-hidden group">
                  <img
                    src={topMatch.character.avatarUrl}
                    alt={topMatch.character.name}
                    className="h-full w-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#090405] via-[#090405]/40 via-30% to-transparent" />
                  <div className="absolute bottom-0 left-0 right-0 p-6">
                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border border-emerald-800/80 bg-emerald-950/80 text-emerald-300 text-[10px] font-medium">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                        <span>Top Match</span>
                      </span>
                      <span className="text-xs text-[#F5E9E5]">{topMatch.score}% Compatible</span>
                    </div>
                  </div>
                </div>
                <div className="mt-6 space-y-4">
                  <h3 className="font-serif text-3xl sm:text-4xl font-light text-[#F5E9E5]">
                    {topMatch.character.name}
                  </h3>
                  <p className="text-[#C9A46A] font-serif text-lg font-light italic">
                    "{topMatch.character.tagline}"
                  </p>
                  <p className="text-sm text-[#BFA8A8] leading-relaxed">
                    {topMatch.character.description}
                  </p>
                  <div className="flex flex-wrap gap-2 pt-4">
                    {topMatch.character.personalityTraits?.slice(0, 4).map((t) => (
                      <span key={t} className="rounded-full border border-[#430D15]/60 bg-[#21080C]/70 px-3 py-1 text-[11px] text-[#E0CECE] font-light">
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="lg:w-2/3 space-y-6">
                <div className="space-y-3">
                  <h4 className="text-xs font-serif uppercase tracking-[0.2em] text-[#C9A46A] font-medium">
                    Why This Matches You
                  </h4>
                  <ul className="space-y-2">
                    {topMatch.matchReasons.map((reason, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-[#F5E9E5]/90 leading-relaxed">
                        <Check className="h-4 w-4 shrink-0 text-[#C9A46A] mt-[2px]" />
                        <span>{reason}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 border-t border-[#430D15]/40 pt-6">
                  <div>
                    <h5 className="text-xs uppercase tracking-[0.16em] text-[#BFA8A8]/70 font-medium mb-2">
                      Personality Compatibility
                    </h5>
                    <p className="text-sm text-[#F5E9E5] leading-relaxed">
                      {topMatch.personalityCompatibility}
                    </p>
                  </div>
                  <div>
                    <h5 className="text-xs uppercase tracking-[0.16em] text-[#BFA8A8]/70 font-medium mb-2">
                      Communication Style
                    </h5>
                    <p className="text-sm text-[#F5E9E5] leading-relaxed">
                      {topMatch.communicationCompatibility}
                    </p>
                  </div>
                  <div className="sm:col-span-2">
                    <h5 className="text-xs uppercase tracking-[0.16em] text-[#BFA8A8]/70 font-medium mb-2">
                      What to Expect
                    </h5>
                    <p className="text-sm text-[#F5E9E5] leading-relaxed">
                      {topMatch.conversationExpectations}
                    </p>
                  </div>
                </div>

                {topMatch.sharedInterests.length > 0 && (
                  <div className="border-t border-[#430D15]/40 pt-6">
                    <h5 className="text-xs uppercase tracking-[0.16em] text-[#BFA8A8]/70 font-medium mb-3">
                      Shared Interests
                    </h5>
                    <div className="flex flex-wrap gap-2">
                      {topMatch.sharedInterests.map((interest) => (
                        <span
                          key={interest}
                          className="rounded-full border border-[#C9A46A]/30 bg-[#21080C]/80 px-3 py-1 text-[11px] text-[#C9A46A] font-light"
                        >
                          {interest}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                <div className="pt-6 flex gap-3">
                  <button
                    onClick={() => handlePreview(topMatch.character.id)}
                    className="flex-1 flex items-center justify-center gap-2 rounded-xl border border-[#C9A46A]/60 bg-[#120507] px-5 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-[#F5E9E5] hover:border-[#C9A46A] hover:shadow-[0_0_15px_rgba(201,164,106,0.2)] transition-colors touch-manipulation"
                  >
                    <Eye className="h-4 w-4" />
                    <span>Preview Companion</span>
                  </button>
                  <button
                    onClick={() => handleChoose(topMatch.character.id)}
                    className="flex-1 flex items-center justify-center gap-2 rounded-xl border border-[#C9A46A]/60 bg-gradient-to-r from-[#21080C] via-[#6E0717] to-[#21080C] px-5 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-[#F5E9E5] hover:border-[#C9A46A] hover:shadow-[0_0_20px_rgba(110,7,23,0.4)] transition-all touch-manipulation"
                  >
                    <Check className="h-4 w-4" />
                    <span>Choose This Companion</span>
                  </button>
                </div>
              </div>
            </div>
          </section>
        )}

        {alternatives.length > 0 && (
          <section>
            <div className="flex items-baseline justify-between mb-6">
              <div>
                <h2 className="font-serif text-2xl sm:text-3xl font-light text-[#F5E9E5]">
                  Other Great Matches
                </h2>
                <p className="text-xs text-[#BFA8A8]/70">
                  {alternatives.length} more companions that fit your preferences
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {alternatives.map((rec) => (
                <div
                  key={rec.character.id}
                  className="rounded-2xl border border-[#430D15]/60 p-5 bg-[#120507] transition-all duration-300 hover:border-[#C9A46A]/40 hover:shadow-[0_16px_50px_rgba(9,4,5,0.5)]"
                >
                  <div className="relative h-48 rounded-2xl border border-[#430D15]/40 bg-[#090405] overflow-hidden mb-4 group">
                    <img
                      src={rec.character.avatarUrl}
                      alt={rec.character.name}
                      className="h-full w-full object-cover object-top group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#090405] via-[#090405]/40 via-30% to-transparent" />
                    <div className="absolute top-3 left-3 right-3 flex justify-between">
                      <span className="text-[10px] uppercase tracking-wider text-[#BFA8A8]/60 font-medium">
                        {rec.score}% Match
                      </span>
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full border border-[#430D15] bg-[#090405]/80 text-[10px] text-[#C9A46A]">
                        <span className="h-1 w-1 rounded-full bg-[#C9A46A]" />
                        {rec.character.appearanceStyle}
                      </span>
                    </div>
                  </div>
                  <h3 className="font-serif text-xl font-light text-[#F5E9E5] mb-1">
                    {rec.character.name}
                  </h3>
                  <p className="text-[#C9A46A] text-xs font-light italic mb-3">
                    "{rec.character.tagline}"
                  </p>
                  <p className="text-xs text-[#BFA8A8] line-clamp-2 mb-4">
                    {rec.character.description}
                  </p>
                  <div className="flex flex-wrap gap-1.5 mb-4">
                    {rec.character.interests?.slice(0, 3).map((i) => (
                      <span
                        key={i}
                        className="rounded-full border border-[#430D15]/40 bg-[#090405]/40 px-2 py-0.5 text-[10px] text-[#BFA8A8]/70"
                      >
                        {i}
                      </span>
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => handlePreview(rec.character.id)}
                      className="flex-1 flex items-center justify-center gap-1 rounded-xl border border-[#430D15]/50 bg-[#090405]/60 px-3 py-2 text-[10px] text-[#BFA8A8] hover:text-[#F5E9E5] hover:border-[#C9A46A]/50 transition-colors touch-manipulation"
                    >
                      <Eye className="h-3 w-3" />
                      <span>Preview</span>
                    </button>
                    <button
                      onClick={() => handleChoose(rec.character.id)}
                      className="flex-1 flex items-center justify-center gap-1 rounded-xl border border-[#C9A46A]/60 bg-[#21080C]/60 px-3 py-2 text-[10px] font-medium text-[#F5E9E5] hover:border-[#C9A46A] hover:bg-[#21080C] transition-colors touch-manipulation"
                    >
                      <Check className="h-3 w-3" />
                      <span>Choose</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
