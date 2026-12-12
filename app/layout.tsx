import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ZERO GOALS AI — Analyse football",
  description: "Analyse probabiliste des marchés 1+GG et 2+GG. Aucun pari n'est placé."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fr">
      <body>{children}</body>
    </html>
  );
}
