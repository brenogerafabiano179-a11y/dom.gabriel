"use client";

import Image from "next/image";
import { asset } from "@/lib/asset";
import { useEffect, useState } from "react";
import { store } from "@/lib/runtime";
import { whatsappLink } from "@/lib/whatsapp";
import { InstagramIcon, WhatsAppIcon } from "@/components/icons";

export function Header() {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-all duration-500 ${
        scrolled ? "bg-ink/85 backdrop-blur-xl border-b border-line/80" : "bg-transparent"
      }`}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:h-[72px] sm:px-6">
        <a href="#inicio" className="group flex items-center gap-3" aria-label={`${store.name} — início`}>
          <span className="relative block h-10 w-10 overflow-hidden rounded-full ring-1 ring-gold/60 transition group-hover:ring-gold sm:h-11 sm:w-11">
            <Image src={asset(store.logo)} alt={`Logo ${store.name}`} fill sizes="44px" className="object-cover" priority />
          </span>
          <span className="leading-none">
            <span className="block whitespace-nowrap font-serif text-[1.2rem] font-semibold tracking-[0.06em] sm:text-[1.35rem] text-gold-gradient">
              {store.name.toUpperCase()}
            </span>
            <span className="mt-1 hidden text-[10px] uppercase tracking-[0.32em] text-muted sm:block">
              Moda Masculina
            </span>
          </span>
        </a>

        <div className="flex items-center gap-2 sm:gap-3">
          <a
            href={store.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Instagram da Dom Gabriel"
            className="grid h-10 w-10 place-items-center rounded-full border border-line text-muted transition hover:border-gold/60 hover:text-gold-light"
          >
            <InstagramIcon className="h-[18px] w-[18px]" />
          </a>
          <a
            href={whatsappLink({ type: "general" })}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-gold flex h-10 items-center gap-2 rounded-full px-4 text-[13px] font-semibold"
          >
            <WhatsAppIcon className="h-4 w-4" />
            <span className="hidden sm:inline">Falar no WhatsApp</span>
            <span className="sm:hidden">WhatsApp</span>
          </a>
        </div>
      </div>
    </header>
  );
}
