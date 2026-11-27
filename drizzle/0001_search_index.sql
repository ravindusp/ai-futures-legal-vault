-- Full-text search index over filename + content (keyword search)
CREATE INDEX IF NOT EXISTS "documents_search_idx" ON "documents" USING gin (to_tsvector('english', "filename" || ' ' || "content"));
