import Link from "next/link";
import { listInvoices } from "@/app/actions";
import { type Invoice } from "@/lib/schema/invoice";
import { formatCurrency, formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const rows = await listInvoices();

  return (
    <div className="max-w-6xl mx-auto px-6 py-10">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Submitted invoices</h1>
          <p className="text-muted text-sm mt-1">
            {rows.length} {rows.length === 1 ? "invoice" : "invoices"} on file
          </p>
        </div>
        <Link
          href="/"
          className="inline-flex items-center rounded-lg bg-accent text-white px-4 py-2 text-sm font-medium hover:bg-accent/90 transition-colors"
        >
          Upload new
        </Link>
      </div>

      {rows.length === 0 ? (
        <div className="rounded-lg border border-line bg-white p-12 text-center text-muted">
          No invoices yet. Upload one to get started.
        </div>
      ) : (
        <div className="rounded-lg border border-line bg-white overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-stone-50 text-muted text-xs uppercase tracking-wide">
              <tr>
                <Th>Vendor</Th>
                <Th>Invoice #</Th>
                <Th>Issue date</Th>
                <Th>Due date</Th>
                <Th className="text-right">Total</Th>
                <Th>Status</Th>
                <Th></Th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => {
                const data = (r.data as Invoice | null) ?? null;
                return (
                  <tr key={r.id} className="border-t border-line hover:bg-stone-50/50">
                    <Td className="font-medium">{data?.vendorName ?? "—"}</Td>
                    <Td>{data?.invoiceNumber ?? "—"}</Td>
                    <Td>{formatDate(data?.issueDate)}</Td>
                    <Td>{formatDate(data?.dueDate)}</Td>
                    <Td className="text-right font-mono">
                      {formatCurrency(data?.total ?? null, data?.currency ?? null)}
                    </Td>
                    <Td>
                      <StatusBadge status={r.status} />
                    </Td>
                    <Td>
                      <Link
                        href={`/review/${r.id}`}
                        className="text-accent hover:underline text-xs font-medium"
                      >
                        View
                      </Link>
                    </Td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function Th({ children, className = "" }: { children?: React.ReactNode; className?: string }) {
  return <th className={`text-left font-medium px-4 py-2.5 ${className}`}>{children}</th>;
}
function Td({ children, className = "" }: { children?: React.ReactNode; className?: string }) {
  return <td className={`px-4 py-3 ${className}`}>{children}</td>;
}

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    submitted: "bg-emerald-50 text-emerald-700 border-emerald-200",
    review: "bg-amber-50 text-amber-700 border-amber-200",
    extracting: "bg-blue-50 text-blue-700 border-blue-200",
    failed: "bg-red-50 text-red-700 border-red-200",
  };
  return (
    <span
      className={`inline-flex items-center rounded border px-2 py-0.5 text-xs font-medium ${
        styles[status] ?? "bg-stone-50 text-stone-700 border-stone-200"
      }`}
    >
      {status}
    </span>
  );
}
