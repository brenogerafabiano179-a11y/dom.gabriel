"use client";

import { useState } from "react";
import { KeyRound, Pencil, Plus, UserCheck, UserX } from "lucide-react";
import type { PublicUser } from "@/types/catalog";
import { repo, type UserInput } from "@/lib/repo";
import { useAdmin } from "../AdminApp";
import { Button, Field, Modal, Toggle, fmtDate, inputCls, useAction } from "../ui";

export function UsersView() {
  const { data, user: me } = useAdmin();
  const [editing, setEditing] = useState<{ user: UserInput; resetOnly?: boolean } | null>(null);
  const { run } = useAction();

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <div className="text-sm text-muted">
          <p><strong className="text-text">Administrador</strong>: acesso completo, inclusive aparência, usuários e configurações.</p>
          <p><strong className="text-text">Editor</strong>: produtos, fotos, categorias e promoções.</p>
        </div>
        <Button className="shrink-0" onClick={() => setEditing({ user: { name: "", email: "", role: "editor", active: true, password: "" } })}>
          <Plus className="h-4 w-4" /> Novo usuário
        </Button>
      </div>

      <ul className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-ink-2">
        {data.users.map((u: PublicUser) => (
          <li key={u.id} className={`flex flex-wrap items-center gap-3 px-4 py-3 ${u.active ? "" : "opacity-60"}`}>
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-gold/40 font-serif text-lg text-gold-light">
              {u.name.slice(0, 1).toUpperCase()}
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-semibold">{u.name} {u.id === me.id && <span className="text-[11px] text-muted">(você)</span>}</p>
              <p className="truncate text-[12px] text-muted">{u.email} · último acesso: {fmtDate(u.lastLoginAt)}</p>
            </div>
            <span className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide ${u.role === "admin" ? "bg-gold text-ink" : "border border-line text-muted"}`}>
              {u.role === "admin" ? "Administrador" : "Editor"}
            </span>
            {!u.active && <span className="rounded-full border border-red-400/40 px-2.5 py-1 text-[10px] font-bold uppercase text-red-300">Desativado</span>}
            <div className="flex gap-1">
              <IconAct label="Editar" onClick={() => setEditing({ user: { ...u, password: "" } })}><Pencil className="h-4 w-4" /></IconAct>
              <IconAct label="Redefinir senha" onClick={() => setEditing({ user: { ...u, password: "" }, resetOnly: true })}><KeyRound className="h-4 w-4" /></IconAct>
              {u.id !== me.id && (
                <IconAct label={u.active ? "Desativar" : "Reativar"} onClick={() => run(() => repo.saveUser({ ...u, active: !u.active }), u.active ? "Acesso desativado." : "Acesso reativado.")}>
                  {u.active ? <UserX className="h-4 w-4" /> : <UserCheck className="h-4 w-4" />}
                </IconAct>
              )}
            </div>
          </li>
        ))}
      </ul>

      {editing && <UserForm initial={editing.user} resetOnly={editing.resetOnly} isSelf={editing.user.id === me.id} onClose={() => setEditing(null)} />}
    </div>
  );
}

function IconAct({ label, onClick, children }: { label: string; onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" aria-label={label} title={label} onClick={onClick} className="grid h-10 w-10 place-items-center rounded-full border border-line text-muted hover:border-gold/60 hover:text-gold-light">
      {children}
    </button>
  );
}

function UserForm({ initial, resetOnly, isSelf, onClose }: { initial: UserInput; resetOnly?: boolean; isSelf: boolean; onClose: () => void }) {
  const [u, setU] = useState(initial);
  const { run, busy } = useAction();
  const isNew = !initial.id;
  return (
    <Modal title={resetOnly ? `Redefinir senha — ${initial.name}` : isNew ? "Novo usuário" : "Editar usuário"} onClose={onClose}>
      <form
        className="space-y-4"
        onSubmit={async (e) => {
          e.preventDefault();
          const ok = await run(
            () => repo.saveUser({ ...u, password: u.password || undefined }),
            resetOnly ? "Senha redefinida." : isNew ? "Usuário criado." : "Usuário atualizado.",
          );
          if (ok) onClose();
        }}
      >
        {!resetOnly && (
          <>
            <Field label="Nome"><input className={inputCls} value={u.name} onChange={(e) => setU({ ...u, name: e.target.value })} required /></Field>
            <Field label="E-mail"><input type="email" className={inputCls} value={u.email} onChange={(e) => setU({ ...u, email: e.target.value })} required /></Field>
            <Field label="Permissão">
              <select className={inputCls} value={u.role} disabled={isSelf} onChange={(e) => setU({ ...u, role: e.target.value as UserInput["role"] })}>
                <option value="editor">Editor</option>
                <option value="admin">Administrador</option>
              </select>
            </Field>
            {!isSelf && <Toggle checked={u.active} onChange={(v) => setU({ ...u, active: v })} label="Acesso ativo" />}
          </>
        )}
        {(isNew || resetOnly) && (
          <Field label={resetOnly ? "Nova senha" : "Senha inicial"} hint="Mínimo de 8 caracteres. Passe para a pessoa e peça para trocar no primeiro acesso.">
            <input type="password" autoComplete="new-password" className={inputCls} value={u.password ?? ""} onChange={(e) => setU({ ...u, password: e.target.value })} required minLength={8} />
          </Field>
        )}
        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="ghost" onClick={onClose}>Cancelar</Button>
          <Button type="submit" busy={busy}>Salvar</Button>
        </div>
      </form>
    </Modal>
  );
}
