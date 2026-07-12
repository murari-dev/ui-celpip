import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/Navbar";
import BackendWakeup from "@/components/BackendWakeup";

export const metadata: Metadata = {
  title: "Vocabulary Flashcards",
  description: "Learn and practice vocabulary with flashcards and journal",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full">
      <body className="min-h-full flex flex-col bg-slate-100">
        <BackendWakeup>
          <Navbar />
          <main className="flex-1 container mx-auto px-4 py-6 max-w-5xl">
            {children}
          </main>
        </BackendWakeup>
      </body>
    </html>
  );
}
