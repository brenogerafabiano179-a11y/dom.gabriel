import Image from "next/image";
import { asset } from "@/lib/asset";
import { whatsappLink } from "@/lib/whatsapp";
import { CrownIcon, WhatsAppIcon } from "@/components/icons";

export function FinalCTA() {
  return (
    <section className="px-4 pb-16 sm:px-6 sm:pb-24">
      <div data-reveal className="grain relative mx-auto max-w-7xl overflow-hidden rounded-2xl border border-gold/30">
        <Image src={asset("/images/products/polo-dom.jpg")} alt="" fill sizes="100vw" className="object-cover opacity-35" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(10,10,10,0.55),#0a0a0a_80%)]" />
        <div className="relative flex flex-col items-center px-6 py-16 text-center sm:py-24">
          <CrownIcon className="h-6 w-10 text-gold" />
          <h2 className="mt-5 max-w-2xl font-serif text-4xl font-medium leading-[1.05] sm:text-6xl">
            Seu próximo look <em className="text-gold-gradient">começa aqui.</em>
          </h2>
          <p className="mt-5 max-w-lg text-[15px] text-muted">
            Encontre peças que combinam com sua personalidade. Escolha seus favoritos e fale diretamente com a nossa equipe.
          </p>
          <a
            href={whatsappLink({ type: "general" })}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-gold mt-8 flex h-[54px] items-center gap-2 rounded-full px-8 text-[13px] font-bold uppercase tracking-[0.16em]"
          >
            <WhatsAppIcon className="h-5 w-5" /> Falar com a Dom Gabriel
          </a>
        </div>
      </div>
    </section>
  );
}
