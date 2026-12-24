import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Invits",
  description: "Undangan pernikahan digital.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="id" className="antialiased">
      <body>{children}</body>
    </html>
  );
}
