/**
 * Seeds the database ONCE. Safe to run on every deploy (`--if-empty`).
 * Runs automatically when the app starts (see scripts/db-setup.ts).
 */
import { config } from "dotenv";
config({ path: ".env.local" });
config();

import { eq } from "drizzle-orm";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { getDb, schema } from "../lib/db";

type SeedDoc = { filename: string; content: string; sizeBytes: number; uploadedAt: string };

async function main() {
  const db = getDb();
  const onlyIfEmpty = process.argv.includes("--if-empty");

  const [seeded] = await db.select().from(schema.meta).where(eq(schema.meta.key, "seeded"));
  if (seeded && onlyIfEmpty) {
    console.log("✓ Database already seeded, skipping");
    return;
  }
  if (seeded && process.env.CONFIRM_WIPE !== "yes") {
    console.error(
      "\n✋ Refusing to seed: this database already has data, and seeding DELETES ALL OF IT.\n" +
        "   Your laptop and your live site share this database, so this would wipe your live app too.\n" +
        "   If you really want to start over: CONFIRM_WIPE=yes npm run db:reset\n"
    );
    process.exit(1);
  }

  const docs = JSON.parse(readFileSync(join(process.cwd(), "seed/documents.json"), "utf8")) as SeedDoc[];

  await db.transaction(async (tx) => {
    await tx.delete(schema.documents);
    await tx.insert(schema.documents).values(
      docs.map((d) => ({ filename: d.filename, content: d.content, sizeBytes: d.sizeBytes, uploadedAt: new Date(d.uploadedAt) }))
    );
    await tx
      .insert(schema.meta)
      .values({ key: "seeded", value: new Date().toISOString() })
      .onConflictDoUpdate({ target: schema.meta.key, set: { value: new Date().toISOString() } });
  });
  console.log(`✓ Seeded ${docs.length} documents`);
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("✗ Seeding failed:", err);
    process.exit(1);
  });
