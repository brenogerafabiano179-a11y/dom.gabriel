import Image from "next/image";
import { asset } from "@/lib/asset";
import { AdminLink } from "@/components/AdminLink";
import { MapPin } from "lucide-react";
import { store } from "@/lib/runtime";
import { whatsappLink } from "@/lib/whatsapp";
import { InstagramIcon, WhatsAppIcon } from "@/components/icons";
import type { Category } from "@/types/catalog";

export function Footer({ categories }: { categories: Category[] }) {
  const { cashDiscountPercent, maxInstallments } = store.payment;
  return (
    <footer className="border-t border-line bg-ink-2">
      <div className="gold-hairline opacity-50" />
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:grid-cols-2 sm:px-6 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <div className="flex items-center gap-3">
            <span className="relative block h-14 w-14 overflow-hidden rounded-full ring-1 ring-gold/50">
              <Image src={asset(store.logo)} alt={`Logo ${store.name}`} fill sizes="56px" className="object-cover" />
            </span>
            <div>
              <p className="font-serif text-2xl font-semibold tracking-[0.08em] text-gold-gradient">{store.name.toUpperCase()}</p>
              <p className="text-[10px] uppercase tracking-[0.32em] text-muted">Moda Masculina</p>
            </div>
          </div>
          <p className="mt-5 max-w-xs font-serif text-lg italic text-muted">“{store.slogan}.”</p>
        </div>

        <div>
          <p className="text-[11px] uppercase tracking-[0.3em] text-gold">Categorias</p>
          <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2 text-sm text-muted sm:grid-cols-1">
            {categories.map((c) => (
              <li key={c.id}>
                <a href={`#${c.slug}`} className="hover:text-gold-light">{c.name}</a>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="text-[11px] uppercase tracking-[0.3em] text-gold">Atendimento</p>
          <ul className="mt-4 space-y-3 text-sm text-muted">
            <li className="flex items-start gap-2"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold/80" />{store.location}</li>
            <li>
              <a href={whatsappLink({ type: "general" })} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 hover:text-gold-light">
                <WhatsAppIcon className="h-4 w-4 text-gold/80" /> WhatsApp da loja
              </a>
            </li>
            <li>
              <a href={store.instagramUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 hover:text-gold-light">
                <InstagramIcon className="h-4 w-4 text-gold/80" /> {store.instagramHandle}
              </a>
            </li>
            <li className="text-xs">{store.serviceInfo}</li>
          </ul>
        </div>

        <div>
          <p className="text-[11px] uppercase tracking-[0.3em] text-gold">Pagamento</p>
          <ul className="mt-4 space-y-2 text-sm text-muted">
            <li><span className="text-text">{cashDiscountPercent}% OFF</span> no pagamento à vista</li>
            <li>Até <span className="text-text">{maxInstallments}x sem juros</span></li>
          </ul>
        </div>
      </div>

      <div className="border-t border-line/70">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-5 text-[11px] text-muted/70 sm:flex-row sm:px-6">
          <p>© {new Date().getFullYear()} {store.fullName}. Todos os direitos reservados.</p>
          <AdminLink className="hover:text-gold-light" />
          <a href={store.developer.url} target="_blank" rel="noopener noreferrer" className="tracking-wide hover:text-gold-light">
            Desenvolvido por <span className="font-semibold">{store.developer.name}</span>
          </a>
        </div>
      </div>
    </footer>
  );
}
