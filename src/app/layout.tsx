import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "ApexDocs — AI Document Assistant",
  description: "Upload PDFs, DOCX, images, and text files. Ask questions about your documents with AI-powered contextual answers.",
  keywords: ["AI", "document assistant", "NotebookLM", "PDF", "DOCX", "DeepSeek", "chat"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} dark antialiased h-full`}>
      <body className="h-full bg-background text-foreground transition-colors duration-300">
        {children}
      </body>
    </html>
  );
}
