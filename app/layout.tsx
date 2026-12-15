import type { Viewport } from "next";
import localFont from "next/font/local";
import type { ReactNode } from "react";
import "./stile.css";

export const metadata = { title: "Foto annuncio" };
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#ffffff" };

const hanken = localFont({ src: "../frontend/fonts/HankenGrotesk.ttf", variable: "--font-hanken", weight: "100 900" });

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="it" className={hanken.variable}>
      <body className="flex h-dvh flex-col bg-fondo pt-[env(safe-area-inset-top)] font-sans text-inchiostro antialiased">
        {children}
      </body>
    </html>
  );
}
