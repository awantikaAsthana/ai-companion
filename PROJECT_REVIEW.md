# Ecstacy (ai-companion) — Project Review

**Product:** Ecstacy — Premium AI companion web application  
**Repository:** `ai-companion`  
**Branch:** `develop` (up to date with `origin/develop`, working tree clean)  
**README Status:** M0 - Foundation *(outdated — git history shows M1–M4 merged)*  
**Review Date:** 2026-12-21

---

## Milestone Progress

Per `AGENTS.md` section 23, the milestone roadmap is:

| Milestone | Name | Status |
|-----------|------|--------|
| M0 | Foundation | Complete |
| M1 | Authentication | Complete |
| M2 | Characters | Complete |
| M3 | Chat | Complete |
| M4 | Memory | Partial (L1 only; L2/L3 are stubs) |
| M5 | Discovery | Not started |
| M6 | Monetization | Not started |
| M7 | Beta / Production | Not started |

The README still reports "Status: M0 - Foundation" and should be updated to reflect actual progress.

---

## What Is Done

### M0 — Foundation
- **Infrastructure:** `docker-compose.yml` with PostgreSQL 17 (`postgres_data` volume) and Redis 7 (`redis_data` volume).
- **Database:** `db/schema.ts` with tables `users`, `sessions`, `characters`, `conversations`, `messages`; Drizzle ORM; migrations `0000`–`0003` committed in `db/migrations/`; `db/index.ts` with test-database isolation (`ai_companion_test`) and safety guardrails.
- **App shell:** Next.js 16 App Router, `layout.tsx`, `globals.css` (premium dark cinematic theme: `#090405` / `#F5E9E5` / `#C9A46A` / `#6E0717`), `Cormorant Garamond` + `Plus Jakarta Sans` fonts, Tailwind CSS v4, `next.config.ts`, `tsconfig.json`.

### M1 — Authentication
- **API routes:** `POST /api/auth/signup`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`.
- **Security:** Argon2id password hashing (`lib/auth/password.ts`), PostgreSQL-backed sessions (`lib/auth/session.ts`), HTTP-only `session_id` cookie (30-day max age, Secure in production, SameSite=Lax), generic "invalid credentials" error (no email enumeration), Zod validation (`signupSchema`, `loginSchema`).
- **UI:** `/login`, `/signup` pages, shared `AuthForm` component, `AuthLayout` with cinematic background; `getAuthUser` helper supports `cookies()` and request-header fallback.

### M2 — Characters
- **API routes:** `GET/POST /api/characters`, `GET/PATCH/DELETE /api/characters/[id]`.
- **Service layer:** `lib/characters/service.ts` — create, get (owner vs public visibility rules), list (deduplicated, owner chars + public+published), update (creator-only), delete (creator-only), with FK cascade on user deletion.
- **Zod schemas + OpenAPI:** `lib/characters/schemas.ts`, registered in `lib/openapi.ts`; docs at `/api/docs` and `/api/openapi.json`.
- **UI:** `CharacterDashboard` (tabs: all/discover/my, create/edit/delete/toggle-publish), `CharacterForm` (studio with avatar presets, visibility/publish controls, confidential system prompt), `CharacterCard`, `CharacterProfilePage`, preset avatars under `/public/characters/`.
- **Client:** `lib/characters/client.ts` fetch wrapper.

### M3 — Chat / AI Foundation
- **API routes:** `GET/POST /api/conversations`, `GET /api/conversations/[id]`, `GET/POST /api/conversations/[id]/messages`, `GET /api/ai/models`.
- **AI Gateway:** `lib/ai/gateway.ts` — single centralized entry point; `lib/ai/providers/` with `ZrokProvider`, `OpenRouterProvider`, `OllamaProvider`; `ollama-cloud`, `runpod`, `lightning` are reserved stubs.
- **Config:** `lib/ai/config.ts` — server-side allowlist for providers/models, client override only in development, `resolveProviderAndModel()` rejects arbitrary models/endpoints.
- **Context:** `lib/ai/context.ts` `buildChatContext()` — system prompt + L1 recent messages + current user message.
- **Prompts:** `lib/ai/prompts.ts` `buildCharacterSystemPrompt()` — combines system prompt, character identity traits, immersion rules, L2/L3 memory placeholders.
- **Streaming helpers:** `lib/ai/streaming.ts` (`createTextStreamResponse`, `createSSEResponse`) exist but are **not wired** into the chat route.
- **UI:** `ChatInterface` (message thread, typing indicator, optimistic send, error handling, model meta footer), `/app/chat/[id]` page, `ModelSelector` dev-only provider/model picker, `/app` sanctuary home (active conversations + available companions).

### M4 — Memory (Partial)
- **L1 (recent messages):** `lib/ai/memory.ts` `DatabaseMemoryService.getMemoryContext()` retrieves the most recent N messages chronologically; `users.memoryMessageLimit` default 20, configurable to 20/30/40/50.
- **Settings:** `GET/PATCH /api/settings`, `lib/settings/service.ts` with server-side allowlist enforcement; `MemorySettings` UI component on `/app/settings`.
- **L2 / L3:** Present as interfaces/hooks only — `getMemoryContext()` returns `l2Summary: null` and `l3Memories: []`; no summarization worker, no durable-memory table, no extraction logic.

### Testing
- Test runner: Node `node:test` + `tsx`; `npm test` runs `tests/db/connection.test.ts`, `tests/auth/auth.test.ts`, `tests/characters/characters.test.ts`, `tests/conversations/conversations.test.ts`, `tests/settings/settings.test.ts`, `tests/ai/providers.test.ts`.
- Coverage: password hashing, sessions (create/validate/expire/delete/cascade), signup/login flows, character Zod schemas, character API routes (auth 401, validation 400, owner/system-prompt privacy, 403 access control, deduplication, FK cascade), conversation creation/ownership/403, AI reply generation + orphaned-message cleanup on 502, settings defaults/allowed values/rejection, memory service L1 limits, AI providers (mocked fetch), provider/model resolution, prompt/context construction.
- `tests/db/connection.test.ts` auto-creates `ai_companion_test` and runs `drizzle-kit` migrations.

### Documentation & Config
- `docs/`: `ARCHITECTURE.md`, `AI.md`, `API.md`, `DATABASE.md`, `MEMORY.md`, `SECURITY.md`, `ADR/0001-initial-architecture.md`.
- `AGENTS.md`: engineering rules, architecture, git workflow, definition of done, testing requirements.
- `.env.example`: DATABASE_URL, TEST_DATABASE_URL, REDIS_URL, AUTH_SECRET, STRIPE keys, SENTRY_DSN, AI provider config (Zrok/OpenRouter/Ollama).
- GitHub Actions: CI with PostgreSQL test service (`.github/workflows/`).

---

## What Is To Be Completed / Gaps

### M4 Memory — L2 & L3 not implemented
- `lib/ai/memory.ts:51-55` — L2 summary and L3 durable memories are stubs returning `null` / `[]`.
- No `memories` table (referenced in `docs/DATABASE.md` but absent from `db/schema.ts`).
- No conversation-summarization background worker, no memory-extraction logic, no durability across conversations.

### Streaming not wired
- `lib/ai/gateway.ts` `generateChat()` returns a complete non-streaming response; providers do not implement the `stream()` method from `AIProvider` interface (`lib/ai/types.ts:42`).
- `lib/ai/streaming.ts` helpers exist but are unused. Chat UI (`chat-interface.tsx`) renders a typing indicator but receives the full assistant message at once.

### Redis unused
- `docker-compose.yml` and `.env.example` define `REDIS_URL`, but no Redis client, caching, or rate-limiting exists in the codebase despite `docs/API.md` mentioning rate limits.

### Unused env vars
- `AUTH_SECRET`, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `SENTRY_DSN` are in `.env.example` but not referenced anywhere in the code.

### Missing features
- Email verification, password reset, OAuth/social login.
- Avatar image upload (URL only; no storage/handling).
- Conversation deletion, message edit/delete.
- Character search/filtering/sorting in the dashboard.
- Admin panel.
- README status is stale (says M0).

---

## Future Scope (M5–M7)

### M5 — Discovery
- Public character discovery feed (beyond the current list view).
- Search, filtering, categories/tags, trending/popular companions.
- Character recommendations.

### M6 — Monetization
- Subscription plans and usage-based billing (credit model hinted at in `memory-settings.tsx` "credit usage" labels).
- Stripe integration (`STRIPE_SECRET_KEY`/`STRIPE_WEBHOOK_SECRET` already in `.env.example`).
- Creator earnings / revenue share.

### M7 — Beta / Production
- Production hardening, Sentry error/performance monitoring (`SENTRY_DSN` placeholder exists).
- Rate limiting at API boundary.
- Email notifications, password reset.
- Mobile responsiveness QA across breakpoints, loading/error/empty states.
- Audit of `docs/` against implemented code (several docs describe features not yet built, e.g. `summarizer.ts`, `fallback.ts`, `token-budget.ts` in `docs/ARCHITECTURE.md` and `lib/ai/` planned structure).

---

## Observations / Recommendations

1. **Update README status** from "M0 - Foundation" to reflect M1–M4 progress.
2. **Implement M4 L2/L3** before treating Memory as complete — create `memories` table + migration, add summarization worker, wire L2/L3 into `buildCharacterSystemPrompt`.
3. **Wire streaming** — implement `stream()` on providers and route `/api/conversations/[id]/messages` POST through a streaming response so the chat UI streams tokens instead of waiting for the full reply.
4. **Remove or implement Redis** — either add Redis usage (caching/rate limiting/sessions) or remove `REDIS_URL` from config to avoid dead config.
5. **Align docs with code** — `docs/ARCHITECTURE.md` and AGENTS.md `lib/ai/` structure list `router.ts`, `summarizer.ts`, `fallback.ts`, `token-budget.ts` that don't exist; either implement or update docs.
6. **Tests currently require a live Postgres** (`ai_companion_test`). Verify they run in CI before merge.
7. Run `npm run typecheck`, `npm test`, and `npm run build` before declaring any milestone complete (per AGENTS.md section 14).

---

## Files of Note

| Area | Key files |
|------|-----------|
| Schema / DB | `db/schema.ts`, `db/index.ts`, `db/migrations/0000-0003/*.sql` |
| Auth | `lib/auth/{schemas,password,session,get-user}.ts`, `app/api/auth/{signup,login,logout,me}/route.ts` |
| Characters | `lib/characters/{schemas,service,client}.ts`, `app/api/characters/{route.ts,[id]/route.ts}` |
| Conversations / AI | `lib/conversations/service.ts`, `lib/ai/{gateway,config,context,memory,prompts,streaming,types,models}.ts`, `lib/ai/providers/{zrok,openrouter,ollama}.ts`, `app/api/conversations/`, `app/api/ai/models/route.ts` |
| Settings | `lib/settings/{schemas,service}.ts`, `app/api/settings/route.ts` |
| OpenAPI | `lib/openapi.ts`, `app/api/docs/route.ts`, `app/api/openapi.json/route.ts` |
| UI | `components/{landing,auth,characters,chat,settings}/`, `app/(auth)/`, `app/app/{page,characters,chat,settings}/` |
| Tests | `tests/{auth,characters,conversations,ai,settings,db}/*.test.ts` |
| Config | `package.json`, `tsconfig.json`, `next.config.ts`, `drizzle.config.ts`, `docker-compose.yml`, `.env.example` |
`https://github.com/7api/uncensored-ai-api#pricing`
    