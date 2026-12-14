import type { CategoryIconName } from "@/types/catalog";

type P = { className?: string };
const base = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.4,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  viewBox: "0 0 48 48",
};

const paths: Record<CategoryIconName, React.ReactNode> = {
  shirt: <path d="M17 8l-9 5 3.5 8 4-1.8V40h17V19.2l4 1.8L40 13l-9-5c-1 2.8-3.6 4.6-7 4.6S18 10.8 17 8z" />,
  tank: <path d="M18 7v4c0 3.5-3 6-3 10v19h18V21c0-4-3-6.5-3-10V7M18 11c2 2.2 4 3.2 6 3.2s4-1 6-3.2" />,
  polo: (
    <>
      <path d="M17 8l-9 5 3.5 8 4-1.8V40h17V19.2l4 1.8L40 13l-9-5-4 4h-6z" />
      <path d="M21 12l3 6 3-6M24 18v6M24 21h0M24 24h0" />
    </>
  ),
  social: (
    <>
      <path d="M16 8l-8 5v27h32V13l-8-5" />
      <path d="M16 8l8 8 8-8M24 16v24M20 22h0M24 22v0M24 28v0M24 34v0" />
      <path d="M21 16l3 3 3-3" />
    </>
  ),
  shorts: <path d="M11 10h26l3 26-12 2-4-14-4 14-12-2zM11 15h26M24 10v6" />,
  sneaker: <path d="M6 30c0-4 1-9 3-13 3 1 6 1 8-1l4 5c4 2 9 3 15 4 4 1 6 3 6 6v2H6zM6 33h36M17 20l2 2M20 23l2 2" />,
  sandal: <path d="M18 8c-5 0-7 7-7 15 0 9 2 17 7 17s7-8 7-17c0-8-2-15-7-15zM11 22c2.5-1 5-4 7-4s4.5 3 7 4M33 10c-4 0-5.5 6-5.5 13s1.5 15 5.5 15 5.5-8 5.5-15-1.5-13-5.5-13z" />,
  winter: <path d="M17 8l-9 6 3 9 4-2v19h18V21l4 2 3-9-9-6M17 8c0 4 3 7 7 7s7-3 7-7M24 15v25M19 24h2M27 24h2" />,
  accessory: (
    <>
      <rect x="9" y="14" width="30" height="21" rx="3" />
      <path d="M9 20h30M31 26h8M33 28.5h0" />
    </>
  ),
  underwear: <path d="M9 13h30l-2 8c-4 2-7 6-8 13h-10c-1-7-4-11-8-13zM9 17h30" />,
  looks: (
    <>
      <path d="M24 9a3 3 0 1 1 3 3l-3 2.5" />
      <path d="M24 14.5L7 30h34z" />
      <path d="M12 30v8M36 30v8" />
    </>
  ),
};

export function CategoryIcon({ name, className }: { name: CategoryIconName } & P) {
  return (
    <svg {...base} className={className} aria-hidden>
      {paths[name]}
    </svg>
  );
}

export function CrownIcon({ className }: P) {
  return (
    <svg viewBox="0 0 64 40" className={className} aria-hidden fill="currentColor">
      <path d="M4 12l12 10L32 2l16 20 12-10-5 24H9z" opacity="0.95" />
      <rect x="9" y="34" width="46" height="5" rx="1.5" />
      <circle cx="4" cy="11" r="3" />
      <circle cx="32" cy="3" r="3" />
      <circle cx="60" cy="11" r="3" />
    </svg>
  );
}

export function WhatsAppIcon({ className }: P) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden fill="currentColor">
      <path d="M16.04 3C9.4 3 4 8.33 4 14.9c0 2.1.56 4.16 1.62 5.96L4 28l7.36-1.92a12.1 12.1 0 0 0 4.68.94C22.67 27.02 28 21.69 28 15.12 28 8.33 22.67 3 16.04 3zm0 21.94c-1.5 0-2.97-.4-4.25-1.15l-.3-.18-4.37 1.14 1.17-4.23-.2-.32a9.86 9.86 0 0 1-1.5-5.3c0-5.45 4.47-9.9 9.97-9.9 5.44 0 9.86 4.46 9.86 10.02 0 5.47-4.43 9.92-10.38 9.92zm5.47-7.4c-.3-.15-1.77-.87-2.04-.97-.28-.1-.48-.15-.68.15-.2.3-.78.97-.96 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.9-.8-1.5-1.78-1.67-2.08-.17-.3-.02-.46.13-.6.13-.14.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.68-1.63-.93-2.23-.24-.58-.49-.5-.68-.51h-.58c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.08c.15.2 2.1 3.2 5.08 4.49.71.3 1.27.49 1.7.63.72.23 1.37.2 1.88.12.58-.09 1.77-.72 2.02-1.42.25-.7.25-1.3.17-1.42-.07-.13-.27-.2-.57-.35z" />
    </svg>
  );
}

export function InstagramIcon({ className }: P) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden fill="none" stroke="currentColor" strokeWidth="1.6">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4.2" />
      <circle cx="17.4" cy="6.6" r="0.9" fill="currentColor" stroke="none" />
    </svg>
  );
}
