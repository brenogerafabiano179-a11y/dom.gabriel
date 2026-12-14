import type { StoreSettings } from "@/types/catalog";
import { defaultSettings } from "@/data/settings";

/**
 * Configurações em vigor na renderização atual.
 * A vitrine troca este valor pelas configurações publicadas (ou pelo rascunho, na pré-visualização)
 * antes de renderizar — preços e mensagens de WhatsApp leem daqui.
 */
let current: StoreSettings = defaultSettings;

export const getSettings = () => current;
export const setSettings = (s: StoreSettings) => {
  current = s;
};

/** Visão de leitura da loja, sempre a partir das configurações em vigor. */
export function storeView() {
  const s = current;
  return {
    name: s.identity.name,
    fullName: `${s.identity.name} | Moda Masculina`,
    slogan: s.identity.slogan,
    logo: s.identity.logo,
    location: s.identity.location,
    instagramUrl: s.identity.instagramUrl,
    instagramHandle: s.identity.instagramHandle,
    about: s.identity.about,
    serviceInfo: "Atendimento direto com nossa equipe pelo WhatsApp.",
    developer: { name: "Growthfy Tech", url: "https://growthfytech.com.br/" },
    payment: s.payment,
    hero: s.hero,
  };
}

/** Acesso estilo `store.name` que sempre lê as configurações atuais. */
export const store = new Proxy({} as ReturnType<typeof storeView>, {
  get: (_t, k: string) => storeView()[k as keyof ReturnType<typeof storeView>],
});
