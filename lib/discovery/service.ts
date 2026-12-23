import { db } from "@/db";
import { characters, users } from "@/db/schema";
import { and, eq, or } from "drizzle-orm";
import type { QuestionnaireAnswers } from "./recommendation";

export interface UserDiscoveryProfile {
  selectedCharacterId: string | null;
  questionnaireResponses: QuestionnaireAnswers;
}

export async function getUserDiscoveryProfile(
  userId: string,
): Promise<UserDiscoveryProfile> {
  const [user] = await db
    .select({
      selectedCharacterId: users.selectedCharacterId,
      questionnaireResponses: users.questionnaireResponses,
    })
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);

  return {
    selectedCharacterId: user?.selectedCharacterId ?? null,
    questionnaireResponses: (user?.questionnaireResponses ??
      {}) as QuestionnaireAnswers,
  };
}

export async function saveQuestionnaireResponses(
  userId: string,
  answers: QuestionnaireAnswers,
): Promise<void> {
  await db
    .update(users)
    .set({
      questionnaireResponses: answers as Record<string, unknown>,
      updatedAt: new Date(),
    })
    .where(eq(users.id, userId));
}

export async function selectCompanion(
  userId: string,
  characterId: string | null,
): Promise<void> {
  await db
    .update(users)
    .set({
      selectedCharacterId: characterId,
      updatedAt: new Date(),
    })
    .where(eq(users.id, userId));
}

// Your own character, or a public one that has been published.
function accessibleBy(userId: string) {
  return or(
    eq(characters.creatorId, userId),
    and(eq(characters.visibility, "public"), eq(characters.isPublished, true)),
  );
}

export async function canSelectCharacter(
  userId: string,
  characterId: string,
): Promise<boolean> {
  const [char] = await db
    .select({ id: characters.id })
    .from(characters)
    .where(and(eq(characters.id, characterId), accessibleBy(userId)))
    .limit(1);
  return Boolean(char);
}

export async function getSelectedCharacter(
  userId: string,
): Promise<{ id: string; name: string } | null> {
  const { selectedCharacterId } = await getUserDiscoveryProfile(userId);
  if (!selectedCharacterId) return null;

  const [char] = await db
    .select({ id: characters.id, name: characters.name })
    .from(characters)
    .where(and(eq(characters.id, selectedCharacterId), accessibleBy(userId)))
    .limit(1);
  return char ?? null;
}
