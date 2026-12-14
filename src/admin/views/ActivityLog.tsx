"use client";

import { useState } from "react";
import { useAdmin } from "../AdminApp";
import { fmtDate, inputCls } from "../ui";

export function ActivityView() {
  const { data } = useAdmin();
  const [filter, setFilter] = useState("");
  const logs = data.logs.filter((l) => !filter || l.entity === filter);
  return (
    <div className="space-y-4">
      <select className={`${inputCls} max-w-xs`} value={filter} onChange={(e) => setFilter(e.target.value)} aria-label="Filtrar por tipo">
        <option value="">Todos os registros</option>
        {["produto", "categoria", "promoção", "vitrine", "usuário", "sessão"].map((e) => (
          <option key={e} value={e}>{e[0].toUpperCase() + e.slice(1)}</option>
        ))}
      </select>
      <div className="overflow-hidden rounded-xl border border-line bg-ink-2">
        <table className="w-full text-sm">
          <thead className="hidden bg-ink text-left text-[11px] uppercase tracking-wider text-muted sm:table-header-group">
            <tr><th className="px-4 py-3">Data</th><th className="px-4 py-3">Usuário</th><th className="px-4 py-3">Ação</th><th className="px-4 py-3">Registro</th></tr>
          </thead>
          <tbody className="divide-y divide-line">
            {logs.map((l) => (
              <tr key={l.id} className="grid grid-cols-2 gap-x-3 px-4 py-3 sm:table-row sm:p-0">
                <td className="order-3 text-[12px] text-muted sm:px-4 sm:py-3">{fmtDate(l.at)}</td>
                <td className="order-4 text-right text-[12px] text-muted sm:px-4 sm:py-3 sm:text-left sm:text-sm sm:text-text">{l.userName}</td>
                <td className="order-1 font-semibold sm:px-4 sm:py-3">{l.action}</td>
                <td className="order-2 text-right text-muted sm:px-4 sm:py-3 sm:text-left"><span className="text-[11px] uppercase tracking-wide text-gold/80">{l.entity}</span> · {l.entityName}</td>
              </tr>
            ))}
            {logs.length === 0 && <tr><td colSpan={4} className="px-4 py-8 text-center text-muted">Nenhum registro.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
