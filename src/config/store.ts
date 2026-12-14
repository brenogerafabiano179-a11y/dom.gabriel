/**
 * Configuração central da loja.
 * Tudo que é "dado da loja" fica aqui — nada de número de WhatsApp espalhado pelo código.
 */
export const storeConfig = {
  name: "Dom Gabriel",
  fullName: "Dom Gabriel | Moda Masculina",
  segment: "Moda Masculina",
  slogan: "Estilo pra quem tem personalidade",
  location: "São Gabriel da Palha — ES",
  city: "São Gabriel da Palha",
  state: "ES",
  instagramHandle: "@usedomgabriell",
  instagramUrl: "https://www.instagram.com/usedomgabriell/",

  /**
   * ⚠️ NÚMERO PROVISÓRIO DE DEMONSTRAÇÃO.
   * Trocar pelo WhatsApp real da loja (formato internacional, só dígitos: 55 + DDD + número).
   */
  whatsappNumber: "5527000000000",
  whatsappIsPlaceholder: true,

  logo: "/brand/logo-dom-gabriel.png",

  payment: {
    cashDiscountPercent: 10,
    maxInstallments: 3,
  },

  serviceInfo: "Atendimento direto com nossa equipe pelo WhatsApp.",

  developer: {
    name: "Growthfy Tech",
    url: "https://growthfytech.com.br/",
  },
} as const;

export type StoreConfig = typeof storeConfig;
