# Ecstacy — Complete Implementation Plan (File-by-File)

Reference: Tipsy Chat feature set + Ecstacy PROJECT_REVIEW.md gaps

---

## Phase 1: Core Loop Completion (Chat + Discovery Integration)

### 1.1 Wire Discovery → Chat
| File | Action | Description |
|------|--------|-------------|
| `lib/conversations/service.ts` | Modify | Add `createConversationWithCharacter(userId, characterId)` — creates conversation with selected character |
| `lib/ai/context.ts` | Modify | `buildChatContext()` — inject selected character's `systemPrompt` + `personality` + `backstory` into system message |
| `lib/discovery/service.ts` | Modify | Add `getConversationForCompanion(userId, characterId)` — returns or creates conversation |
| `app/api/conversations/route.ts` | Modify | Accept `characterId` in POST body; auto-link to user's selected companion if omitted |
| `app/app/chat/[id]/page.tsx` | Modify | Replace M3 placeholder; load conversation, render `ChatInterface` |
| `app/app/characters/[id]/page.tsx` | Modify | "Start Conversation" → creates conversation and redirects to `/app/chat/[id]` |
| `app/app/page.tsx` | Modify | Add "Your Companion" card at top with quick "Chat" button |

### 1.2 Streaming
| File | Action | Description |
|------|--------|-------------|
| `lib/ai/providers/zrok.ts` | Modify | Implement `stream()` method using fetch ReadableStream |
| `lib/ai/providers/openrouter.ts` | Modify | Implement `stream()` method with OpenRouter streaming API |
| `lib/ai/providers/ollama.ts` | Modify | Implement `stream()` method |
| `lib/ai/gateway.ts` | Modify | Add `generateChatStream()` returning `ReadableStream` |
| `app/api/conversations/[id]/messages/route.ts` | Modify | Use `createSSEResponse` instead of JSON |
| `components/chat/chat-interface.tsx` | Modify | Consume SSE via `EventSource`/`ReadableStream`, render tokens incrementally, remove typing indicator on first token |

---

## Phase 2: Memory L2/L3

### 2.1 Database
| File | Action | Description |
|------|--------|-------------|
| `db/schema.ts` | Modify | Add `memories` table: id, userId, characterId, content, category (fact/preference/milestone), confidence, createdAt, updatedAt |
| `db/migrations/0005_memories.sql` | Create | Migration for memories table with FK to users/characters |
| `db/schema.ts` | Modify | Add `conversationSummaries` table: id, conversationId, summary, messageRangeStart, messageRangeEnd, createdAt |

### 2.2 Service Layer
| File | Action | Description |
|------|--------|-------------|
| `lib/ai/memory.ts` | Modify | `getMemoryContext()` — implement L2 (fetch latest summary) and L3 (fetch relevant memories) |
| `lib/ai/summarizer.ts` | Create | `summarizeConversation(conversationId, startIdx, endIdx)` — calls LLM to generate summary, stores in DB |
| `lib/ai/memory-extractor.ts` | Create | `extractMemories(userId, characterId, messages)` — extracts durable facts/preferences from recent messages |
| `lib/ai/prompts.ts` | Modify | `buildCharacterSystemPrompt()` — inject L2 summary and L3 memories into placeholders |

### 2.3 API & UI
| File | Action | Description |
|------|--------|-------------|
| `app/api/memory/route.ts` | Create | GET — list user's memories; DELETE — remove a memory |
| `app/api/conversations/[id]/summary/route.ts` | Create | POST — trigger manual summarization |
| `components/memory/memory-panel.tsx` | Create | UI to view/edit/pin memories |
| `app/app/settings/page.tsx` | Modify | Add MemorySettings component (already exists, wire to L2/L3) |

### 2.4 Background Workers
| File | Action | Description |
|------|--------|-------------|
| `lib/workers/summarization-worker.ts` | Create | Runs every 20-40 messages per conversation; generates L2 summary |
| `lib/workers/memory-extraction-worker.ts` | Create | Runs after each conversation; extracts L3 memories |

---

## Phase 3: Cloud Integration (Storage + Media)

### 3.1 Cloud Storage Setup
| File | Action | Description |
|------|--------|-------------|
| `.env.example` | Modify | Add `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` OR `AWS_S3_BUCKET`, `AWS_REGION`, `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY` |
| `lib/storage/index.ts` | Create | Storage abstraction interface (`upload`, `delete`, `getUrl`) |
| `lib/storage/cloudinary.ts` | Create | Cloudinary provider implementation |
| `lib/storage/s3.ts` | Create | AWS S3 provider implementation (alternative) |
| `lib/storage/local.ts` | Create | Local filesystem fallback for dev |

### 3.2 Avatar & Image Upload
| File | Action | Description |
|------|--------|-------------|
| `app/api/upload/route.ts` | Create | POST — accept multipart file, upload to cloud, return URL |
| `app/api/upload/avatar/route.ts` | Create | POST — avatar-specific upload with resize/crop |
| `components/characters/avatar-uploader.tsx` | Create | Drag-and-drop image upload with preview |
| `components/characters/character-form.tsx` | Modify | Add avatar upload option alongside preset avatars |

### 3.3 Media in Chat
| File | Action | Description |
|------|--------|-------------|
| `db/schema.ts` | Modify | Add `imageUrl`, `videoUrl`, `audioUrl` columns to `messages` table |
| `db/migrations/0006_message_media.sql` | Create | Migration for media columns |
| `lib/ai/image-generation.ts` | Create | `generateImage(prompt, options)` — calls OpenAI DALL-E or Stable Diffusion |
| `lib/ai/video-generation.ts` | Create | `generateVideo(prompt, options)` — calls video gen API |
| `lib/ai/tts.ts` | Create | `generateSpeech(text, voiceId)` — ElevenLabs TTS |
| `app/api/conversations/[id]/images/route.ts` | Create | POST — generate image from message context |
| `app/api/conversations/[id]/videos/route.ts` | Create | POST — generate video from message |
| `app/api/conversations/[id]/voice/route.ts` | Create | POST — generate audio from assistant reply |
| `components/chat/image-message.tsx` | Create | Render generated image in chat |
| `components/chat/video-message.tsx` | Create | Render generated video player |
| `components/chat/voice-player.tsx` | Create | Audio player for voice messages |

---

## Phase 4: Conversation Storage & Story Progression

### 4.1 Conversation Persistence
| File | Action | Description |
|------|--------|-------------|
| `db/schema.ts` | Modify | Add `characterId` FK to conversations; add `title`, `isArchived`, `lastMessageAt` |
| `db/migrations/0007_conversation_enhancements.sql` | Create | Migration |
| `lib/conversations/service.ts` | Modify | Add `archiveConversation`, `renameConversation`, `getConversationHistory` |
| `app/api/conversations/[id]/route.ts` | Modify | PATCH — rename/archive; DELETE — delete conversation |

### 4.2 Story Progression
| File | Action | Description |
|------|--------|-------------|
| `db/schema.ts` | Modify | Add `storyProgress` table: id, userId, characterId, conversationId, level, xp, unlockedDiaries (jsonb), unlockedMoments (jsonb), createdAt, updatedAt |
| `db/migrations/0008_story_progression.sql` | Create | Migration |
| `lib/story/service.ts` | Create | `addXP`, `checkLevelUp`, `unlockDiary`, `unlockMoment`, `getProgress` |
| `lib/story/xp-rules.ts` | Create | XP thresholds per level, unlock conditions |
| `app/api/story/progress/route.ts` | Create | GET — fetch progress; POST — add XP (called after each message) |
| `app/api/story/diary/route.ts` | Create | GET — fetch unlocked diaries |
| `app/api/story/moments/route.ts` | Create | GET — fetch unlocked moments |
| `components/story/progress-bar.tsx` | Create | XP progress bar with level badge |
| `components/story/diary-viewer.tsx` | Create | Unlockable diary entries |
| `components/story/moment-unlock.tsx` | Create | Celebration animation for new unlocks |

---

## Phase 5: Character Customization (Enhanced)

### 5.1 Character Builder
| File | Action | Description |
|------|--------|-------------|
| `lib/characters/schemas.ts` | Modify | Add fields: `voiceId`, `agePresentation`, `genderPresentation`, `emotionalStyle`, `energy`, `appearanceStyle`, `backstory`, `tags`, `category` |
| `components/characters/character-form.tsx` | Modify | Add new fields: voice selector, energy slider, appearance style picker, backstory textarea, tags input |
| `components/characters/voice-selector.tsx` | Create | Browse/select ElevenLabs voices |
| `components/characters/tag-input.tsx` | Create | Multi-tag input with suggestions |

### 5.2 Character Publishing & Discovery
| File | Action | Description |
|------|--------|-------------|
| `app/api/characters/[id]/publish/route.ts` | Create | POST — publish/unpublish toggle with validation |
| `app/api/discover/feed/route.ts` | Create | GET — paginated public character feed with filters (tags, category, trending) |
| `app/discover/feed/page.tsx` | Create | Discovery feed with search, filters, infinite scroll |
| `components/characters/character-card.tsx` | Modify | Add rating, tags, creator info, "Start Chat" button |

---

## Phase 6: Gem Economy & Monetization

### 6.1 Database
| File | Action | Description |
|------|--------|-------------|
| `db/schema.ts` | Modify | Add `gems` table: id, userId, amount, type (blue/red), source, expiresAt, createdAt |
| `db/schema.ts` | Modify | Add `subscriptions` table: id, userId, plan, status, stripeSubscriptionId, currentPeriodEnd |
| `db/migrations/0009_gems_subscriptions.sql` | Create | Migration |

### 6.2 Service Layer
| File | Action | Description |
|------|--------|-------------|
| `lib/gems/service.ts` | Create | `getBalance`, `addGems`, `deductGems`, `dailyCheckIn`, `purchaseGems` |
| `lib/gems/pricing.ts` | Create | Cost per message by model, memory usage, image/video generation |
| `lib/stripe/index.ts` | Create | Stripe client initialization |
| `lib/stripe/webhooks.ts` | Create | Handle subscription lifecycle events |

### 6.3 API & UI
| File | Action | Description |
|------|--------|-------------|
| `app/api/balance/route.ts` | Create | GET — current gem balance |
| `app/api/gems/daily/route.ts` | Create | POST — claim daily gems |
| `app/api/gems/purchase/route.ts` | Create | POST — create Stripe checkout session |
| `app/api/stripe/webhook/route.ts` | Create | POST — handle Stripe webhooks |
| `app/api/subscriptions/route.ts` | Create | GET/POST — manage subscription |
| `components/gems/balance-display.tsx` | Create | Gem balance in header |
| `components/gems/daily-checkin.tsx` | Create | Daily reward claim UI |
| `components/gems/purchase-modal.tsx` | Create | Gem pack selection + Stripe checkout |
| `app/billing/page.tsx` | Create | Subscription management page |

---

## Phase 7: Worlds

### 7.1 Database
| File | Action | Description |
|------|--------|-------------|
| `db/schema.ts` | Modify | Add `worlds` table: id, name, description, creatorId, coverImageUrl, isPublished, createdAt, updatedAt |
| `db/schema.ts` | Modify | Add `worldCharacters` junction: worldId, characterId, role (main/supporting) |
| `db/migrations/0010_worlds.sql` | Create | Migration |

### 7.2 Service & API
| File | Action | Description |
|------|--------|-------------|
| `lib/worlds/service.ts` | Create | CRUD for worlds, character management |
| `app/api/worlds/route.ts` | Create | GET/POST — list/create worlds |
| `app/api/worlds/[id]/route.ts` | Create | GET/PATCH/DELETE — world details |
| `app/api/worlds/[id]/characters/route.ts` | Create | POST/DELETE — add/remove characters |
| `app/worlds/page.tsx` | Create | Worlds browsing page |
| `app/worlds/[id]/page.tsx` | Create | World detail with character roster |
| `components/worlds/world-card.tsx` | Create | World preview card |
| `components/worlds/world-editor.tsx` | Create | Create/edit world form |

---

## Phase 8: ScenePlay Mode

### 8.1 Database
| File | Action | Description |
|------|--------|-------------|
| `db/schema.ts` | Modify | Add `scenes` table: id, worldId, title, description, imageUrl, choices (jsonb), order |
| `db/schema.ts` | Modify | Add `sceneProgress` table: id, userId, sceneId, choiceMade, createdAt |
| `db/migrations/0011_scenes.sql` | Create | Migration |

### 8.2 Service & API
| File | Action | Description |
|------|--------|-------------|
| `lib/scenes/service.ts` | Create | Scene CRUD, choice processing, progression |
| `app/api/scenes/[id]/route.ts` | Create | GET — scene details with choices |
| `app/api/scenes/[id]/choice/route.ts` | Create | POST — make a choice, advance story |
| `app/scenes/[id]/page.tsx` | Create | Full-screen cinematic story view |
| `components/scenes/choice-button.tsx` | Create | Choice selection button |
| `components/scenes/scene-image.tsx` | Create | Generated scene background |

---

## Phase 9: Production Hardening

### 9.1 Auth & Security
| File | Action | Description |
|------|--------|-------------|
| `lib/auth/password-reset.ts` | Create | Password reset token generation + email |
| `lib/auth/email-verification.ts` | Create | Email verification flow |
| `app/api/auth/forgot-password/route.ts` | Create | POST — request reset |
| `app/api/auth/reset-password/route.ts` | Create | POST — set new password |
| `app/api/auth/verify-email/route.ts` | Create | GET — verify email token |
| `app/forgot-password/page.tsx` | Create | Request reset form |
| `app/reset-password/page.tsx` | Create | New password form |

### 9.2 Infrastructure
| File | Action | Description |
|------|--------|-------------|
| `lib/rate-limit.ts` | Create | Rate limiting middleware using Redis |
| `lib/sentry.ts` | Create | Sentry initialization |
| `middleware.ts` | Create | Next.js middleware for rate limiting + auth |
| `lib/email/index.ts` | Create | Email service (Resend or SendGrid) |
| `app/api/health/route.ts` | Create | Health check endpoint |

### 9.3 i18n
| File | Action | Description |
|------|--------|-------------|
| `lib/i18n/index.ts` | Create | i18n setup (next-intl or similar) |
| `messages/en.json` | Create | English translations |
| `messages/zh.json` | Create | Chinese translations |
| `messages/ja.json` | Create | Japanese translations |
| `components/i18n/language-selector.tsx` | Create | Language switcher |

### 9.4 Mobile & Polish
| File | Action | Description |
|------|--------|-------------|
| `components/ui/loading-skeleton.tsx` | Create | Reusable loading skeletons |
| `components/ui/error-boundary.tsx` | Create | Error boundary component |
| `components/ui/empty-state.tsx` | Create | Reusable empty state |
| `app/app/settings/page.tsx` | Modify | Add all settings sections (memory, gems, language, account) |

---

## Phase 10: Admin Panel

### 10.1 Admin Routes
| File | Action | Description |
|------|--------|-------------|
| `lib/admin/auth.ts` | Create | Admin role check middleware |
| `app/api/admin/users/route.ts` | Create | GET — list users with pagination |
| `app/api/admin/characters/route.ts` | Create | GET — list all characters |
| `app/api/admin/stats/route.ts` | Create | GET — platform stats |
| `app/admin/page.tsx` | Create | Admin dashboard |
| `app/admin/users/page.tsx` | Create | User management |
| `app/admin/characters/page.tsx` | Create | Character moderation |

---

## Summary: Total Files to Create/Modify

| Phase | New Files | Modified Files | Priority |
|-------|-----------|----------------|----------|
| 1. Core Loop | 0 | 7 | Critical |
| 2. Memory L2/L3 | 4 | 4 | Critical |
| 3. Cloud Integration | 12 | 4 | High |
| 4. Conversation & Story | 8 | 4 | High |
| 5. Character Customization | 3 | 3 | High |
| 6. Gem Economy | 10 | 2 | Medium |
| 7. Worlds | 6 | 2 | Medium |
| 8. ScenePlay | 5 | 1 | Medium |
| 9. Production | 12 | 3 | Low |
| 10. Admin | 6 | 0 | Low |
| **Total** | **66** | **30** | |

---

## Dependency Graph

```
Phase 1 (Chat + Discovery) ──► Phase 2 (Memory L2/L3)
         │                              │
         ▼                              ▼
Phase 3 (Cloud Storage) ──► Phase 4 (Conversation & Story)
         │                              │
         ▼                              ▼
Phase 5 (Character Customization) ──► Phase 6 (Gem Economy)
         │                              │
         ▼                              ▼
Phase 7 (Worlds) ──► Phase 8 (ScenePlay)
         │
         ▼
Phase 9 (Production) ──► Phase 10 (Admin)
```

---

## Recommended Implementation Order

1. **Week 1-2:** Phase 1 (Chat + Discovery integration) — makes the core product loop functional
2. **Week 2-3:** Phase 2 (Memory L2/L3) — makes conversations feel persistent
3. **Week 3-4:** Phase 3 (Cloud storage + image gen) — enables media features
4. **Week 4-5:** Phase 4 (Story progression) — adds game-like engagement
5. **Week 5-6:** Phase 5 (Character customization) — improves creator experience
6. **Week 6-8:** Phase 6 (Gem economy) — enables monetization
7. **Week 8-9:** Phase 7 (Worlds) + Phase 8 (ScenePlay) — content expansion
8. **Week 9-10:** Phase 9 (Production) + Phase 10 (Admin) — launch readiness
