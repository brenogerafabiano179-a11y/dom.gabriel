import { BadgePercent, CreditCard, MessageCircle } from "lucide-react";
import { store } from "@/lib/runtime";

export function Benefits() {
  const { cashDiscountPercent, maxInstallments } = store.payment;
  const items = [
    { icon: BadgePercent, title: `${cashDiscountPercent}% OFF à vista`, text: "Desconto no pagamento à vista" },
    { icon: CreditCard, title: `Até ${maxInstallments}x sem juros`, text: "Parcele suas compras" },
    { icon: MessageCircle, title: "Atendimento no WhatsApp", text: "Fale direto com a equipe" },
  ];
  return (
    <section className="border-y border-line/70 bg-ink-2">
      <div className="mx-auto grid max-w-7xl grid-cols-3 divide-x divide-line/70 px-2 sm:px-6">
        {items.map(({ icon: Icon, title, text }) => (
          <div key={title} className="flex flex-col items-center gap-2 px-2 py-5 text-center sm:flex-row sm:gap-4 sm:py-7 sm:text-left lg:justify-center">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-gold/50 text-gold">
              <Icon className="h-5 w-5" strokeWidth={1.5} />
            </span>
            <span>
              <span className="block text-[12px] font-semibold leading-tight sm:text-sm">{title}</span>
              <span className="mt-0.5 hidden text-xs text-muted sm:block">{text}</span>
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}
