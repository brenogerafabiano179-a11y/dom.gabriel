import type { StoreSettings } from "@/types/catalog";
import { storeConfig } from "@/config/store";

export const SECTION_LABELS: Record<StoreSettings["sections"][number]["id"], string> = {
  hero: "Abertura (Hero)",
  benefits: "Benefícios comerciais",
  featured: "Produtos em destaque",
  catalog: "Categorias e catálogo",
  promotions: "Combos e promoções",
  social: "Clientes Dom Gabriel",
  cta: "Chamada final",
  instagram: "Instagram",
};

export const defaultSettings: StoreSettings = {
  identity: {
    name: storeConfig.name,
    slogan: storeConfig.slogan,
    logo: storeConfig.logo,
    whatsappNumber: storeConfig.whatsappNumber,
    instagramUrl: storeConfig.instagramUrl,
    instagramHandle: storeConfig.instagramHandle,
    location: storeConfig.location,
    about: "Descubra peças que traduzem seu estilo. Encontre seu próximo look na Dom Gabriel — e fale com a gente direto pelo WhatsApp.",
  },
  theme: { accent: "#d4af37", background: "#0a0a0a" },
  hero: {
    title: "Estilo pra quem tem",
    highlight: "personalidade.",
    subtitle: "Descubra peças que traduzem seu estilo. Encontre seu próximo look na Dom Gabriel — e fale com a gente direto pelo WhatsApp.",
    image: "/images/products/social-paco.jpg",
    secondaryImage: "/images/products/polo-listrada.jpg",
    tertiaryImage: "/images/products/bermuda-linho-bege.jpg",
  },
  sections: [
    { id: "hero", enabled: true },
    { id: "benefits", enabled: true },
    { id: "featured", enabled: true },
    { id: "catalog", enabled: true },
    { id: "promotions", enabled: true },
    { id: "social", enabled: true },
    { id: "cta", enabled: true },
    { id: "instagram", enabled: false },
  ],
  payment: {
    cashDiscountPercent: storeConfig.payment.cashDiscountPercent,
    maxInstallments: storeConfig.payment.maxInstallments,
    text: "10% OFF à vista ou até 3x sem juros.",
  },
};
