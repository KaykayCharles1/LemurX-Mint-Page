import type { Metadata } from "next";
import { Providers } from "./providers"
import "./globals.css";

export const metadata: Metadata = {
  title: "LemurX Mint",
  description: "Mint your LemurX NFT on Sepolia",
};

export default function RootLayout({children,}: Readonly<{children: React.ReactNode;}>) {
  return (
    <html lang="en">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
