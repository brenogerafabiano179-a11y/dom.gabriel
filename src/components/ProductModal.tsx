"use client";

import Image from "next/image";
import { asset } from "@/lib/asset";
import { useEffect, useState } from "react";
import { Check, Link2, X } from "lucide-react";
import type { Product } from "@/types/catalog";
import { formatBRL, getPriceInfo } from "@/lib/pricing";
import { whatsappLink } from "@/lib/whatsapp";
import { WhatsAppIcon } from "@/components/icons";
import { ProductPlaceholder } from "@/components/ProductPlaceholder";
import { store } from "@/lib/runtime";

export function ProductModal({
  product,
  categoryName,
  onClose,
}: {
  product: Product;
  categoryName: string;
  onClose: () => void;
}) {
  const [size, setSize] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const info = getPriceInfo(product);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  const share = async () => {
    const url = `${window.location.origin}${window.location.pathname}?produto=${product.slug}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: `${product.name} — ${store.name}`, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* usuário cancelou o compartilhamento */
    }
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center sm:items-center sm:p-6" role="dialog" aria-modal="true" aria-label={product.name}>
      <button type="button" aria-label="Fechar" onClick={onClose} className="animate-fade absolute inset-0 bg-black/75 backdrop-blur-sm" />

      <div className="animate-sheet relative flex max-h-[92dvh] w-full max-w-4xl flex-col overflow-hidden rounded-t-2xl border border-gold/25 bg-ink-2 sm:rounded-xl md:flex-row">
        <button
          type="button"
          onClick={onClose}
          aria-label="Fechar"
          className="absolute right-3 top-3 z-10 grid h-10 w-10 place-items-center rounded-full border border-line bg-ink/80 text-text backdrop-blur transition hover:border-gold/60"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="relative aspect-[4/5] w-full shrink-0 bg-ink max-md:max-h-[46dvh] md:aspect-auto md:w-[46%]">
          {product.images[0] ? (
            <Image src={asset(product.images[0])} alt={product.name} fill sizes="(max-width: 768px) 100vw, 420px" className="object-cover md:object-contain" />
          ) : (
            <ProductPlaceholder />
          )}
        </div>

        <div className="flex flex-1 flex-col overflow-y-auto p-5 sm:p-7">
          <p className="text-[10px] uppercase tracking-[0.3em] text-gold">
            {categoryName}
            {product.brand ? ` · ${product.brand}` : ""}
          </p>
          <h2 className="mt-2 font-serif text-[2rem] font-medium leading-tight">{product.name}</h2>
          {product.description && <p className="mt-3 text-sm leading-relaxed text-muted">{product.description}</p>}

          <div className="gold-hairline my-5 opacity-40" />

          {info.hasPrice ? (
            <div>
              {info.onSale && <p className="text-sm text-muted line-through">De {formatBRL(info.original!)}</p>}
              <p className="text-3xl font-bold">
                {info.applicableTo && <span className="mr-2 text-sm font-medium text-muted">a partir de</span>}
                {info.onSale && <span className="mr-2 text-sm font-medium text-muted">Por</span>}
                {formatBRL(info.applicable!)}
              </p>
              <div className="mt-3 grid grid-cols-2 gap-2 text-[13px]">
                <div className="rounded-lg border border-gold/30 bg-gold/5 px-3 py-2">
                  <span className="block text-[10px] uppercase tracking-widest text-gold">À vista</span>
                  <strong className="text-gold-light">{formatBRL(info.cash!)}</strong>
                </div>
                <div className="rounded-lg border border-line px-3 py-2">
                  <span className="block text-[10px] uppercase tracking-widest text-muted">Parcelado</span>
                  <strong>
                    {info.installments}x de {formatBRL(info.installmentValue!)}
                  </strong>
                </div>
              </div>
            </div>
          ) : (
            <p className="text-lg font-semibold text-gold-light">Consulte o valor com nossa equipe</p>
          )}

          {product.colors && product.colors.length > 0 && (
            <p className="mt-4 text-[13px] text-muted">
              <span className="text-text">Cores vistas na loja:</span> {product.colors.join(", ")}
            </p>
          )}

          {product.sizes.length > 0 && (
            <div className="mt-5">
              <p className="text-[11px] uppercase tracking-[0.25em] text-muted">Escolha o tamanho para consultar</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {product.sizes.map((s) => {
                  const on = size === s;
                  return (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setSize(on ? null : s)}
                      aria-pressed={on}
                      className={`h-11 min-w-12 rounded-md border px-3 text-sm font-semibold transition ${
                        on ? "border-gold bg-gold text-ink" : "border-line text-text hover:border-gold/60"
                      }`}
                    >
                      {s}
                    </button>
                  );
                })}
              </div>
              <p className="mt-2 text-[11px] text-muted">A disponibilidade é confirmada pela equipe no WhatsApp.</p>
            </div>
          )}

          <div className="mt-6 grid gap-2.5 sm:mt-auto sm:pt-6">
            <a
              href={whatsappLink({ type: "product", product, size })}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-gold flex h-[52px] items-center justify-center gap-2 rounded-full text-[13px] font-bold uppercase tracking-[0.16em]"
            >
              <WhatsAppIcon className="h-5 w-5" />
              Quero essa{size ? ` · ${size}` : ""}
            </a>
            <div className="grid grid-cols-[1fr_auto] gap-2.5">
              <a
                href={whatsappLink({ type: "product", product, size, checkAvailability: true })}
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-12 items-center justify-center rounded-full border border-gold/40 text-[12px] font-semibold uppercase tracking-[0.14em] text-gold-light transition hover:border-gold hover:bg-gold/5"
              >
                Consultar disponibilidade
              </a>
              <button
                type="button"
                onClick={share}
                aria-label="Compartilhar produto"
                className="grid h-12 w-12 place-items-center rounded-full border border-line text-muted transition hover:border-gold/60 hover:text-gold-light"
              >
                {copied ? <Check className="h-5 w-5 text-gold" /> : <Link2 className="h-5 w-5" />}
              </button>
            </div>
            {copied && <p className="text-center text-xs text-gold">Link do produto copiado!</p>}
          </div>
        </div>
      </div>
    </div>
  );
}
