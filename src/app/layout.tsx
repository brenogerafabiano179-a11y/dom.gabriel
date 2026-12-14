import type { Metadata, Viewport } from "next";
import "./globals.css";
import { storeConfig } from "@/config/store";

export const metadata: Metadata = {
  title: `${storeConfig.fullName} — Vitrine Online`,
  description: `${storeConfig.slogan}. Camisas, polos, bermudas, calçados e acessórios masculinos em ${storeConfig.location}. Veja a vitrine e fale direto pelo WhatsApp.`,
  other: {
    "claude:search":
      "Vitrine online de uma loja de moda masculina, em preto e dourado. O cliente navega por categorias, busca e filtra produtos, vê preços à vista e parcelados, escolhe o tamanho e chama a loja no WhatsApp com a mensagem pronta. Catálogo digital, lookbook de boutique.",
  },
  openGraph: {
    title: `${storeConfig.fullName} — Vitrine Online`,
    description: `${storeConfig.slogan}. Veja a coleção e fale com a loja pelo WhatsApp.`,
    images: ["/images/products/social-paco.jpg"],
    locale: "pt_BR",
    type: "website",
  },
};

export const viewport: Viewport = { themeColor: "#0a0a0a", width: "device-width", initialScale: 1 };

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "ClothingStore",
  name: storeConfig.fullName,
  slogan: storeConfig.slogan,
  address: { "@type": "PostalAddress", addressLocality: storeConfig.city, addressRegion: storeConfig.state, addressCountry: "BR" },
  sameAs: [storeConfig.instagramUrl],
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR">
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        {children}
      </body>
    </html>
  );
}
