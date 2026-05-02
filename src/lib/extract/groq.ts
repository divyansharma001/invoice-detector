import Groq from "groq-sdk";
import { invoiceSchema, emptyInvoice, type Invoice } from "@/lib/schema/invoice";

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

const SYSTEM_PROMPT = `You extract structured data from invoice text. Return ONLY valid JSON matching the schema below. Use null for any field that is missing or unclear — do not guess.

SCHEMA:
{
  "vendorName": string | null,            // company that issued the invoice
  "vendorAddress": string | null,         // single-line address of vendor
  "vendorEmail": string | null,
  "vendorPhone": string | null,
  "billToName": string | null,            // customer / bill-to party
  "billToAddress": string | null,
  "invoiceNumber": string | null,         // e.g. "INV-1023"
  "poNumber": string | null,              // purchase order number, if present
  "issueDate": string | null,             // YYYY-MM-DD
  "dueDate": string | null,               // YYYY-MM-DD
  "currency": string | null,              // 3-letter ISO code (USD, EUR, INR...) inferred from symbol or text
  "lineItems": [                          // each row in the items table
    { "description": string, "quantity": number | null, "unitPrice": number | null, "amount": number | null }
  ],
  "subtotal": number | null,
  "tax": number | null,                   // total tax amount
  "taxRate": number | null,               // percentage as a number, e.g. 18 for 18%
  "discount": number | null,
  "shipping": number | null,
  "total": number | null,                 // grand total
  "paymentTerms": string | null,          // e.g. "Net 30"
  "notes": string | null                  // any free-text notes/memo
}

RULES:
- Numbers: pure numbers, no currency symbols, no thousands separators.
- Dates: YYYY-MM-DD. Convert formats like "12/04/2026" by considering surrounding context (US vs intl). If ambiguous, prefer the order matching the document's locale, otherwise leave null.
- Line items: only actual product/service rows. Do not include subtotal/tax/total rows here.
- If the document is not an invoice, return all-null fields with an empty lineItems array.`;

export async function extractInvoice(text: string): Promise<Invoice> {
  if (!text || text.length < 20) {
    return emptyInvoice;
  }

  const completion = await groq.chat.completions.create({
    model: "llama-3.3-70b-versatile",
    temperature: 0,
    response_format: { type: "json_object" },
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      { role: "user", content: `Invoice text:\n\n${text.slice(0, 16000)}` },
    ],
  });

  const raw = completion.choices[0]?.message?.content ?? "{}";
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    parsed = {};
  }

  const result = invoiceSchema.safeParse(parsed);
  return result.success ? result.data : emptyInvoice;
}
