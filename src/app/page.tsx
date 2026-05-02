import UploadDropzone from "@/components/upload-dropzone";
import { uploadAndExtract } from "./actions";

export default function HomePage() {
  return (
    <div className="max-w-3xl mx-auto px-6 py-16">
      <div className="mb-10">
        <h1 className="text-3xl font-semibold tracking-tight">Upload an invoice</h1>
        <p className="mt-2 text-muted">
          Drop a PDF and we&apos;ll extract the fields. You&apos;ll review and edit before saving.
        </p>
      </div>
      <UploadDropzone action={uploadAndExtract} />
      <div className="mt-8 text-sm text-muted">
        <p>
          <span className="font-medium text-ink">How it works:</span> we read text out of your PDF,
          send it to Groq (Llama 3.3 70B) for structured extraction, then show you a side-by-side
          form so you can verify and fix anything before submitting.
        </p>
      </div>
    </div>
  );
}
