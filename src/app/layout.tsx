import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-jakarta",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Vellum — Words Worth Unfolding",
  description:
    "An AI-powered digital letter and luxury greeting card studio for birthdays, Christmas, New Year, anniversaries, and just because.",
};

export const viewport: Viewport = {
  themeColor: "#380A11",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${cormorant.variable} ${jakarta.variable} antialiased`}
    >
      <body className="velvet-grain bg-maroon-deep text-blush font-sans selection:bg-cyan/30 selection:text-blush overflow-x-hidden">
        {children}
      </body>
    </html>
  );
}
