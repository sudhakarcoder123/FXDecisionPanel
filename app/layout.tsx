import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "EUR/USD Decision Panel",
  description:
    "Macro dashboard combining EUR/USD price action with U.S. and German 2-year yields",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <div className="app-shell">{children}</div>
      </body>
    </html>
  );
}
