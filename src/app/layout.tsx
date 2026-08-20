import type { Metadata } from "next";
import { Outfit, Syne } from "next/font/google";
import { Atmosphere } from "@/components/Atmosphere";
import "./globals.css";

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
});

const syne = Syne({
  subsets: ["latin"],
  variable: "--font-syne",
});

export const metadata: Metadata = {
  title: "Build My Trip · Deyor",
  description:
    "A guided itinerary builder that turns trip preferences into a day-wise plan and a downloadable PDF.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${outfit.variable} ${syne.variable} relative antialiased`}>
        <Atmosphere />
        <div className="relative z-10">{children}</div>
      </body>
    </html>
  );
}
