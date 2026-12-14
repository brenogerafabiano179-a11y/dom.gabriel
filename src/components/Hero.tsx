import Image from "next/image";
import { asset } from "@/lib/asset";
import { whatsappLink } from "@/lib/whatsapp";
import { store } from "@/lib/runtime";
import { CrownIcon } from "@/components/icons";

export function Hero() {
  return (
    <section id="inicio" className="grain relative overflow-hidden">
      {/* brilho dourado de fundo */}
      <div className="pointer-events-none absolute -top-40 left-1/2 h-[520px] w-[820px] -translate-x-1/2 rounded-full bg-gold/10 blur-[120px]" />

      <div className="relative mx-auto grid max-w-7xl gap-10 px-4 pb-14 pt-24 sm:px-6 sm:pt-32 lg:grid-cols-[1.05fr_1fr] lg:items-center lg:gap-16 lg:pb-24">
        <div className="relative z-10 order-2 lg:order-1">
          <div className="animate-rise flex items-center gap-3 text-[11px] uppercase tracking-[0.35em] text-gold">
            <CrownIcon className="h-3.5 w-5" />
            {store.location}
          </div>

          <h1 className="animate-rise mt-5 font-serif text-[2.9rem] font-medium leading-[0.95] tracking-tight [animation-delay:80ms] sm:text-6xl lg:text-[5.4rem]">
            {store.hero.title} <em className="text-gold-gradient font-semibold italic">{store.hero.highlight}</em>
          </h1>

          <p className="animate-rise mt-6 max-w-md text-[15px] leading-relaxed text-muted [animation-delay:160ms] sm:text-base">
            {store.hero.subtitle}
          </p>

          <div className="animate-rise mt-8 flex flex-col gap-3 [animation-delay:240ms] sm:flex-row">
            <a href="#colecao" className="btn-gold flex h-[52px] items-center justify-center rounded-full px-8 text-[13px] font-bold uppercase tracking-[0.18em]">
              Explorar coleção
            </a>
            <a
              href={whatsappLink({ type: "general" })}
              target="_blank"
              rel="noopener noreferrer"
              className="flex h-[52px] items-center justify-center rounded-full border border-gold/40 px-8 text-[13px] font-semibold uppercase tracking-[0.18em] text-gold-light transition hover:border-gold hover:bg-gold/5"
            >
              Falar com um vendedor
            </a>
          </div>
        </div>

        {/* Composição editorial */}
        <div className="animate-fade relative order-1 mx-auto w-full max-w-[520px] lg:order-2">
          <div className="relative grid grid-cols-[1.35fr_1fr] gap-3 sm:gap-4">
            <figure className="relative h-full min-h-[280px] overflow-hidden rounded-[4px] ring-1 ring-gold/30">
              <Image src={asset(store.hero.image)} alt="Destaque da coleção" fill priority sizes="(max-width: 1024px) 60vw, 320px" className="object-cover object-top" />
              <div className="absolute inset-0 bg-gradient-to-t from-ink/70 via-transparent" />
            </figure>
            <div className="grid gap-3 sm:gap-4">
              <figure className="relative aspect-[3/4] overflow-hidden rounded-[4px] ring-1 ring-line">
                <Image src={asset(store.hero.secondaryImage)} alt="Destaque da coleção" fill priority sizes="200px" className="object-cover object-top" />
                <div className="absolute inset-0 bg-gradient-to-t from-ink/70 via-transparent" />
              </figure>
              <figure className="relative aspect-[3/4] overflow-hidden rounded-[4px] ring-1 ring-line">
                <Image src={asset(store.hero.tertiaryImage)} alt="Destaque da coleção" fill sizes="200px" className="object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-ink/70 via-transparent" />
              </figure>
            </div>
          </div>
          {/* selo */}
          <div className="absolute -bottom-5 -left-2 flex items-center gap-3 rounded-full border border-gold/40 bg-ink/90 py-2 pl-2 pr-5 backdrop-blur sm:-left-6">
            <span className="bg-gold-gradient grid h-9 w-9 place-items-center rounded-full text-ink">
              <CrownIcon className="h-3.5 w-5" />
            </span>
            <span className="leading-tight">
              <span className="block text-[13px] font-semibold">Coleção de verão</span>
              <span className="block text-[11px] text-muted">Linho, básicas e polos</span>
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
