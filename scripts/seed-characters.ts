import { config } from "dotenv";

// Same file the app and drizzle-kit use. Variables already set take priority.
config({ path: ".env.local" });

// Imported after config so DATABASE_URL is set when the connection is created.
const { seedDiscoveryCharacters } = await import("../lib/discovery/seed.js");

const count = await seedDiscoveryCharacters();
console.log(`Seeded ${count} characters.`);
process.exit(0);
