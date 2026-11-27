import Link from "next/link";
import { notFound } from "next/navigation";
import { SummarizeDocument } from "@/components/app/summarize-document";
import { Badge } from "@/components/ui/badge";
import { formatDate, formatSize, getDocument } from "@/lib/documents";

export default async function DocumentPage({ params }: PageProps<"/documents/[id]">) {
  const { id } = await params;
  const doc = await getDocument(Number(id));
  if (!doc) notFound();

  return (
    <div className="mx-auto grid max-w-6xl gap-6 lg:grid-cols-[1fr_340px]">
      <div className="min-w-0 space-y-4">
        <Link href="/" className="text-sm text-muted-foreground hover:underline">← All documents</Link>
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="break-all text-xl font-semibold">{doc.filename}</h1>
          {doc.docType && <Badge variant="secondary">{doc.docType}</Badge>}
        </div>
        <p className="text-xs text-muted-foreground">
          Uploaded {formatDate(doc.uploadedAt)} · {formatSize(doc.sizeBytes)}
        </p>
        {/* The "paper" */}
        <article className="rounded-sm border bg-white p-6 font-serif text-[15px] leading-relaxed text-zinc-900 shadow-sm sm:p-10">
          <div className="whitespace-pre-wrap break-words">{doc.content}</div>
        </article>
      </div>
      <aside className="space-y-4 lg:sticky lg:top-6 lg:self-start">
        <SummarizeDocument id={doc.id} />
      </aside>
    </div>
  );
}
