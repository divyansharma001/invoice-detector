"use client";

import { useState, useTransition } from "react";
import { useFieldArray, useForm, type UseFormRegister } from "react-hook-form";
import { Plus, Trash2, AlertTriangle, Loader2, Save } from "lucide-react";
import type { Invoice } from "@/lib/schema/invoice";
import type { FieldWarning } from "@/lib/extract/validate";
import { cn } from "@/lib/utils";

type Props = {
  initial: Invoice;
  warnings: FieldWarning[];
  action: (values: Invoice) => Promise<void>;
};

export default function ReviewForm({ initial, warnings, action }: Props) {
  const { register, handleSubmit, control } = useForm<Invoice>({ defaultValues: initial });
  const { fields, append, remove } = useFieldArray({ control, name: "lineItems" });
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const warnedFields = new Set(warnings.map((w) => w.field));

  function onSubmit(values: Invoice) {
    setError(null);
    startTransition(async () => {
      try {
        const cleaned: Invoice = {
          ...values,
          lineItems: values.lineItems.map((li) => ({
            description: li.description ?? null,
            quantity: numOrNull(li.quantity),
            unitPrice: numOrNull(li.unitPrice),
            amount: numOrNull(li.amount),
          })),
          subtotal: numOrNull(values.subtotal),
          tax: numOrNull(values.tax),
          taxRate: numOrNull(values.taxRate),
          discount: numOrNull(values.discount),
          shipping: numOrNull(values.shipping),
          total: numOrNull(values.total),
        };
        await action(cleaned);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Save failed");
      }
    });
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {warnings.length > 0 && (
        <div className="rounded-lg border border-warn/40 bg-warnBg/50 p-4">
          <div className="flex items-start gap-2">
            <AlertTriangle className="h-4 w-4 text-warn flex-shrink-0 mt-0.5" />
            <div className="text-sm">
              <div className="font-medium text-ink">Some numbers look off — please verify:</div>
              <ul className="mt-1 list-disc list-inside text-muted space-y-0.5">
                {warnings.map((w, i) => (
                  <li key={i}>{w.message}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      <Section title="Vendor">
        <Field label="Name" name="vendorName" register={register} warned={warnedFields} />
        <Field label="Address" name="vendorAddress" register={register} warned={warnedFields} />
        <Field label="Email" name="vendorEmail" register={register} warned={warnedFields} />
        <Field label="Phone" name="vendorPhone" register={register} warned={warnedFields} />
      </Section>

      <Section title="Bill to">
        <Field label="Name" name="billToName" register={register} warned={warnedFields} />
        <Field label="Address" name="billToAddress" register={register} warned={warnedFields} />
      </Section>

      <Section title="Invoice details">
        <Field label="Invoice #" name="invoiceNumber" register={register} warned={warnedFields} />
        <Field label="PO #" name="poNumber" register={register} warned={warnedFields} />
        <Field label="Issue date" name="issueDate" register={register} warned={warnedFields} type="date" />
        <Field label="Due date" name="dueDate" register={register} warned={warnedFields} type="date" />
        <Field label="Currency" name="currency" register={register} warned={warnedFields} />
        <Field label="Payment terms" name="paymentTerms" register={register} warned={warnedFields} />
      </Section>

      <Section title="Line items">
        <div className="col-span-2 space-y-2">
          {fields.length === 0 && <p className="text-sm text-muted">No line items extracted.</p>}
          {fields.map((field, i) => (
            <div key={field.id} className="grid grid-cols-12 gap-2 items-start">
              <input
                {...register(`lineItems.${i}.description` as const)}
                placeholder="Description"
                className="col-span-5 input"
              />
              <input
                {...register(`lineItems.${i}.quantity` as const)}
                placeholder="Qty"
                inputMode="decimal"
                className="col-span-2 input"
              />
              <input
                {...register(`lineItems.${i}.unitPrice` as const)}
                placeholder="Unit"
                inputMode="decimal"
                className="col-span-2 input"
              />
              <input
                {...register(`lineItems.${i}.amount` as const)}
                placeholder="Amount"
                inputMode="decimal"
                className={cn("col-span-2 input", warnedFields.has("lineItems") && "field-warn")}
              />
              <button
                type="button"
                onClick={() => remove(i)}
                className="col-span-1 h-9 inline-flex items-center justify-center text-muted hover:text-red-600"
                aria-label="Remove line"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
          <button
            type="button"
            onClick={() => append({ description: "", quantity: null, unitPrice: null, amount: null })}
            className="inline-flex items-center gap-1.5 text-sm text-accent hover:underline mt-2"
          >
            <Plus className="h-4 w-4" /> Add line
          </button>
        </div>
      </Section>

      <Section title="Totals">
        <Field label="Subtotal" name="subtotal" register={register} warned={warnedFields} />
        <Field label="Tax" name="tax" register={register} warned={warnedFields} />
        <Field label="Tax rate (%)" name="taxRate" register={register} warned={warnedFields} />
        <Field label="Discount" name="discount" register={register} warned={warnedFields} />
        <Field label="Shipping" name="shipping" register={register} warned={warnedFields} />
        <Field label="Total" name="total" register={register} warned={warnedFields} />
      </Section>

      <Section title="Notes">
        <div className="col-span-2">
          <textarea
            {...register("notes")}
            rows={3}
            className="input w-full resize-none"
          />
        </div>
      </Section>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <div className="flex justify-end gap-3 pt-2">
        <button
          type="submit"
          disabled={pending}
          className="inline-flex items-center gap-2 rounded-lg bg-accent text-white px-5 py-2.5 font-medium disabled:opacity-50 hover:bg-accent/90 transition-colors"
        >
          {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          Submit invoice
        </button>
      </div>

      <style>{`
        .input {
          height: 36px;
          padding: 0 10px;
          border-radius: 6px;
          border: 1px solid #e7e5e4;
          background: #fff;
          font-size: 14px;
          color: #0c0a09;
          outline: none;
        }
        .input:focus { border-color: #0f766e; box-shadow: 0 0 0 3px rgba(15,118,110,0.12); }
        textarea.input { height: auto; padding: 8px 10px; }
      `}</style>
    </form>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-lg border border-line bg-white p-5">
      <h3 className="text-sm font-semibold text-ink mb-4">{title}</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">{children}</div>
    </div>
  );
}

function Field({
  label,
  name,
  register,
  warned,
  type = "text",
}: {
  label: string;
  name: keyof Invoice;
  register: UseFormRegister<Invoice>;
  warned: Set<string>;
  type?: string;
}) {
  return (
    <label className={cn("block", warned.has(name) && "field-warn")}>
      <span className="block text-xs font-medium text-muted mb-1">{label}</span>
      <input type={type} {...register(name as never)} className="input w-full" />
    </label>
  );
}

function numOrNull(v: unknown): number | null {
  if (v === null || v === undefined || v === "") return null;
  const n = typeof v === "number" ? v : Number(String(v).replace(/[^0-9.\-]/g, ""));
  return Number.isFinite(n) ? n : null;
}
