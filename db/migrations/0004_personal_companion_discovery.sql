ALTER TABLE "users" ADD COLUMN "selected_character_id" uuid;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "questionnaire_responses" jsonb DEFAULT '{}'::jsonb NOT NULL;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "memory_message_limit" integer DEFAULT 20 NOT NULL;--> statement-breakpoint
ALTER TABLE "users" ADD CONSTRAINT "users_selected_character_id_characters_id_fk" FOREIGN KEY ("selected_character_id") REFERENCES "public"."characters"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "characters" ADD COLUMN "age_presentation" varchar(50);--> statement-breakpoint
ALTER TABLE "characters" ADD COLUMN "gender_presentation" varchar(50);--> statement-breakpoint
ALTER TABLE "characters" ADD COLUMN "emotional_style" varchar(100);--> statement-breakpoint
ALTER TABLE "characters" ADD COLUMN "energy" varchar(100);--> statement-breakpoint
ALTER TABLE "characters" ADD COLUMN "appearance_style" varchar(100);--> statement-breakpoint
ALTER TABLE "characters" ADD COLUMN "backstory" text;--> statement-breakpoint
ALTER TABLE "characters" ADD COLUMN "voice_preference" varchar(100);
