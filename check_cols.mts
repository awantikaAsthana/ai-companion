import { db } from "./db";
import { sql } from "drizzle-orm";

async function main() {
  const r = await db.execute(sql`SELECT column_name FROM information_schema.columns WHERE table_name='users' ORDER BY column_name`);
  console.log(r.map((x: any) => x.column_name).join("\n"));
}

main().catch((e) => { console.error(e); process.exit(1); });
