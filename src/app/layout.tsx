import type { Metadata } from "next";
import { Schibsted_Grotesk, Source_Serif_4 } from "next/font/google";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { area, site } from "@/lib/config";
import "./globals.css";

const schibsted = Schibsted_Grotesk({ variable: "--font-schibsted", subsets: ["latin"] });
const sourceSerif = Source_Serif_4({ variable: "--font-source-serif", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: `${site.name}: ${area.name}`, template: `%s | ${site.name}` },
  description: `Council papers, flood warnings, food hygiene and crime figures for ${area.name}, from open data.`,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-GB" className={`${schibsted.variable} ${sourceSerif.variable} antialiased`}>
      <body className="flex min-h-dvh flex-col font-sans text-base leading-relaxed">
        <a href="#main" className="sr-only focus:not-sr-only focus:p-4">Skip to content</a>
        <Header />
        <main id="main" className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
