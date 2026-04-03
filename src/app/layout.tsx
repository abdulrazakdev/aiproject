import type { Metadata } from "next";
import { Providers } from "@/components/providers";
import "./globals.css";

export const metadata: Metadata = {
  title: "NeoLearn - Learn Without Limits",
  description:
    "Access world-class education from top instructors. Build in-demand skills, earn certificates, and advance your career with NeoLearn's comprehensive online courses.",
  keywords: [
    "online learning",
    "courses",
    "education",
    "certificates",
    "programming",
    "design",
    "business",
  ],
  openGraph: {
    title: "NeoLearn - Learn Without Limits",
    description:
      "Access world-class education from top instructors. Build in-demand skills, earn certificates, and advance your career.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col font-sans" style={{ fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" }}>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
