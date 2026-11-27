import Link from "next/link";
import { FileText, Search } from "lucide-react";
import { Highlight } from "@/components/app/highlight";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { countDocuments, formatDate, formatSize, listDocuments, PAGE_SIZE, searchDocuments } from "@/lib/documents";

export default async function DocumentsPage({ searchParams }: PageProps<"/">) {
  const { q, page: pageParam } = (await searchParams) as { q?: string; page?: string };
  const query = q?.trim() ?? "";
  const page = Math.max(1, Number(pageParam) || 1);
  const total = await countDocuments();
  const rows = query ? await searchDocuments(query, page) : await listDocuments(page);
  const pages = Math.ceil(total / PAGE_SIZE);

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Documents</h1>
        <p className="text-sm text-muted-foreground">
          {total} documents. Search works on exact keywords and filenames only.
        </p>
      </div>

      <form className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input name="q" defaultValue={query} placeholder='Search e.g. "termination" or "BlueWave"' className="pl-9" />
        </div>
        <Button type="submit">Search</Button>
        {query && (
          <Button variant="ghost" asChild>
            <Link href="/">Clear</Link>
          </Button>
        )}
      </form>

      {query && <p className="text-sm text-muted-foreground">{rows.length} result{rows.length === 1 ? "" : "s"} for “{query}”</p>}

      <div className="rounded-lg border bg-background">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>File</TableHead>
              <TableHead className="hidden sm:table-cell">Type</TableHead>
              <TableHead className="hidden md:table-cell">Uploaded</TableHead>
              <TableHead className="hidden md:table-cell text-right">Size</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.length === 0 && (
              <TableRow>
                <TableCell colSpan={4} className="py-10 text-center text-muted-foreground">
                  No documents match. (Keyword search can&apos;t find meaning, only exact words.)
                </TableCell>
              </TableRow>
            )}
            {rows.map((d) => (
              <TableRow key={d.id}>
                <TableCell className="max-w-0 w-full">
                  <Link href={`/documents/${d.id}`} className="flex items-center gap-2 font-medium hover:underline">
                    <FileText className="size-4 shrink-0 text-muted-foreground" />
                    <span className="truncate">{d.filename}</span>
                  </Link>
                  {"snippet" in d && typeof d.snippet === "string" && (
                    <p className="mt-1 line-clamp-2 whitespace-normal text-xs text-muted-foreground">
                      <Highlight text={d.snippet} />
                    </p>
                  )}
                </TableCell>
                <TableCell className="hidden sm:table-cell">
                  {d.docType ? <Badge variant="secondary">{d.docType}</Badge> : <span className="text-muted-foreground">—</span>}
                </TableCell>
                <TableCell className="hidden md:table-cell whitespace-nowrap text-muted-foreground">{formatDate(d.uploadedAt)}</TableCell>
                <TableCell className="hidden md:table-cell text-right text-muted-foreground">{formatSize(d.sizeBytes)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {!query && pages > 1 && (
        <div className="flex items-center justify-between text-sm">
          <Button variant="outline" size="sm" asChild disabled={page <= 1}>
            <Link href={`/?page=${page - 1}`} aria-disabled={page <= 1} className={page <= 1 ? "pointer-events-none opacity-50" : ""}>← Previous</Link>
          </Button>
          <span className="text-muted-foreground">Page {page} of {pages}</span>
          <Button variant="outline" size="sm" asChild>
            <Link href={`/?page=${page + 1}`} className={page >= pages ? "pointer-events-none opacity-50" : ""}>Next →</Link>
          </Button>
        </div>
      )}
    </div>
  );
}
