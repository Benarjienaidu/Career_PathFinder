import type { Metadata } from "next";
import "./globals.css";
import { CPProvider } from "@/components/CPProvider";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { AIAssistantWidget } from "@/components/AIAssistantWidget";

export const metadata: Metadata = {
  title: {
    default: "Career Pathfinder — Personalized Career Discovery & Roadmap",
    template: "%s | Career Pathfinder",
  },
  description:
    "Discover your best-fit career with real ML scoring, build adaptive daily roadmaps, verify skills, and practice interviews.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-scroll-behavior="smooth" suppressHydrationWarning>
      <body className="flex min-h-screen flex-col font-sans antialiased">
        <CPProvider>
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
          <AIAssistantWidget />
        </CPProvider>
      </body>
    </html>
  );
}
