import type { Metadata } from "next";
import Link from "next/link";
import { FileText, LayoutDashboard, Upload } from "lucide-react";
import "./globals.css";

export const metadata: Metadata = {
  title: "Invoice Automator",
  description: "Upload, extract, review, submit.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col">
        <header className="border-b border-line bg-white">
          <div className="max-w-6xl mx-auto px-6 h-14 flex items-center justify-between">
            <Link href="/" className="flex items-center gap-2 font-semibold">
              <FileText className="h-5 w-5 text-accent" />
              <span>Invoice Automator</span>
            </Link>
            <nav className="flex items-center gap-6 text-sm">
              <Link href="/" className="flex items-center gap-1.5 text-muted hover:text-ink">
                <Upload className="h-4 w-4" /> Upload
              </Link>
              <Link href="/dashboard" className="flex items-center gap-1.5 text-muted hover:text-ink">
                <LayoutDashboard className="h-4 w-4" /> Dashboard
              </Link>
            </nav>
          </div>
        </header>
        <main className="flex-1">{children}</main>
      </body>
    </html>
  );
}
