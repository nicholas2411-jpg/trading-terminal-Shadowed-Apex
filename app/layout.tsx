import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { GlobalSearchProvider } from "@/components/global-search/GlobalSearchProvider";
import { TerminalShell } from "@/components/TerminalShell";
import { AuthProvider } from "@/lib/auth/AuthContext";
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
  title: "Trading Terminal",
  description: "Bloomberg-style market terminal MVP",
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
      <body className="min-h-full">
        <GlobalSearchProvider>
          <AuthProvider>
            <TerminalShell>{children}</TerminalShell>
          </AuthProvider>
        </GlobalSearchProvider>
      </body>
    </html>
  );
}
