import { store } from "@/lib/runtime";
import { CrownIcon, InstagramIcon } from "@/components/icons";

/**
 * Prova social. Os espaços estão prontos para receber fotos e depoimentos REAIS
 * de clientes (destaques "Clientes 26" e "Feedback" do Instagram da loja).
 * Nada aqui é inventado: enquanto não houver material, aparecem molduras de espera.
 */
const slots = [
  { span: "row-span-2", label: "Cliente Dom Gabriel" },
  { span: "", label: "Feedback" },
  { span: "", label: "Look do cliente" },
  { span: "row-span-2", label: "Cliente Dom Gabriel" },
  { span: "", label: "Feedback" },
  { span: "", label: "Look do cliente" },
];

export function SocialProof() {
  return (
    <section id="clientes" className="py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-end" data-reveal>
          <div>
            <p className="text-[11px] uppercase tracking-[0.4em] text-gold">Clientes Dom Gabriel</p>
            <h2 className="mt-3 font-serif text-4xl font-medium sm:text-5xl">Quem usa, recomenda.</h2>
            <p className="mt-3 max-w-md text-[15px] text-muted">
              Clientes que já saíram da loja com o visual completo. Veja mais nos destaques do nosso Instagram.
            </p>
          </div>
          <a
            href={store.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex h-12 items-center gap-2 rounded-full border border-gold/50 px-6 text-[12px] font-semibold uppercase tracking-[0.16em] text-gold-light transition hover:bg-gold/5"
          >
            <InstagramIcon className="h-4 w-4" /> Acompanhe no Instagram
          </a>
        </div>

        <div className="mt-10 grid auto-rows-[120px] grid-cols-2 gap-3 sm:auto-rows-[150px] sm:grid-cols-3 sm:gap-4 lg:grid-cols-6" data-reveal>
          {slots.map((s, i) => (
            <div
              key={i}
              className={`${s.span} group relative flex flex-col items-center justify-center gap-2 overflow-hidden rounded-lg border border-gold/15 bg-[radial-gradient(ellipse_at_center,#191610,#0f0f0f_75%)]`}
            >
              <span className="absolute inset-2 rounded-md border border-gold/10" />
              <CrownIcon className="h-4 w-7 text-gold/40 transition group-hover:text-gold/70" />
              <span className="text-[9.5px] uppercase tracking-[0.28em] text-muted/70">{s.label}</span>
            </div>
          ))}
        </div>
        <p className="mt-3 text-center text-[11px] text-muted/60">Espaço reservado para fotos e depoimentos reais dos clientes da loja.</p>
      </div>
    </section>
  );
}
