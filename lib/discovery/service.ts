import { db } from "@/db";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";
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

export async function getSelectedCharacter(
  userId: string,
): Promise<{ id: string; name: string; systemPrompt: string } | null> {
  const [user] = await db
    .select({
      selectedCharacterId: users.selectedCharacterId,
    })
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);

  if (!user?.selectedCharacterId) return null;

  const { characters } = await import("@/db/schema");
  const [char] = await db
    .select({
      id: characters.id,
      name: characters.name,
      systemPrompt: characters.systemPrompt,
    })
    .from(characters)
    .where(eq(characters.id, user.selectedCharacterId))
    .limit(1);

  if (!char) return null;

  return {
    id: char.id,
    name: char.name,
    systemPrompt: char.systemPrompt,
  };
}
