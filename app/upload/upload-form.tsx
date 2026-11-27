"use client";

import { useActionState } from "react";
import { uploadDocument, type UploadState } from "./actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

export function UploadForm() {
  const [state, action, pending] = useActionState<UploadState, FormData>(uploadDocument, {});
  return (
    <Card>
      <CardContent>
        <form action={action} className="space-y-4">
          <div className="space-y-1">
            <label className="text-sm font-medium">File</label>
            <Input type="file" name="file" accept=".txt,.md,.pdf,image/*" />
          </div>
          <div className="text-center text-xs text-muted-foreground">or paste text</div>
          <Input name="filename" placeholder="Filename (optional)" />
          <Textarea name="text" rows={8} placeholder="Paste document text…" />
          {state.error && <p className="text-sm text-destructive">{state.error}</p>}
          <Button type="submit" disabled={pending}>{pending ? "Uploading…" : "Upload"}</Button>
        </form>
      </CardContent>
    </Card>
  );
}
