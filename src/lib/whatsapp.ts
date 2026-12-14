import { getSettings } from "@/lib/runtime";
import type { Product, Promotion } from "@/types/catalog";
import { formatBRL, priceLabel } from "@/lib/pricing";

type WhatsAppIntent =
  | { type: "general" }
  | { type: "product"; product: Product; size?: string | null; checkAvailability?: boolean }
  | { type: "promotion"; promotion: Promotion }
  | { type: "category"; categoryName: string };

/** Função única que monta todas as mensagens da vitrine. */
export function buildWhatsAppMessage(intent: WhatsAppIntent): string {
  const name = getSettings().identity.name;
  const loja = `vitrine da ${name}`;
  switch (intent.type) {
    case "general":
      return `Olá! Acessei a vitrine online da ${name} e gostaria de conhecer melhor os produtos.`;
    case "category":
      return `Olá! Vi a categoria ${intent.categoryName} na ${loja} e gostaria de ver mais opções.`;
    case "promotion":
      return `Olá! Vi o ${intent.promotion.name} por ${formatBRL(intent.promotion.price)} na ${loja}. Gostaria de saber mais.`;
    case "product": {
      const { product, size, checkAvailability } = intent;
      const preco = priceLabel(product);
      const base = preco
        ? `Olá! Vi na ${loja} a ${product.name} por ${preco}.`
        : `Olá! Vi na ${loja} a ${product.name} e gostaria de saber o valor.`;
      if (size) return `${base} Gostaria de consultar a disponibilidade no tamanho ${size}.`;
      if (checkAvailability) return `${base} Gostaria de consultar a disponibilidade.`;
      return preco ? `${base} Tem disponível no meu tamanho?` : base;
    }
  }
}

export function whatsappUrl(message: string): string {
  return `https://wa.me/${getSettings().identity.whatsappNumber.replace(/\D/g, "")}?text=${encodeURIComponent(message)}`;
}

export const whatsappLink = (intent: WhatsAppIntent) => whatsappUrl(buildWhatsAppMessage(intent));
