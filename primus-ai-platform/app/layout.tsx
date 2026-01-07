import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import AuthProvider from "@/components/providers/SessionProvider";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Primus Solutions - AI-Powered Tools for Everyone",
  description: "Generate text, images, voice, video, and more with our comprehensive suite of AI tools. Pay only for what you use.",
  keywords: ["AI", "artificial intelligence", "text generation", "image generation", "voice synthesis", "AI tools", "Primus Solutions"],
  authors: [{ name: "Primus Solutions" }],
  openGraph: {
    title: "Primus Solutions - AI-Powered Tools for Everyone",
    description: "Generate text, images, voice, video, and more with our comprehensive suite of AI tools.",
    type: "website",
    siteName: "Primus Solutions",
  },
  twitter: {
    card: "summary_large_image",
    title: "Primus Solutions - AI-Powered Tools for Everyone",
    description: "Generate text, images, voice, video, and more with our comprehensive suite of AI tools.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-slate-950 text-white`}
      >
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
