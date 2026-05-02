import { z } from "zod";

const num = z.union([z.number(), z.string()]).nullable().optional().transform((v) => {
  if (v === null || v === undefined || v === "") return null;
  const n = typeof v === "number" ? v : Number(String(v).replace(/[^0-9.\-]/g, ""));
  return Number.isFinite(n) ? n : null;
});

const str = z.string().nullable().optional().transform((v) => (v ? String(v).trim() : null));

export const lineItemSchema = z.object({
  description: str,
  quantity: num,
  unitPrice: num,
  amount: num,
});

export const invoiceSchema = z.object({
  vendorName: str,
  vendorAddress: str,
  vendorEmail: str,
  vendorPhone: str,
  billToName: str,
  billToAddress: str,
  invoiceNumber: str,
  poNumber: str,
  issueDate: str,
  dueDate: str,
  currency: str,
  lineItems: z.array(lineItemSchema).default([]),
  subtotal: num,
  tax: num,
  taxRate: num,
  discount: num,
  shipping: num,
  total: num,
  paymentTerms: str,
  notes: str,
});

export type Invoice = z.infer<typeof invoiceSchema>;
export type LineItem = z.infer<typeof lineItemSchema>;

export const emptyInvoice: Invoice = {
  vendorName: null,
  vendorAddress: null,
  vendorEmail: null,
  vendorPhone: null,
  billToName: null,
  billToAddress: null,
  invoiceNumber: null,
  poNumber: null,
  issueDate: null,
  dueDate: null,
  currency: null,
  lineItems: [],
  subtotal: null,
  tax: null,
  taxRate: null,
  discount: null,
  shipping: null,
  total: null,
  paymentTerms: null,
  notes: null,
};
