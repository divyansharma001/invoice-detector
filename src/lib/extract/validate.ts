import type { Invoice } from "@/lib/schema/invoice";

export type FieldWarning = { field: string; message: string };

const APPROX = 0.02;

function approxEqual(a: number, b: number) {
  const denom = Math.max(Math.abs(a), Math.abs(b), 1);
  return Math.abs(a - b) / denom <= APPROX;
}

export function validateInvoiceMath(inv: Invoice): FieldWarning[] {
  const warnings: FieldWarning[] = [];

  const lineSum = inv.lineItems.reduce((acc, li) => acc + (li.amount ?? 0), 0);
  if (inv.subtotal != null && inv.lineItems.length > 0 && !approxEqual(lineSum, inv.subtotal)) {
    warnings.push({
      field: "subtotal",
      message: `Line items sum to ${lineSum.toFixed(2)} but subtotal is ${inv.subtotal.toFixed(2)}`,
    });
  }

  if (inv.total != null) {
    const expected =
      (inv.subtotal ?? lineSum) +
      (inv.tax ?? 0) +
      (inv.shipping ?? 0) -
      (inv.discount ?? 0);
    if (!approxEqual(expected, inv.total)) {
      warnings.push({
        field: "total",
        message: `Subtotal + tax + shipping − discount = ${expected.toFixed(2)} but total is ${inv.total.toFixed(2)}`,
      });
    }
  }

  for (const li of inv.lineItems) {
    if (li.quantity != null && li.unitPrice != null && li.amount != null) {
      if (!approxEqual(li.quantity * li.unitPrice, li.amount)) {
        warnings.push({
          field: "lineItems",
          message: `"${li.description ?? "(item)"}": ${li.quantity} × ${li.unitPrice} ≠ ${li.amount}`,
        });
      }
    }
  }

  return warnings;
}
