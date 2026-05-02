"use client";

import { useRef, useState } from "react";
import { Upload, Loader2, FileText } from "lucide-react";
import { cn } from "@/lib/utils";

export default function UploadDropzone({
  action,
}: {
  action: (formData: FormData) => Promise<void>;
}) {
  const formRef = useRef<HTMLFormElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function pickFile(f: File | null) {
    setError(null);
    if (!f) return setFile(null);
    if (f.type !== "application/pdf") {
      setError("Only PDF files are supported.");
      return;
    }
    if (f.size > 8 * 1024 * 1024) {
      setError("File too large (max 8 MB).");
      return;
    }
    setFile(f);
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!file) return;
    setPending(true);
    setError(null);
    const fd = new FormData();
    fd.append("file", file);
    try {
      await action(fd);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
      setPending(false);
    }
  }

  return (
    <form ref={formRef} onSubmit={onSubmit}>
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          pickFile(e.dataTransfer.files?.[0] ?? null);
        }}
        onClick={() => inputRef.current?.click()}
        className={cn(
          "rounded-xl border-2 border-dashed p-12 text-center cursor-pointer bg-white transition-colors",
          dragOver ? "border-accent bg-teal-50" : "border-line hover:border-accent/50"
        )}
      >
        <input
          ref={inputRef}
          type="file"
          accept="application/pdf"
          className="hidden"
          onChange={(e) => pickFile(e.target.files?.[0] ?? null)}
        />
        {file ? (
          <div className="flex items-center justify-center gap-3 text-ink">
            <FileText className="h-6 w-6 text-accent" />
            <div className="text-left">
              <div className="font-medium">{file.name}</div>
              <div className="text-sm text-muted">{(file.size / 1024).toFixed(1)} KB</div>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-3 text-muted">
            <Upload className="h-8 w-8" />
            <div>
              <span className="font-medium text-ink">Click to upload</span> or drag a PDF here
            </div>
            <div className="text-xs">Max 8 MB</div>
          </div>
        )}
      </div>

      {error && <p className="mt-3 text-sm text-red-600">{error}</p>}

      <button
        type="submit"
        disabled={!file || pending}
        className="mt-6 w-full inline-flex items-center justify-center gap-2 rounded-lg bg-accent text-white py-3 font-medium disabled:opacity-50 disabled:cursor-not-allowed hover:bg-accent/90 transition-colors"
      >
        {pending ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" /> Extracting…
          </>
        ) : (
          "Upload & extract"
        )}
      </button>
    </form>
  );
}
