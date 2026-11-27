"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { db, schema } from "@/lib/db";

export type UploadState = { error?: string };

export async function uploadDocument(_prev: UploadState, formData: FormData): Promise<UploadState> {
  const file = formData.get("file");
  const pasted = String(formData.get("text") ?? "").trim();
  let filename = String(formData.get("filename") ?? "").trim();
  let content = pasted;
  let size = Buffer.byteLength(pasted);

  if (file instanceof File && file.size > 0) {
    filename ||= file.name;
    size = file.size;
    const isText = file.type.startsWith("text/") || /\.(txt|md)$/i.test(file.name);
    if (!isText) {
      // 🚧 No text extraction for PDFs or images yet. (Mission: Docling, or the model's vision!)
      return { error: `Can't read "${file.name}" yet: only .txt and .md files are supported. PDF and scan reading isn't built.` };
    }
    content = await file.text();
  }

  if (!content) return { error: "Choose a .txt/.md file or paste some text." };
  filename ||= `pasted-${new Date().toISOString().slice(0, 10)}.txt`;

  const [doc] = await db.insert(schema.documents).values({ filename, content, sizeBytes: size }).returning();
  revalidatePath("/");
  redirect(`/documents/${doc.id}`);
}
