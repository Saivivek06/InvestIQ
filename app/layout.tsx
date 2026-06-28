import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Toaster } from "sonner";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });

export const metadata: Metadata = {
  title: "InvestIQ — AI Investment Committee",
  description: "Multi-agent AI investment analysis. 4 AI analysts debate and vote to deliver INVEST or PASS in under 60 seconds.",
  keywords: ["investment", "AI", "stock analysis", "LangGraph", "multi-agent"],
  openGraph: {
    title: "InvestIQ — AI Investment Committee",
    description: "Your personal AI investment committee. Powered by OpenRouter + LangGraph.",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <body className={`${inter.variable} font-sans antialiased bg-[#080C14] text-white`}>
        {children}
        <Toaster
          position="bottom-right"
          theme="dark"
          toastOptions={{
            style: {
              background: "#0d1525",
              border: "1px solid rgba(255,255,255,0.1)",
              color: "#f1f5f9",
              fontSize: "13px",
            },
          }}
        />
      </body>
    </html>
  );
}
