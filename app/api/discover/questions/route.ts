import { NextResponse } from "next/server";
import { getAuthUser } from "@/lib/auth/get-user";
import { questionnaireAnswersSchema } from "@/lib/discovery/schemas";
import { saveQuestionnaireResponses } from "@/lib/discovery/service";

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

  const parsed = questionnaireAnswersSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.issues },
      { status: 400 },
    );
  }

  await saveQuestionnaireResponses(user.id, parsed.data);

  return NextResponse.json({ success: true }, { status: 200 });
}
