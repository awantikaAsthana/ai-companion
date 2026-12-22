import { NextResponse } from "next/server";
import { getAuthUser } from "@/lib/auth/get-user";
import { getUserDiscoveryProfile, getSelectedCharacter } from "@/lib/discovery/service";

export async function GET(request: Request) {
  const user = await getAuthUser(request);
  if (!user) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const profile = await getUserDiscoveryProfile(user.id);
  const selected = await getSelectedCharacter(user.id);

  return NextResponse.json({
    ...profile,
    selectedCharacter: selected,
  });
}
