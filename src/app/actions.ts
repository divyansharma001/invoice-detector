"use server";

import { put } from "@vercel/blob";
import { eq, desc } from "drizzle-orm";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { db, schema } from "@/lib/db";
import { extractPdfText } from "@/lib/extract/pdf";
import { extractInvoice } from "@/lib/extract/groq";
import { invoiceSchema, type Invoice } from "@/lib/schema/invoice";

export async function uploadAndExtract(formData: FormData) {
  const file = formData.get("file");
  if (!(file instanceof File)) throw new Error("No file uploaded.");
  if (file.type !== "application/pdf") throw new Error("Only PDF files are supported.");
  if (file.size > 8 * 1024 * 1024) throw new Error("File too large (max 8 MB).");

  const buffer = await file.arrayBuffer();

  const blob = await put(`invoices/${Date.now()}-${file.name}`, file, {
    access: "public",
    addRandomSuffix: true,
  });

  const [row] = await db
    .insert(schema.invoices)
    .values({
      fileName: file.name,
      fileUrl: blob.url,
      status: "extracting",
    })
    .returning({ id: schema.invoices.id });

  try {
    const text = await extractPdfText(buffer);
    if (!text || text.length < 20) {
      await db
        .update(schema.invoices)
        .set({
          status: "failed",
          errorMessage:
            "No extractable text in PDF. This looks like a scanned/image-only invoice — vision OCR isn't enabled in this prototype.",
          updatedAt: new Date(),
        })
        .where(eq(schema.invoices.id, row.id));
    } else {
      const data = await extractInvoice(text);
      await db
        .update(schema.invoices)
        .set({ status: "review", data, updatedAt: new Date() })
        .where(eq(schema.invoices.id, row.id));
    }
  } catch (err) {
    await db
      .update(schema.invoices)
      .set({
        status: "failed",
        errorMessage: err instanceof Error ? err.message : "Extraction failed",
        updatedAt: new Date(),
      })
      .where(eq(schema.invoices.id, row.id));
  }

  redirect(`/review/${row.id}`);
}

export async function submitInvoice(id: string, data: Invoice) {
  const parsed = invoiceSchema.parse(data);
  await db
    .update(schema.invoices)
    .set({ data: parsed, status: "submitted", updatedAt: new Date() })
    .where(eq(schema.invoices.id, id));
  revalidatePath("/dashboard");
  redirect("/dashboard");
}

export async function getInvoice(id: string) {
  const [row] = await db.select().from(schema.invoices).where(eq(schema.invoices.id, id)).limit(1);
  return row ?? null;
}

export async function listInvoices() {
  return db
    .select()
    .from(schema.invoices)
    .orderBy(desc(schema.invoices.createdAt))
    .limit(100);
}
