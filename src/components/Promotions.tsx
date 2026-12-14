import Image from "next/image";
import { asset } from "@/lib/asset";
import type { Promotion } from "@/types/catalog";
import { formatBRL } from "@/lib/pricing";
import { whatsappLink } from "@/lib/whatsapp";
import { CrownIcon, WhatsAppIcon } from "@/components/icons";

export function Promotions({ promotions }: { promotions: Promotion[] }) {
  if (promotions.length === 0) return null;
  return (
    <section id="combos" className="relative overflow-hidden border-y border-gold/15 bg-[linear-gradient(180deg,#0a0a0a,#140707_45%,#0a0a0a)] py-16 sm:py-24">
      <div className="pointer-events-none absolute -right-40 top-10 h-96 w-96 rounded-full bg-wine/25 blur-[120px]" />
      <div className="pointer-events-none absolute -left-40 bottom-0 h-80 w-80 rounded-full bg-gold/10 blur-[120px]" />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6">
        <div className="max-w-xl" data-reveal>
          <p className="flex items-center gap-2 text-[11px] uppercase tracking-[0.4em] text-gold">
            <CrownIcon className="h-3 w-5" /> Combos de fim de ano
          </p>
          <h2 className="mt-3 font-serif text-4xl font-medium leading-[1.05] sm:text-5xl">
            Combinações que <em className="text-gold-gradient">valem a pena.</em>
          </h2>
          <p className="mt-4 text-[15px] text-muted">Monte seu visual e aproveite condições especiais.</p>
        </div>

        <div className="mt-10 grid gap-4 sm:grid-cols-2 sm:gap-6">
          {promotions.map((p, i) => (
            <article
              key={p.id}
              data-reveal
              style={{ transitionDelay: `${i * 120}ms` }}
              className="group relative overflow-hidden rounded-xl border border-gold/30 bg-ink-2"
            >
              <div className="grid grid-cols-[1fr_0.8fr]">
                <div className="relative z-10 flex flex-col p-5 sm:p-7">
                  <span className="w-fit rounded-full border border-gold/40 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.25em] text-gold-light">
                    Combo {i + 1}
                  </span>
                  <h3 className="mt-4 font-serif text-[1.7rem] font-medium leading-tight sm:text-3xl">{p.tagline}</h3>
                  <p className="mt-1 text-sm text-muted">{p.items.join(" + ")}</p>
                  <p className="mt-5 text-[11px] uppercase tracking-[0.25em] text-muted">Por apenas</p>
                  <p className="text-gold-gradient font-serif text-5xl font-semibold leading-none sm:text-6xl">{formatBRL(p.price)}</p>
                  <a
                    href={whatsappLink({ type: "promotion", promotion: p })}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-gold mt-6 flex h-11 w-fit items-center gap-2 rounded-full px-5 text-[11.5px] font-bold uppercase tracking-[0.14em]"
                  >
                    <WhatsAppIcon className="h-4 w-4" /> Quero o combo
                  </a>
                </div>
                <div className="relative min-h-[260px]">
                  {p.image && (
                    <Image src={asset(p.image)} alt={p.name} fill sizes="(max-width: 640px) 45vw, 280px" className="object-cover transition duration-700 group-hover:scale-105" />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-r from-ink-2 via-ink-2/30 to-transparent" />
                </div>
              </div>
              <div className="shine pointer-events-none absolute inset-0 opacity-0 transition group-hover:opacity-100" />
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
