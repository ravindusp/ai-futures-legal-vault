import { ask } from "@/lib/ai";
import { aiError, aiJson } from "@/lib/ai-response";
import { getDocument } from "@/lib/documents";
import { SUMMARIZE_SYSTEM } from "@/lib/prompts";

/**
 * 👋 START HERE. This is the vault's only AI feature right now.
 * It reads ONE document and returns plain text.
 * The model can't search the vault, compare documents, or answer questions across them… yet.
 */
export async function POST(req: Request) {
  try {
    const { id } = (await req.json()) as { id: number };
    const doc = await getDocument(id);
    if (!doc) return Response.json({ error: "Document not found" }, { status: 404 });

    const { text, usage } = await ask(SUMMARIZE_SYSTEM, `Filename: ${doc.filename}\n\n${doc.content}`, {
      route: "summarize",
    });
    return aiJson({ text }, usage);
  } catch (err) {
    return aiError(err);
  }
}
