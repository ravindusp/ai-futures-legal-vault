import { desc, eq, sql } from "drizzle-orm";
import { db, schema } from "@/lib/db";

export const PAGE_SIZE = 25;

/** Keyword search (Postgres full-text). Finds words, not meaning. */
export async function searchDocuments(q: string, page = 1) {
  const query = sql`websearch_to_tsquery('english', ${q})`;
  const vector = sql`to_tsvector('english', ${schema.documents.filename} || ' ' || ${schema.documents.content})`;
  return db
    .select({
      id: schema.documents.id,
      filename: schema.documents.filename,
      docType: schema.documents.docType,
      sizeBytes: schema.documents.sizeBytes,
      uploadedAt: schema.documents.uploadedAt,
      // «» mark the matched words (rendered as highlights)
      snippet: sql<string>`ts_headline('english', ${schema.documents.content}, ${query}, 'MaxFragments=1,MaxWords=28,MinWords=12,StartSel=«,StopSel=»')`,
    })
    .from(schema.documents)
    .where(sql`${vector} @@ ${query}`)
    .orderBy(sql`ts_rank(${vector}, ${query}) desc`)
    .limit(PAGE_SIZE)
    .offset((page - 1) * PAGE_SIZE);
}

export async function listDocuments(page = 1) {
  return db
    .select({
      id: schema.documents.id,
      filename: schema.documents.filename,
      docType: schema.documents.docType,
      sizeBytes: schema.documents.sizeBytes,
      uploadedAt: schema.documents.uploadedAt,
    })
    .from(schema.documents)
    .orderBy(desc(schema.documents.uploadedAt))
    .limit(PAGE_SIZE)
    .offset((page - 1) * PAGE_SIZE);
}

export async function countDocuments() {
  const [row] = await db.select({ n: sql<number>`count(*)::int` }).from(schema.documents);
  return row.n;
}

export async function getDocument(id: number) {
  const [doc] = await db.select().from(schema.documents).where(eq(schema.documents.id, id));
  return doc;
}

export const formatSize = (b: number) => (b > 1_000_000 ? `${(b / 1_000_000).toFixed(1)} MB` : `${Math.round(b / 1000)} KB`);
export const formatDate = (d: Date) => d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
