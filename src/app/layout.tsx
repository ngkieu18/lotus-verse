import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "LotusVerse — Chánh điện",
  description: "Không gian chùa trực tuyến LotusVerse",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="vi"><body>{children}</body></html>;
}
