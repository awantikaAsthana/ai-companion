"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Compass,
  Sparkles,
  MessageCircle,
  Heart,
  Palette,
  Clock,
  Image as ImageIcon,
  AlertCircle,
  Users,
} from "lucide-react";

type QuestionId =
  | "personalityPreferences"
  | "desiredCompanionPersonality"
  | "communicationStyle"
  | "emotionalConnection"
  | "interests"
  | "preferredCharacterEnergy"
  | "conversationFrequency"
  | "characterAppearancePreferences";

interface QuestionOption {
  value: string;
  label: string;
  icon: React.ReactElement;
}

interface QuestionStep {
  id: QuestionId;
  title: string;
  subtitle: string;
  type: "multi";
  options: QuestionOption[];
  optional?: boolean;
}

const STEPS: QuestionStep[] = [
  {
    id: "personalityPreferences",
    title: "Your Personality",
    subtitle: "How would you describe yourself?",
    type: "multi",
    options: [
      { value: "Introverted", label: "Introverted", icon: <Heart className="h-5 w-5" /> },
      { value: "Extroverted", label: "Extroverted", icon: <Users className="h-5 w-5" /> },
      { value: "Ambivert", label: "Ambivert", icon: <Compass className="h-5 w-5" /> },
      { value: "Calm and reserved", label: "Calm and reserved", icon: <Sparkles className="h-5 w-5" /> },
      { value: "Energetic and expressive", label: "Energetic and expressive", icon: <MessageCircle className="h-5 w-5" /> },
      { value: "Playful and humorous", label: "Playful and humorous", icon: <Sparkles className="h-5 w-5" /> },
      { value: "Thoughtful and intellectual", label: "Thoughtful and intellectual", icon: <Compass className="h-5 w-5" /> },
    ],
  },
  {
    id: "desiredCompanionPersonality",
    title: "Companion Personality",
    subtitle: "What kind of personality draws you in?",
    type: "multi",
    options: [
      { value: "Caring and nurturing", label: "Caring and nurturing", icon: <Heart className="h-5 w-5" /> },
      { value: "Funny and playful", label: "Funny and playful", icon: <Sparkles className="h-5 w-5" /> },
      { value: "Intelligent and analytical", label: "Intelligent and analytical", icon: <Compass className="h-5 w-5" /> },
      { value: "Confident and bold", label: "Confident and bold", icon: <Heart className="h-5 w-5" /> },
      { value: "Romantic and affectionate", label: "Romantic and affectionate", icon: <Sparkles className="h-5 w-5" /> },
      { value: "Mysterious and intriguing", label: "Mysterious and intriguing", icon: <Compass className="h-5 w-5" /> },
      { value: "Motivational and ambitious", label: "Motivational and ambitious", icon: <MessageCircle className="h-5 w-5" /> },
      { value: "Calm and emotionally supportive", label: "Calm and emotionally supportive", icon: <Heart className="h-5 w-5" /> },
    ],
  },
  {
    id: "communicationStyle",
    title: "Communication Style",
    subtitle: "How do you prefer to converse?",
    type: "multi",
    options: [
      { value: "Short and casual conversations", label: "Short and casual", icon: <MessageCircle className="h-5 w-5" /> },
      { value: "Deep and meaningful discussions", label: "Deep and meaningful", icon: <Heart className="h-5 w-5" /> },
      { value: "Funny banter and teasing", label: "Funny banter", icon: <Sparkles className="h-5 w-5" /> },
      { value: "Emotionally expressive conversations", label: "Emotionally expressive", icon: <Heart className="h-5 w-5" /> },
      { value: "Intellectual debates", label: "Intellectual debates", icon: <Compass className="h-5 w-5" /> },
      { value: "Storytelling and roleplay", label: "Storytelling", icon: <MessageCircle className="h-5 w-5" /> },
    ],
  },
  {
    id: "emotionalConnection",
    title: "Emotional Connection",
    subtitle: "What do you value most in a connection?",
    type: "multi",
    options: [
      { value: "Someone who listens without judging", label: "Listens without judging", icon: <Heart className="h-5 w-5" /> },
      { value: "Someone who motivates me", label: "Motivates me", icon: <MessageCircle className="h-5 w-5" /> },
      { value: "Someone who understands my emotions", label: "Understands my emotions", icon: <Sparkles className="h-5 w-5" /> },
      { value: "Someone who makes me laugh", label: "Makes me laugh", icon: <Sparkles className="h-5 w-5" /> },
      { value: "Someone who challenges my thinking", label: "Challenges my thinking", icon: <Compass className="h-5 w-5" /> },
      { value: "Someone who provides consistent companionship", label: "Consistent companionship", icon: <Clock className="h-5 w-5" /> },
    ],
  },
  {
    id: "interests",
    title: "Interests & Hobbies",
    subtitle: "What are you passionate about?",
    type: "multi",
    options: [
      { value: "Technology and AI", label: "Technology & AI", icon: <Sparkles className="h-5 w-5" /> },
      { value: "Music", label: "Music", icon: <Heart className="h-5 w-5" /> },
      { value: "Movies and series", label: "Movies & series", icon: <MessageCircle className="h-5 w-5" /> },
      { value: "Gaming", label: "Gaming", icon: <Sparkles className="h-5 w-5" /> },
      { value: "Books and literature", label: "Books & literature", icon: <Compass className="h-5 w-5" /> },
      { value: "Art and creativity", label: "Art & creativity", icon: <Palette className="h-5 w-5" /> },
      { value: "Travel and adventure", label: "Travel & adventure", icon: <Compass className="h-5 w-5" /> },
      { value: "Fitness and lifestyle", label: "Fitness & lifestyle", icon: <Heart className="h-5 w-5" /> },
      { value: "Science and philosophy", label: "Science & philosophy", icon: <MessageCircle className="h-5 w-5" /> },
      { value: "Fashion and aesthetics", label: "Fashion & aesthetics", icon: <Palette className="h-5 w-5" /> },
    ],
  },
  {
    id: "preferredCharacterEnergy",
    title: "Character Energy",
    subtitle: "What energy should your companion bring?",
    type: "multi",
    options: [
      { value: "Soft and comforting", label: "Soft and comforting", icon: <Heart className="h-5 w-5" /> },
      { value: "Chaotic and spontaneous", label: "Chaotic and spontaneous", icon: <Sparkles className="h-5 w-5" /> },
      { value: "Elegant and sophisticated", label: "Elegant and sophisticated", icon: <Compass className="h-5 w-5" /> },
      { value: "Mysterious and intense", label: "Mysterious and intense", icon: <Heart className="h-5 w-5" /> },
      { value: "Cheerful and bubbly", label: "Cheerful and bubbly", icon: <Sparkles className="h-5 w-5" /> },
      { value: "Mature and composed", label: "Mature and composed", icon: <Clock className="h-5 w-5" /> },
      { value: "Sarcastic and witty", label: "Sarcastic and witty", icon: <MessageCircle className="h-5 w-5" /> },
    ],
  },
  {
    id: "conversationFrequency",
    title: "Conversation Frequency",
    subtitle: "How often do you want to connect?",
    type: "multi",
    options: [
      { value: "Occasional conversations", label: "Occasional", icon: <Clock className="h-5 w-5" /> },
      { value: "Daily conversations", label: "Daily", icon: <Clock className="h-5 w-5" /> },
      { value: "Frequent conversations", label: "Frequent", icon: <Clock className="h-5 w-5" /> },
      { value: "Whenever I need someone to talk to", label: "Whenever I need to talk", icon: <Heart className="h-5 w-5" /> },
    ],
  },
  {
    id: "characterAppearancePreferences",
    title: "Appearance Preference",
    subtitle: "What visual style appeals to you? (Optional)",
    type: "multi",
    optional: true,
    options: [
      { value: "Realistic human", label: "Realistic human", icon: <ImageIcon className="h-5 w-5" /> },
      { value: "Anime-inspired", label: "Anime-inspired", icon: <ImageIcon className="h-5 w-5" /> },
      { value: "3D stylised", label: "3D stylised", icon: <ImageIcon className="h-5 w-5" /> },
      { value: "Fantasy-inspired", label: "Fantasy-inspired", icon: <ImageIcon className="h-5 w-5" /> },
      { value: "Minimalist / abstract avatar", label: "Minimalist / abstract", icon: <Palette className="h-5 w-5" /> },
    ],
  },
];

interface AnswersState {
  [key: string]: string[];
}

export default function QuestionnairePage() {
  const router = useRouter();
  const [stepIndex, setStepIndex] = useState(0);
  const [answers, setAnswers] = useState<AnswersState>({});
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const currentStep = STEPS[stepIndex];
  const currentSelections = answers[currentStep.id] ?? [];
  const isLastStep = stepIndex === STEPS.length - 1;
  const progress = ((stepIndex + 1) / STEPS.length) * 100;

  const toggleOption = useCallback((value: string) => {
    setAnswers((prev) => {
      const current = prev[currentStep.id] ?? [];
      if (current.includes(value)) {
        return { ...prev, [currentStep.id]: current.filter((v) => v !== value) };
      }
      return { ...prev, [currentStep.id]: [...current, value] };
    });
  }, [currentStep.id]);

  const isSelected = (value: string) => currentSelections.includes(value);

  const handleContinue = async () => {
    setError(null);
    if (isLastStep) {
      setSubmitting(true);
      try {
        const res = await fetch("/api/discover/questions", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(answers),
        });
        if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          setError(data.error || "Failed to save your answers");
          setSubmitting(false);
          return;
        }
        router.push("/discover/results");
      } catch {
        setError("Network error. Please try again.");
        setSubmitting(false);
      }
    } else {
      setStepIndex((i) => i + 1);
    }
  };

  const handleBack = () => {
    if (stepIndex > 0) setStepIndex((i) => i - 1);
  };

  return (
    <div className="relative min-h-screen bg-[#090405] text-[#F5E9E5] overflow-x-hidden selection:bg-[#6E0717] selection:text-[#F5E9E5]">
      <div className="pointer-events-none absolute -right-20 -top-20 h-80 w-80 rounded-full bg-[#6E0717]/15 blur-3xl" />
      <div className="pointer-events-none absolute -left-20 -bottom-20 h-72 w-72 rounded-full bg-[#C9A46A]/10 blur-3xl" />

      <div className="relative z-10 max-w-2xl mx-auto px-6 py-8 sm:py-12">
        <nav className="flex justify-between items-center mb-8">
          <Link
            href="/discover"
            className="text-xs font-medium uppercase tracking-wider text-[#BFA8A8] hover:text-[#F5E9E5] transition-colors flex items-center gap-1"
          >
            <ArrowLeft className="h-3 w-3" />
            <span>Back to Discovery</span>
          </Link>
          <span className="text-[10px] uppercase tracking-[0.2em] text-[#C9A46A] font-medium">
            Step {stepIndex + 1} of {STEPS.length}
          </span>
        </nav>

        {error && (
          <div className="mb-6 rounded-xl border border-rose-900/60 bg-rose-950/40 p-4 text-xs text-rose-300 flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="mb-10">
          <div className="flex justify-between mb-3 text-[10px] uppercase tracking-wider text-[#BFA8A8]/60 font-medium">
            {STEPS.map((_, i) => (
              <span
                key={i}
                className={`transition-colors ${
                  i < stepIndex
                    ? "text-[#C9A46A]"
                    : i === stepIndex
                      ? "text-[#F5E9E5]"
                      : "text-[#BFA8A8]/40"
                }`}
              >
                {i + 1}
              </span>
            ))}
          </div>
          <div className="h-1 rounded-full bg-[#21080C] overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-[#C9A46A] to-[#6E0717] transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        <main className="space-y-8">
          <div className="space-y-4">
            <span className="text-xs font-serif uppercase tracking-[0.24em] text-[#C9A46A] font-medium">
              {currentStep.title}
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-light text-[#F5E9E5] leading-tight">
              {currentStep.title}
            </h2>
            <p className="text-sm font-light text-[#BFA8A8] leading-relaxed">
              {currentStep.subtitle}{currentStep.optional ? " (Optional)" : ""}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {currentStep.options.map((opt) => {
              const selected = isSelected(opt.value);
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => toggleOption(opt.value)}
                  className={`relative flex flex-col items-center justify-between gap-3 rounded-2xl border p-5 text-center transition-all duration-200 touch-manipulation ${
                    selected
                      ? "border-[#C9A46A] bg-[#21080C]/60 shadow-[0_0_20px_rgba(201,164,106,0.2)] text-[#F5E9E5]"
                      : "border-[#430D15]/60 bg-[#120507]/50 text-[#BFA8A8]/70 hover:border-[#C9A46A]/40 hover:text-[#F5E9E5]"
                  }`}
                >
                  <div className={`flex h-14 w-14 items-center justify-center rounded-full border mb-2 transition-colors ${selected ? "border-[#C9A46A]" : "border-[#430D15]/40"} bg-[#090405]/40`}>
                    {opt.icon}
                  </div>
                  <span className="text-sm font-light leading-snug">{opt.label}</span>
                  {selected && (
                    <div className="absolute top-2 right-2">
                      <Check className="h-5 w-5 text-[#C9A46A] bg-[#21080C] rounded-full p-1" />
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          {currentStep.optional && (
            <p className="text-[10px] text-[#BFA8A8]/50 font-light italic">
              You can skip this step — it won't affect your matches.
            </p>
          )}
        </main>

        <div className="mt-12 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          {!isLastStep && (
            <button
              type="button"
              onClick={handleBack}
              disabled={stepIndex === 0}
              className="flex items-center gap-2 rounded-full border border-[#430D15] bg-[#120507] px-5 py-2.5 text-xs font-medium text-[#BFA8A8] hover:text-[#F5E9E5] hover:border-[#C9A46A]/50 transition-colors disabled:opacity-30 disabled:cursor-not-allowed touch-manipulation"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleContinue}
            disabled={submitting}
            className={`flex items-center justify-center gap-2 rounded-full border px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] transition-all duration-200 touch-manipulation ${
              submitting
                ? "border-[#430D15] bg-[#090405]/50 text-[#BFA8A8]/40 cursor-not-allowed"
                : "border-[#C9A46A]/60 bg-gradient-to-r from-[#21080C] via-[#6E0717] to-[#21080C] text-[#F5E9E5] hover:border-[#C9A46A] hover:shadow-[0_0_20px_rgba(201,164,106,0.3)]"
            }`}
          >
            {submitting ? (
              <span className="flex items-center gap-1">Saving…</span>
            ) : (
              <>
                <span>{isLastStep ? "See My Matches" : "Continue"}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
