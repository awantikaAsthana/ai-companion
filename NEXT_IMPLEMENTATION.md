# Ecstacy — What's Left to Implement

Reference: Tipsy Chat feature set (tipsy.chat, December 2026)

---

## Current State

| Milestone | Status |
|-----------|--------|
| M0 Foundation | Complete |
| M1 Authentication | Complete |
| M2 Characters | Complete |
| M3 Chat (non-streaming) | Complete |
| M4 Memory (L1 only) | Partial |
| M5 Discovery (questionnaire + results) | In progress |
| M6 Monetization | Not started |
| M7 Beta / Production | Not started |

---

## 1. Chat Integration with Discovery (HIGH PRIORITY)

**Problem:** Character profile "Start Conversation" button shows an M3 placeholder notice. The selected companion's `systemPrompt` is never fed into the AI gateway context.

**What to implement:**
- Wire `getSelectedCharacter(userId)` into `buildChatContext()` so the AI system prompt uses the selected companion
- When a user selects a companion, auto-create a conversation with that character
- Replace the "M3 notice" with a real chat session that streams the assistant reply
- Add a "Current Companion" indicator in the sanctuary home (`/app`)
- Store `characterId` on the `conversations` table (verify FK exists)

---

## 2. Streaming (HIGH PRIORITY)

**Problem:** `generateChat()` returns a complete response; providers don't implement `stream()`.

**What to implement:**
- Implement `stream()` on `ZrokProvider`, `OpenRouterProvider`, `OllamaProvider`
- Route `POST /api/conversations/[id]/messages` through `createSSEResponse`
- Update `ChatInterface` to consume SSE tokens and render incrementally
- Add typing indicator that disappears on first token

---

## 3. Memory L2/L3 (HIGH PRIORITY)

**Problem:** `getMemoryContext()` returns `l2Summary: null` and `l3Memories: []`.

**What to implement:**
- Create `memories` table + migration (id, userId, characterId, fact, category, confidence, createdAt)
- L2: Periodic conversation summarization (every 20-40 messages) — `summarizer.ts` worker
- L3: Durable memory extraction (facts, preferences, relationship milestones)
- Wire L2/L3 into `buildCharacterSystemPrompt()` placeholders
- Add `GET /api/memory` endpoint to view stored memories
- Add "Pinned Memory" (paid feature) — user can pin facts that always survive

---

## 4. Image Generation in Chat (MEDIUM PRIORITY)

**Problem:** No image generation exists. Tipsy has in-chat image generation from messages.

**What to implement:**
- Add image generation provider abstraction (`lib/ai/image-generation.ts`)
- `POST /api/conversations/[id]/images` — generate image from message context
- Store generated images in conversation messages (add `imageUrl` column to `messages`)
- UI: "Generate Image" button under assistant messages
- Watermark for free tier (premium feature)
- Priority queue for paid users

---

## 5. Video Generation (MEDIUM PRIORITY)

**Problem:** No video generation exists.

**What to implement:**
- Add video generation provider abstraction
- `POST /api/conversations/[id]/videos` — generate short clip from message
- Store video URLs in messages (`videoUrl` column)
- UI: "Generate Video" button (costs more gems)
- Async job polling (video takes 10-30s)

---

## 6. Voice Calls (MEDIUM PRIORITY)

**Problem:** No voice features. Tipsy uses ElevenLabs for voice calls.

**What to implement:**
- Integrate ElevenLabs (or similar) TTS for character voices
- `POST /api/conversations/[id]/voice` — generate audio from assistant reply
- Add `voiceId` field to characters (ElevenLabs voice ID)
- UI: "Call" button in chat, audio player, voice input (speech-to-text)
- Character voice assignment in character creation form

---

## 7. Gem Economy & Monetization (MEDIUM PRIORITY)

**Problem:** No payment system. Tipsy uses a gem-based economy.

**What to implement:**
- Create `gems` table (userId, balance, type: blue/red, expiresAt)
- `GET /api/balance` — current gem balance
- `POST /api/gems/daily` — daily check-in reward
- `POST /api/gems/purchase` — buy gem packs (Stripe integration)
- Gem cost per message (varies by model + memory usage)
- Daily missions/tasks for free gems
- Subscription tiers: Free (3 role cards, 3 inspirations, no pinned memory), Standard ($14.90), Premium ($44.90)
- Stripe webhook handler for subscription lifecycle

---

## 8. Relationship Levels & Game-Like Progression (MEDIUM PRIORITY)

**Problem:** No progression system. Tipsy has relationship levels, diaries, story moments.

**What to implement:**
- Add `relationshipLevel` (1-10) to conversation/character relationship
- Level up based on message count / interaction depth
- Unlockable "Diary" entries (character's private thoughts)
- Unlockable "Story Moments" (special scenes)
- UI: progress bar, level badge, unlock notifications

---

## 9. Worlds (LOW PRIORITY)

**Problem:** No multi-character shared settings.

**What to implement:**
- Create `worlds` table (id, name, description, creatorId, isPublished)
- Create `world_characters` junction table
- Characters can belong to a world with shared lore
- UI: world creation, world browsing, character grouping in discovery

---

## 10. ScenePlay Mode (LOW PRIORITY)

**Problem:** No interactive story mode.

**What to implement:**
- ScenePlay: choose-your-path narrative with generated visuals at each beat
- Story beats: text + choices + generated image
- Branching narrative state machine
- Save/load story progress
- UI: cinematic full-screen story view with choice buttons

---

## 11. Redis (LOW PRIORITY)

**Problem:** Redis is defined in docker-compose but unused.

**What to implement:**
- Rate limiting middleware (per-user, per-endpoint)
- Session caching (reduce DB lookups)
- Gem balance caching
- OR remove Redis from config if not needed

---

## 12. Discovery Enhancements (LOW PRIORITY)

**Problem:** Discovery is questionnaire-based only. Tipsy has a full discovery feed.

**What to implement:**
- Public character discovery feed (For You page)
- Tag filtering, search, trending/popular
- Character categories (anime, fantasy, romance, etc.)
- Creator profiles
- Character ratings/reviews

---

## 13. Production Hardening (LOW PRIORITY)

**Problem:** Several production features are missing.

**What to implement:**
- Sentry error/performance monitoring
- Email verification, password reset
- OAuth/social login (Google, Apple)
- Rate limiting at API boundary
- Mobile responsiveness QA
- Avatar image upload (currently URL-only)
- Conversation deletion, message edit/delete
- Character search/filtering/sorting in dashboard
- Admin panel
- Multi-language support (i18n)

---

## Priority Order

1. Chat integration with discovery (core loop completion)
2. Streaming (UX improvement)
3. Memory L2/L3 (core feature)
4. Image generation (differentiator)
5. Voice calls (differentiator)
6. Gem economy (monetization)
7. Video generation
8. Relationship levels
9. Worlds
10. ScenePlay
11. Discovery enhancements
12. Redis
13. Production hardening
