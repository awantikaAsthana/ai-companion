import {
  pgTable,
  pgEnum,
  uuid,
  varchar,
  text,
  timestamp,
  index,
  jsonb,
  boolean,
  integer,
} from "drizzle-orm/pg-core";

export const characterVisibilityEnum = pgEnum("character_visibility", [
  "private",
  "public",
]);

export const users = pgTable("users", {
  id: uuid("id").defaultRandom().primaryKey(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  name: varchar("name", { length: 100 }),
  passwordHash: varchar("password_hash", { length: 255 }),
  memoryMessageLimit: integer("memory_message_limit").default(20).notNull(),
  selectedCharacterId: uuid("selected_character_id"),
  questionnaireResponses: jsonb("questionnaire_responses").$type<
    Record<string, unknown>
  >().default({}).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const sessions = pgTable(
  "sessions",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => ({
    userIdIdx: index("sessions_user_id_idx").on(table.userId),
  }),
);

export const characters = pgTable(
  "characters",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    creatorId: uuid("creator_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    name: varchar("name", { length: 100 }).notNull(),
    description: text("description"),
    avatarUrl: text("avatar_url"),
    personality: text("personality"),
    interests: jsonb("interests").$type<string[]>().default([]).notNull(),
    communicationStyle: text("communication_style"),
    relationshipDynamic: text("relationship_dynamic"),
    systemPrompt: text("system_prompt").notNull(),
    visibility: characterVisibilityEnum("visibility").default("private").notNull(),
    isPublished: boolean("is_published").default(false).notNull(),
    agePresentation: varchar("age_presentation", { length: 50 }),
    genderPresentation: varchar("gender_presentation", { length: 50 }),
    emotionalStyle: varchar("emotional_style", { length: 100 }),
    energy: varchar("energy", { length: 100 }),
    appearanceStyle: varchar("appearance_style", { length: 100 }),
    backstory: text("backstory"),
    voicePreference: varchar("voice_preference", { length: 100 }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => ({
    creatorIdIdx: index("characters_creator_id_idx").on(table.creatorId),
    visibilityPublishedIdx: index("characters_visibility_published_idx").on(
      table.visibility,
      table.isPublished,
    ),
  }),
);

export const conversations = pgTable(
  "conversations",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    characterId: uuid("character_id")
      .notNull()
      .references(() => characters.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => ({
    userCharacterIdx: index("conversations_user_character_idx").on(
      table.userId,
      table.characterId,
    ),
  }),
);

export const messages = pgTable(
  "messages",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    conversationId: uuid("conversation_id")
      .notNull()
      .references(() => conversations.id, { onDelete: "cascade" }),
    role: varchar("role", { length: 20 }).notNull(),
    content: text("content").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => ({
    conversationCreatedIdx: index("messages_conversation_created_idx").on(
      table.conversationId,
      table.createdAt,
    ),
  }),
);
