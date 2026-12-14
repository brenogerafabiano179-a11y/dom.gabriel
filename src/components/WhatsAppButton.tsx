"use client";

import { useEffect, useState } from "react";
import { whatsappLink } from "@/lib/whatsapp";
import { WhatsAppIcon } from "@/components/icons";

export function WhatsAppButton() {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setVisible(true), 900);
    return () => clearTimeout(t);
  }, []);
  return (
    <a
      href={whatsappLink({ type: "general" })}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Falar com a Dom Gabriel no WhatsApp"
      className={`wa-pulse fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-4 z-50 grid h-14 w-14 place-items-center rounded-full border border-gold/60 bg-ink text-gold-light shadow-[0_10px_30px_-10px_rgba(0,0,0,0.9)] transition duration-500 hover:scale-105 hover:bg-gold hover:text-ink sm:right-6 ${
        visible ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"
      }`}
    >
      <WhatsAppIcon className="h-7 w-7" />
    </a>
  );
}
