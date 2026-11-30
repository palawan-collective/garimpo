import type { Metadata, Viewport } from "next";

import "./globals.css";

import { Tradutor } from "@/components/tradutor";

export const metadata: Metadata = {
  title: { default: "Palawan Prospector", template: "%s · Palawan Prospector" },
  description: "Find businesses, generate a preview site, message them on WhatsApp, and collect payment.",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f5f6f8" },
    { media: "(prefers-color-scheme: dark)", color: "#0d0f12" },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* Tema e menu recolhido aplicados antes da primeira pintura (sem piscar). */}
        <script
          dangerouslySetInnerHTML={{
            __html: `try{var t=localStorage.getItem("garimpo:tema");if(t)document.documentElement.dataset.tema=t;var m=localStorage.getItem("garimpo:menu");if(m)document.documentElement.dataset.menu=m}catch(e){}`,
          }}
        />
      </head>
      <body><Tradutor />{children}</body>
    </html>
  );
}
