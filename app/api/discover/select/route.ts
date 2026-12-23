import { NextResponse } from "next/server";
import { getAuthUser } from "@/lib/auth/get-user";
import { selectCompanionSchema } from "@/lib/discovery/schemas";
import { canSelectCharacter, selectCompanion } from "@/lib/discovery/service";

export async function POST(request: Request) {
  const user = await getAuthUser(request);
  if (!user) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = selectCompanionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.issues },
      { status: 400 },
    );
  }

  if (!(await canSelectCharacter(user.id, parsed.data.characterId))) {
    return NextResponse.json({ error: "Character not found" }, { status: 404 });
  }

  await selectCompanion(user.id, parsed.data.characterId);

  return NextResponse.json({ success: true }, { status: 200 });
}

export async function DELETE(request: Request) {
  const user = await getAuthUser(request);
  if (!user) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = selectCompanionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.issues },
      { status: 400 },
    );
  }

  await selectCompanion(user.id, null);

  return NextResponse.json({ success: true }, { status: 200 });
}
