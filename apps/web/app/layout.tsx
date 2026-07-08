import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Background } from "@/components/layout/Background";
import { ModeProvider } from "@/components/mode/ModeContext";
import { ModeTransition } from "@/components/mode/ModeTransition";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
const description =
  "Converse with RupakGPT, an AI that knows Rupak's projects, skills, and experience. Evaluate job fit, explore architecture, and more.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "RupakGPT — AI-Powered Developer Portfolio",
    template: "%s · RupakGPT",
  },
  description,
  keywords: [
    "Rupak Ghadiya",
    "developer portfolio",
    "AI portfolio",
    "full-stack engineer",
    "RAG",
    "Next.js",
    "FastAPI",
  ],
  authors: [{ name: "Rupak Ghadiya" }],
  openGraph: {
    type: "website",
    url: siteUrl,
    siteName: "RupakGPT",
    title: "RupakGPT — Talk to my AI",
    description,
  },
  twitter: {
    card: "summary_large_image",
    title: "RupakGPT — Talk to my AI",
    description,
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col text-white">
        <ModeProvider>
          <Background />
          <ModeTransition />
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
        </ModeProvider>
      </body>
    </html>
  );
}
