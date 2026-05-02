# Invoice Automator

Upload a PDF invoice → AI extracts the fields (Groq Llama 3.3 70B) → review & edit in a side-by-side form → submit → see it on the dashboard.

## Stack

- Next.js 15 (App Router) + TypeScript + Tailwind
- Neon Postgres + Drizzle ORM
- Vercel Blob for PDF storage
- Groq SDK (llama-3.3-70b-versatile, JSON mode)
- `unpdf` for serverless-friendly PDF text extraction
- react-hook-form + Zod for the review form

## Run locally

1. Copy env file:

   ```bash
   cp .env.example .env.local
   ```

   Fill in:
   - `DATABASE_URL` from [Neon](https://neon.tech) (any free project works).
   - `BLOB_READ_WRITE_TOKEN` — in Vercel: Storage → Create Blob store → `.env.local` tab.
   - `GROQ_API_KEY` from [console.groq.com/keys](https://console.groq.com/keys).

2. Install + push schema + run:

   ```bash
   npm install
   npm run db:push
   npm run dev
   ```

3. Open http://localhost:3000.

## Deploy to Vercel

1. Push this repo to GitHub.
2. Import into Vercel.
3. Add the same three env vars in Project Settings → Environment Variables.
4. In Storage tab: connect your Neon DB and Blob store (or paste the URLs/tokens).
5. Run `npm run db:push` once locally pointing at the production `DATABASE_URL` to create the table.

## Accuracy notes

- **Text-first**: PDFs with embedded text (most digital invoices) extract very accurately because we feed clean text to the LLM, not OCR'd noise.
- **Image-only PDFs** (scans / phone photos exported as PDF) currently surface a friendly error. To support those, add a vision-model fallback (Groq's `llama-4-scout` or `llama-4-maverick`) — the extraction module is structured so you can drop in a `extractInvoiceVision()` next to `extractInvoice()`.
- **Arithmetic validator** flags rows where `qty × unit ≠ amount`, where line items don't sum to subtotal, and where `subtotal + tax + shipping − discount ≠ total`. Flagged fields are highlighted on the form.
- **Side-by-side review** is the safety net — the human eye catches the last 5–15% the model misses.

## Project structure

```
src/
  app/
    page.tsx                  upload
    review/[id]/page.tsx      side-by-side review form
    dashboard/page.tsx        list of submitted invoices
    actions.ts                server actions: upload, extract, submit
  components/
    upload-dropzone.tsx
    review-form.tsx
  lib/
    db/                       drizzle schema + neon client
    schema/invoice.ts         zod schema (single source of truth)
    extract/
      pdf.ts                  unpdf text extraction
      groq.ts                 LLM extraction with JSON mode
      validate.ts             arithmetic checks → field warnings
```
