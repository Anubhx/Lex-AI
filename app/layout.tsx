import type { Metadata } from "next";
import { Source_Sans_3, Source_Serif_4 } from "next/font/google";
import { ClerkProvider } from "@clerk/nextjs";
import "./globals.css";

const sans = Source_Sans_3({ variable: "--font-sans-ui", subsets: ["latin"] });
const serif = Source_Serif_4({ variable: "--font-serif-doc", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "LexAI — AI Legal Contract Analyzer",
  description: "Upload any legal contract and get instant AI-powered risk analysis",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <ClerkProvider>
      <html lang="en">
        <body className={`${sans.variable} ${serif.variable} antialiased`}>
          {children}
        </body>
      </html>
    </ClerkProvider>
  );
}