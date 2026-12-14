"use client";

import Image from "next/image";
import { asset } from "@/lib/asset";
import type { Product } from "@/types/catalog";
import { formatBRL, getPriceInfo } from "@/lib/pricing";
import { whatsappLink } from "@/lib/whatsapp";
import { ProductPlaceholder } from "@/components/ProductPlaceholder";

export function ProductCard({
  product,
  categoryName,
  onOpen,
  index = 0,
}: {
  product: Product;
  categoryName: string;
  onOpen: (p: Product) => void;
  index?: number;
}) {
  const info = getPriceInfo(product);
  const img = product.images[0];

  return (
    <article
      className="animate-rise group relative flex flex-col overflow-hidden rounded-[6px] border border-line bg-card transition duration-500 hover:-translate-y-1 hover:border-gold/50 hover:shadow-[0_18px_50px_-20px_rgba(212,175,55,0.35)]"
      style={{ animationDelay: `${Math.min(index, 10) * 45}ms` }}
    >
      <button
        type="button"
        onClick={() => onOpen(product)}
        className="relative block aspect-[4/5] w-full overflow-hidden bg-ink-2 text-left active:opacity-90"
        aria-label={`Ver detalhes: ${product.name}`}
      >
        {img ? (
          <Image
            src={asset(img)}
            alt={product.name}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="object-cover transition duration-700 group-hover:scale-[1.05]"
          />
        ) : (
          <ProductPlaceholder />
        )}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-card/90 to-transparent" />
        <div className="absolute left-2 top-2 flex flex-col gap-1.5">
          {info.onSale && (
            <span className="rounded-full bg-wine px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white">
              Promoção
            </span>
          )}
          {product.featured && !info.onSale && (
            <span className="rounded-full border border-gold/50 bg-ink/70 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-gold-light backdrop-blur">
              Destaque
            </span>
          )}
        </div>
      </button>

      <div className="flex flex-1 flex-col p-3 sm:p-4">
        <p className="text-[10px] uppercase tracking-[0.22em] text-gold/90">
          {product.brand ?? categoryName}
        </p>
        <h3 className="mt-1 line-clamp-2 text-[13.5px] font-semibold leading-snug sm:text-[15px]">
          <button type="button" onClick={() => onOpen(product)} className="text-left hover:text-gold-light">
            {product.name}
          </button>
        </h3>

        <div className="mt-2 flex-1">
          {info.hasPrice ? (
            <>
              {info.onSale && (
                <p className="text-[11px] text-muted line-through">De {formatBRL(info.original!)}</p>
              )}
              <p className="text-[17px] font-bold leading-tight text-text sm:text-lg">
                {info.applicableTo && <span className="mr-1 text-[11px] font-medium text-muted">a partir de</span>}
                {info.onSale && <span className="mr-1 text-[11px] font-medium text-muted">Por</span>}
                {formatBRL(info.applicable!)}
              </p>
              <p className="mt-1 text-[11px] leading-snug text-gold-light/90">
                À vista: <strong className="font-semibold">{formatBRL(info.cash!)}</strong>
              </p>
              <p className="text-[11px] leading-snug text-muted">
                ou {info.installments}x de {formatBRL(info.installmentValue!)} sem juros
              </p>
            </>
          ) : (
            <p className="text-[13px] font-medium text-gold-light">Consulte o valor</p>
          )}
        </div>

        <a
          href={whatsappLink({ type: "product", product })}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-gold mt-3 flex h-10 items-center justify-center rounded-full text-[11.5px] font-bold uppercase tracking-[0.16em]"
        >
          Quero essa
        </a>
      </div>
    </article>
  );
}
