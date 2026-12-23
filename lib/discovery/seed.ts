import { db } from "@/db";
import { characters, users } from "@/db/schema";
import { DISCOVERY_CHARACTERS } from "./characters";

// Owns the built-in characters. It has no password, so nobody can log in as it.
const SYSTEM_USER_ID = "a0000000-0000-4000-8000-000000000000";

/** Inserts or updates the built-in characters. Safe to run repeatedly. */
export async function seedDiscoveryCharacters(): Promise<number> {
  await db
    .insert(users)
    .values({ id: SYSTEM_USER_ID, email: "system@ecstacy.invalid", name: "Ecstacy" })
    .onConflictDoNothing({ target: users.id });

  for (const c of DISCOVERY_CHARACTERS) {
    const values = {
      creatorId: SYSTEM_USER_ID,
      name: c.name,
      description: c.description,
      avatarUrl: c.avatarUrl,
      personality: c.personality,
      interests: c.interests,
      communicationStyle: c.communicationStyle,
      systemPrompt: c.systemPrompt,
      visibility: "public" as const,
      isPublished: true,
      agePresentation: c.agePresentation,
      genderPresentation: c.genderPresentation,
      emotionalStyle: c.emotionalStyle,
      energy: c.energy,
      appearanceStyle: c.appearanceStyle,
      backstory: c.backstory,
      voicePreference: c.voicePreference,
    };

    await db
      .insert(characters)
      .values({ id: c.id, ...values })
      .onConflictDoUpdate({
        target: characters.id,
        set: { ...values, updatedAt: new Date() },
      });
  }

  return DISCOVERY_CHARACTERS.length;
}
