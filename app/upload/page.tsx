import { UploadForm } from "./upload-form";

export default function UploadPage() {
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Upload a document</h1>
        <p className="text-sm text-muted-foreground">Text files only for now. The document type is left blank.</p>
      </div>
      <UploadForm />
    </div>
  );
}
