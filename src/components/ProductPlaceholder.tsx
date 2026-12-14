import { CrownIcon } from "@/components/icons";

export function ProductPlaceholder({ label = "Foto em breve" }: { label?: string }) {
  return (
    <div className="absolute inset-0 grid place-items-center bg-[radial-gradient(ellipse_at_center,#1d1a12_0%,#0a0a0a_70%)]">
      <div className="flex flex-col items-center gap-3 text-gold/80">
        <CrownIcon className="h-7 w-11" />
        <span className="font-serif text-lg tracking-[0.2em] text-gold-gradient">DOM GABRIEL</span>
        <span className="text-[10px] uppercase tracking-[0.3em] text-muted">{label}</span>
      </div>
    </div>
  );
}
