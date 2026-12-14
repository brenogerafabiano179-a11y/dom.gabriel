"use client";

import { useEffect, useState } from "react";
import { adminUrl } from "@/lib/asset";

export function AdminLink({ className }: { className?: string }) {
  const [href, setHref] = useState("/admin/");
  useEffect(() => setHref(adminUrl()), []);
  return <a href={href} className={className}>Área da loja</a>;
}
