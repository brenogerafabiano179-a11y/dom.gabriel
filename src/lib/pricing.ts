import { getSettings } from "@/lib/runtime";
import type { Product } from "@/types/catalog";

const round2 = (n: number) => Math.round(n * 100) / 100;

export const formatBRL = (n: number) =>
  n.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

export interface PriceInfo {
  hasPrice: boolean;
  /** Preço normal (riscado quando há promoção). */
  original: number | null;
  /** Preço que vale (promocional, se houver). */
  applicable: number | null;
  /** Limite superior quando o produto tem faixa de preço. */
  applicableTo: number | null;
  onSale: boolean;
  cash: number | null;
  cashIsOverride: boolean;
  installments: number;
  installmentValue: number | null;
}

/**
 * Regras:
 * - preço aplicável = promocional, se existir; senão o normal
 * - à vista = aplicável × (1 − desconto), exceto se a loja definiu um preço à vista próprio
 * - parcelado = aplicável ÷ parcelas (sem acumular o desconto à vista)
 */
export function getPriceInfo(p: Product): PriceInfo {
  const { cashDiscountPercent, maxInstallments } = getSettings().payment;
  if (p.price == null) {
    return {
      hasPrice: false, original: null, applicable: null, applicableTo: null, onSale: false,
      cash: null, cashIsOverride: false, installments: maxInstallments, installmentValue: null,
    };
  }
  const onSale = p.promotionalPrice != null && p.promotionalPrice < p.price;
  const applicable = onSale ? (p.promotionalPrice as number) : p.price;
  const cashIsOverride = p.cashPriceOverride != null;
  const cash = cashIsOverride
    ? round2(p.cashPriceOverride as number)
    : round2(applicable * (1 - cashDiscountPercent / 100));
  return {
    hasPrice: true,
    original: p.price,
    applicable,
    applicableTo: p.priceTo ?? null,
    onSale,
    cash,
    cashIsOverride,
    installments: maxInstallments,
    installmentValue: round2(applicable / maxInstallments),
  };
}

/** Texto curto do preço que vale, usado nas mensagens de WhatsApp. */
export function priceLabel(p: Product): string | null {
  const info = getPriceInfo(p);
  if (!info.hasPrice || info.applicable == null) return null;
  if (info.applicableTo) return `a partir de ${formatBRL(info.applicable)}`;
  return formatBRL(info.applicable);
}
