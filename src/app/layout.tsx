import type { Metadata } from "next";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { Providers } from "@/components/Providers";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "STRIDE — Modern Essentials & Lifestyle Store",
    template: "%s | STRIDE",
  },
  description: "STRIDE — Curated modern e-commerce experience built with Next.js App Router, TypeScript, Tailwind CSS, and MongoDB",
  icons: {
    icon: "/favicon.jpg",
  },
};

export default function RootLayout({
  children,
  modal,
}: {
  children: React.ReactNode;
  modal: React.ReactNode;
}) {
  return (
    <html lang="en" className="h-full antialiased" suppressHydrationWarning>
      <body className="min-h-full flex flex-col font-sans bg-slate-50 dark:bg-slate-950 text-[#0a1628] dark:text-slate-100 transition-colors duration-200">
        <Providers>
          <Navbar />
          <main className="flex-1 w-full relative z-0">{children}</main>
          {modal}
          <Footer />
        </Providers>
      </body>
    </html>
  );
}
