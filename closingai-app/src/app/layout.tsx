import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "ClosingAI — Turn Conversations into Customers",
  description:
    "AI Sales Assistant & WhatsApp CRM by PT Nafdi Global Teknologi. Balas lebih cepat, kelola leads, dan tingkatkan closing.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body className={jakarta.className}>{children}</body>
    </html>
  );
}
