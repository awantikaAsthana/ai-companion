import type { DiscoveryCharacter } from "./characters";

export interface QuestionnaireAnswers {
  personalityPreferences?: string[];
  desiredCompanionPersonality?: string[];
  communicationStyle?: string[];
  emotionalConnection?: string[];
  interests?: string[];
  preferredCharacterEnergy?: string[];
  conversationFrequency?: string[];
  characterAppearancePreferences?: string[];
}

export interface ScoreBreakdown {
  desiredPersonality: number;
  communicationStyle: number;
  emotionalConnection: number;
  characterEnergy: number;
  interests: number;
  appearancePreference: number;
  conversationFrequency: number;
}

export interface RecommendationResult {
  character: DiscoveryCharacter;
  score: number; // 0-100
  scoreBreakdown: ScoreBreakdown;
  matchReasons: string[];
  sharedInterests: string[];
  personalityCompatibility: string;
  communicationCompatibility: string;
  conversationExpectations: string;
}

const WEIGHTS = {
  desiredPersonality: 25,
  communicationStyle: 20,
  emotionalConnection: 20,
  characterEnergy: 15,
  interests: 10,
  appearancePreference: 5,
  conversationFrequency: 5,
};

function intersection(a: string[], b: string[]): string[] {
  const bSet = new Set(b);
  return a.filter((x) => bSet.has(x));
}

function overlapScore(userSelections: string[], characterTraits: string[]): number {
  if (userSelections.length === 0 || characterTraits.length === 0) return 0;
  const shared = intersection(userSelections, characterTraits).length;
  return Math.min(shared / Math.max(userSelections.length, characterTraits.length), 1);
}

function categoryScore(
  userAnswers: QuestionnaireAnswers,
  char: DiscoveryCharacter,
  category: keyof typeof WEIGHTS,
): { score: number; shared: string[] } {
  switch (category) {
    case "desiredPersonality": {
      const user = userAnswers.desiredCompanionPersonality ?? [];
      const shared = intersection(user, char.personalityTraits);
      return { score: overlapScore(user, char.personalityTraits), shared };
    }
    case "communicationStyle": {
      const user = userAnswers.communicationStyle ?? [];
      const shared = intersection(user, char.communicationTraits);
      return { score: overlapScore(user, char.communicationTraits), shared };
    }
    case "emotionalConnection": {
      const user = userAnswers.emotionalConnection ?? [];
      const shared = intersection(user, char.personalityTraits);
      return { score: overlapScore(user, char.personalityTraits), shared };
    }
    case "characterEnergy": {
      const user = userAnswers.preferredCharacterEnergy ?? [];
      const shared = intersection(user, [char.energy]);
      return { score: overlapScore(user, [char.energy]), shared };
    }
    case "interests": {
      const user = userAnswers.interests ?? [];
      const shared = intersection(user, char.interests);
      return { score: overlapScore(user, char.interests), shared };
    }
    case "appearancePreference": {
      const user = userAnswers.characterAppearancePreferences ?? [];
      const shared = intersection(user, [char.appearanceStyle]);
      return { score: overlapScore(user, [char.appearanceStyle]), shared };
    }
    case "conversationFrequency": {
      const user = userAnswers.conversationFrequency ?? [];
      const shared = intersection(user, [char.energy]);
      return { score: overlapScore(user, [char.energy]), shared };
    }
  }
}

function formatMatchReason(category: string, shared: string[], score: number): string | null {
  if (shared.length === 0 || score === 0) return null;
  return `Shares ${shared.join(", ").toLowerCase()} with your ${category.replace(/([A-Z])/g, " $1").toLowerCase()} preference.`;
}

export function recommendCharacters(
  answers: QuestionnaireAnswers,
  characters: DiscoveryCharacter[] = DISCOVERY_CHARACTERS,
): RecommendationResult[] {
  const results: RecommendationResult[] = [];

  for (const char of characters) {
    const breakdown: ScoreBreakdown = {
      desiredPersonality: 0,
      communicationStyle: 0,
      emotionalConnection: 0,
      characterEnergy: 0,
      interests: 0,
      appearancePreference: 0,
      conversationFrequency: 0,
    };

    const sharedMap: Record<string, string[]> = {};

    const categories: Array<keyof ScoreBreakdown> = [
      "desiredPersonality",
      "communicationStyle",
      "emotionalConnection",
      "characterEnergy",
      "interests",
      "appearancePreference",
      "conversationFrequency",
    ];

    let weightedTotal = 0;

    for (const cat of categories) {
      const { score, shared } = categoryScore(answers, char, cat);
      breakdown[cat] = score;
      sharedMap[cat] = shared;
      weightedTotal += score * WEIGHTS[cat];
    }

    const totalWeight = Object.values(WEIGHTS).reduce((a, b) => a + b, 0);
    const normalizedScore = Math.round((weightedTotal / totalWeight) * 100);

    const matchReasons: string[] = [];
    if (breakdown.desiredPersonality > 0) {
      const r = formatMatchReason(
        "desired personality",
        sharedMap.desiredPersonality,
        breakdown.desiredPersonality,
      );
      if (r) matchReasons.push(r);
    }
    if (breakdown.communicationStyle > 0) {
      const r = formatMatchReason(
        "communication style",
        sharedMap.communicationStyle,
        breakdown.communicationStyle,
      );
      if (r) matchReasons.push(r);
    }
    if (breakdown.emotionalConnection > 0) {
      const r = formatMatchReason(
        "emotional connection",
        sharedMap.emotionalConnection,
        breakdown.emotionalConnection,
      );
      if (r) matchReasons.push(r);
    }
    if (breakdown.characterEnergy > 0) {
      const r = formatMatchReason(
        "character energy",
        sharedMap.characterEnergy,
        breakdown.characterEnergy,
      );
      if (r) matchReasons.push(r);
    }

    const sharedInterests = sharedMap.interests;

    let personalityCompatibility = "";
    if (breakdown.desiredPersonality >= 0.5) {
      personalityCompatibility = `Strong personality alignment — ${char.name}'s ${char.personalityTraits.slice(0, 3).join(", ")} traits match what you're looking for.`;
    } else if (breakdown.desiredPersonality > 0) {
      personalityCompatibility = `Partial personality match — some of ${char.name}'s traits align with your preferences.`;
    } else {
      personalityCompatibility = `${char.name} brings a different energy that could complement your preferences.`;
    }

    let communicationCompatibility = "";
    if (breakdown.communicationStyle >= 0.5) {
      communicationCompatibility = `Communication styles align well — ${char.communicationStyle.toLowerCase()}.`;
    } else if (breakdown.communicationStyle > 0) {
      communicationCompatibility = `Some communication overlap with ${char.name}'s ${char.communicationStyle.toLowerCase()} style.`;
    } else {
      communicationCompatibility = `${char.name} communicates in a distinct style that may offer a fresh dynamic.`;
    }

    let conversationExpectations = "";
    if (breakdown.characterEnergy >= 0.5) {
      conversationExpectations = `Expect ${char.energy.toLowerCase()} conversations that match your preferred energy level.`;
    } else {
      conversationExpectations = `Conversations with ${char.name} will carry ${char.energy.toLowerCase()} energy.`;
    }

    results.push({
      character: char,
      score: normalizedScore,
      scoreBreakdown: breakdown,
      matchReasons,
      sharedInterests,
      personalityCompatibility,
      communicationCompatibility,
      conversationExpectations,
    });
  }

  results.sort((a, b) => b.score - a.score || a.character.name.localeCompare(b.character.name));

  return results.slice(0, 3);
}

import { DISCOVERY_CHARACTERS } from "./characters";
