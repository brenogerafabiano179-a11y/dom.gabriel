import { store } from "@/lib/runtime";
import { InstagramIcon } from "@/components/icons";

export function InstagramBand() {
  return (
    <section className="px-4 pb-16 sm:px-6">
      <a
        href={store.instagramUrl}
        target="_blank"
        rel="noopener noreferrer"
        data-reveal
        className="group mx-auto flex max-w-7xl flex-col items-center justify-between gap-5 rounded-2xl border border-line bg-ink-2 px-6 py-8 transition hover:border-gold/50 sm:flex-row sm:px-10"
      >
        <span className="flex items-center gap-4">
          <span className="bg-gold-gradient grid h-14 w-14 place-items-center rounded-full text-ink">
            <InstagramIcon className="h-7 w-7" />
          </span>
          <span>
            <span className="block text-[11px] uppercase tracking-[0.3em] text-gold">Siga a loja</span>
            <span className="block font-serif text-3xl">{store.instagramHandle}</span>
          </span>
        </span>
        <span className="text-sm text-muted group-hover:text-gold-light">Novidades, looks e promoções toda semana →</span>
      </a>
    </section>
  );
}
