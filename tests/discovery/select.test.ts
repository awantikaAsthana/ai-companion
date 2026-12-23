import { describe, it, after } from "node:test";
import assert from "node:assert/strict";
import { inArray } from "drizzle-orm";
import { db } from "../../db/index.js";
import { users, characters } from "../../db/schema.js";
import { createSession } from "../../lib/auth/session.js";
import * as SelectRoute from "../../app/api/discover/select/route.js";
import * as ProfileRoute from "../../app/api/discover/profile/route.js";

const createdUsers: string[] = [];

async function makeUser(label: string) {
  const [user] = await db
    .insert(users)
    .values({ email: `${label}-${Date.now()}@example.com`, passwordHash: "x" })
    .returning();
  createdUsers.push(user.id);
  const cookie = `session_id=${await createSession(user.id)}`;
  return { user, cookie };
}

function select(cookie: string, characterId: string) {
  return SelectRoute.POST(
    new Request("http://test/api/discover/select", {
      method: "POST",
      headers: { "Content-Type": "application/json", cookie },
      body: JSON.stringify({ characterId }),
    }),
  );
}

describe("selecting a companion", () => {
  after(async () => {
    // Removes only this test's users and their characters.
    await db.delete(users).where(inArray(users.id, createdUsers));
  });

  it("protects private characters and never returns the prompt", async () => {
    const owner = await makeUser("owner");
    const other = await makeUser("other");
    const [char] = await db
      .insert(characters)
      .values({ creatorId: owner.user.id, name: "Secret", systemPrompt: "TOP SECRET" })
      .returning();

    assert.equal((await select(other.cookie, char.id)).status, 404);
    assert.equal((await select(owner.cookie, char.id)).status, 200);

    const res = await ProfileRoute.GET(
      new Request("http://test/api/discover/profile", { headers: { cookie: owner.cookie } }),
    );
    const body = await res.json();
    assert.equal(body.selectedCharacter.name, "Secret");
    assert.ok(!JSON.stringify(body).includes("TOP SECRET"));
  });
});
