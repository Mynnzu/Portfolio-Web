import type { Metadata } from "next";
import { Geist_Mono, Space_Grotesk } from "next/font/google";
import RadioShell from "@/components/RadioShell";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const geistMono = Geist_Mono({
  variable: "--font-mono-code",
  subsets: ["latin"],
  weight: ["400", "500"],
});

export const metadata: Metadata = {
  title: "muhaimin.dev — Abdul Muhaimin | Junior Software Developer",
  description:
    "Interactive spatial portfolio of Abdul Muhaimin, a junior software developer based in Kuala Lumpur building full-stack web and AI products.",
  openGraph: {
    title: "muhaimin.dev — Abdul Muhaimin | Junior Software Developer",
    description:
      "Interactive spatial portfolio of Abdul Muhaimin: Cutimate, DeenSeek, Aura, and software engineering craft from Kuala Lumpur.",
    type: "website",
    url: "https://muhaimin.dev",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${spaceGrotesk.variable} ${geistMono.variable} antialiased`}
    >
      <body className="min-h-screen bg-[#050507] text-white">
        <RadioShell>{children}</RadioShell>
      </body>
    </html>
  );
}
