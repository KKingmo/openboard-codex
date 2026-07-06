import type { Metadata } from "next";
import { Caveat, Outfit, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const caveat = Caveat({
  subsets: ["latin"],
  variable: "--font-caveat",
  display: "swap",
});

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "whiteboard-codex - A whiteboard Codex can use",
  description:
    "Share a local Excalidraw canvas with Codex through project files. One command. No signup. No API keys.",
  openGraph: {
    title: "whiteboard-codex - A whiteboard Codex can use",
    description:
      "Share a local Excalidraw canvas with Codex through project files. One command. No signup.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "whiteboard-codex - A whiteboard Codex can use",
    description:
      "Share a local Excalidraw canvas with Codex through project files. One command. No signup.",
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
      className={`${caveat.variable} ${outfit.variable} ${jetbrains.variable}`}
    >
      <body>{children}</body>
    </html>
  );
}
