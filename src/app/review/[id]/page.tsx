import { notFound } from "next/navigation";
import Link from "next/link";
import { AlertTriangle, ArrowLeft } from "lucide-react";
import { getInvoice, submitInvoice } from "@/app/actions";
import { emptyInvoice, type Invoice } from "@/lib/schema/invoice";
import { validateInvoiceMath } from "@/lib/extract/validate";
import ReviewForm from "@/components/review-form";

export default async function ReviewPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const row = await getInvoice(id);
  if (!row) notFound();

  if (row.status === "failed") {
    return (
      <div className="max-w-2xl mx-auto px-6 py-16">
        <Link href="/" className="inline-flex items-center gap-1 text-sm text-muted hover:text-ink mb-6">
          <ArrowLeft className="h-4 w-4" /> Back
        </Link>
        <div className="rounded-lg border border-line bg-warnBg/50 p-6">
          <div className="flex items-start gap-3">
            <AlertTriangle className="h-5 w-5 text-warn flex-shrink-0 mt-0.5" />
            <div>
              <h2 className="font-semibold">Couldn&apos;t extract this PDF</h2>
              <p className="mt-1 text-sm text-muted">{row.errorMessage}</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const data = (row.data as Invoice) ?? emptyInvoice;
  const warnings = validateInvoiceMath(data);

  async function save(values: Invoice) {
    "use server";
    await submitInvoice(id, values);
  }

  return (
    <div className="max-w-7xl mx-auto px-6 py-8">
      <div className="mb-6 flex items-center justify-between">
        <Link href="/" className="inline-flex items-center gap-1 text-sm text-muted hover:text-ink">
          <ArrowLeft className="h-4 w-4" /> Back
        </Link>
        <div className="text-sm text-muted">{row.fileName}</div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="lg:sticky lg:top-6 lg:h-[calc(100vh-7rem)]">
          <div className="rounded-lg border border-line bg-white overflow-hidden h-full">
            <iframe
              src={row.fileUrl}
              className="w-full h-full min-h-[80vh]"
              title="Invoice PDF"
            />
          </div>
        </div>
        <div>
          <ReviewForm initial={data} warnings={warnings} action={save} />
        </div>
      </div>
    </div>
  );
}
