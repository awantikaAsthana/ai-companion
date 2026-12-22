import { NextResponse } from "next/server";
import { DISCOVERY_CHARACTERS } from "@/lib/discovery/characters";

export async function GET() {
  return NextResponse.json({
    characters: DISCOVERY_CHARACTERS.map((c) => ({
      id: c.id,
      name: c.name,
      tagline: c.tagline,
      description: c.description,
      avatarUrl: c.avatarUrl,
      appearanceStyle: c.appearanceStyle,
      personality: c.personality,
      interests: c.interests,
      energy: c.energy,
      communicationStyle: c.communicationStyle,
    })),
  });
}
