import { NextResponse } from "next/server";
import { getAuthUser } from "@/lib/auth/get-user";
import { getUserDiscoveryProfile } from "@/lib/discovery/service";
import { recommendCharacters } from "@/lib/discovery/recommendation";
import { DISCOVERY_CHARACTERS } from "@/lib/discovery/characters";

export async function GET(request: Request) {
  const user = await getAuthUser(request);
  if (!user) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const profile = await getUserDiscoveryProfile(user.id);
  const answers = profile.questionnaireResponses;

  const recommendations = recommendCharacters(answers, DISCOVERY_CHARACTERS);

  return NextResponse.json({
    recommendations,
    hasAnswered: Object.keys(answers).length > 0,
  });
}
