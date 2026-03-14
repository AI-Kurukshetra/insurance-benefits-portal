import "./globals.css";

import type { Metadata } from "next";
import { Sora, DM_Sans } from "next/font/google";
import QueryProvider from "../providers/QueryProvider";
import RealtimeProvider from "../providers/RealtimeProvider";
import { Toaster } from "sonner";
import AuthProvider from "../hooks/auth.client";

const sora = Sora({
  subsets: ["latin"],
  variable: "--font-sora",
  display: "swap",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-dm-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: "BeamCare - Benefits simplified. Lives improved.",
  description: "Digital-first employee benefits platform for dental, vision, life, and more.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${sora.variable} ${dmSans.variable}`}>
      <body className="bg-bg text-text">
        <QueryProvider>
          <RealtimeProvider>
            <AuthProvider>
              {children}
              <Toaster position="top-right" richColors />
            </AuthProvider>
          </RealtimeProvider>
        </QueryProvider>
      </body>
    </html>
  );
}
