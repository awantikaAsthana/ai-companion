import { z } from "zod";
import "zod-openapi";

const stringArray = z.array(z.string()).optional().default([]);

export const questionnaireAnswersSchema = z
  .object({
    personalityPreferences: stringArray,
    desiredCompanionPersonality: stringArray,
    communicationStyle: stringArray,
    emotionalConnection: stringArray,
    interests: stringArray,
    preferredCharacterEnergy: stringArray,
    conversationFrequency: stringArray,
    characterAppearancePreferences: stringArray,
  })
  .meta({ id: "QuestionnaireAnswers" });

export const selectCompanionSchema = z
  .object({
    characterId: z.string().uuid("Invalid character ID format"),
  })
  .meta({ id: "SelectCompanionRequest" });

export type QuestionnaireAnswersInput = z.infer<typeof questionnaireAnswersSchema>;
export type SelectCompanionInput = z.infer<typeof selectCompanionSchema>;
