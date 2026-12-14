"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronDown, Search, X } from "lucide-react";
import Avatar from "@/components/Avatar";
import type { Candidato } from "@/lib/choco";

const norm = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

/** Selector con buscador para elegir a una persona del equipo. */
export default function MemberPicker({
  value, onChange, candidatos, unidades, disabled = false, label,
}: {
  value: string | null;
  onChange: (id: string | null) => void;
  candidatos: Candidato[];
  unidades: Record<string, string>;
  disabled?: boolean;
  label: string;
}) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const box = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const elegido = candidatos.find((c) => c.id === value) ?? null;

  const lista = useMemo(() => {
    const t = norm(q.trim());
    if (!t) return candidatos;
    return candidatos.filter((c) => norm(`${c.full_name} ${unidades[c.unit_id] ?? ""}`).includes(t));
  }, [q, candidatos, unidades]);

  useEffect(() => {
    if (!open) return;
    input.current?.focus();
    const onDown = (e: MouseEvent) => {
      if (box.current && !box.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const pick = (id: string | null) => {
    onChange(id);
    setOpen(false);
    setQ("");
  };

  return (
    <div ref={box}>
      <button
        type="button"
        disabled={disabled}
        aria-expanded={open}
        aria-label={`${label}: ${elegido ? elegido.full_name : "sin elegir"}`}
        onClick={() => setOpen(!open)}
        className={`flex w-full items-center gap-2 rounded-lg border px-2.5 py-2 text-left text-sm transition disabled:cursor-not-allowed disabled:opacity-70 ${
          elegido ? "border-[#D7141E]/40 bg-white" : "border-dashed border-neutral-300 bg-neutral-50 hover:border-neutral-400"
        }`}
      >
        {elegido ? (
          <>
            <Avatar name={elegido.full_name} src={elegido.avatar_url} size={28} />
            <span className="min-w-0 flex-1 truncate font-medium">{elegido.full_name}</span>
          </>
        ) : (
          <span className="flex-1 text-neutral-500">Elegir a alguien…</span>
        )}
        {!disabled && <ChevronDown className={`h-4 w-4 shrink-0 text-neutral-400 transition ${open ? "rotate-180" : ""}`} />}
      </button>

      {open && (
        <div className="mt-1.5 animate-rise overflow-hidden rounded-lg border border-neutral-200 bg-white shadow-lg">
          <label className="flex items-center gap-2 border-b border-neutral-100 px-2.5">
            <Search className="h-4 w-4 shrink-0 text-neutral-400" />
            <input
              ref={input}
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Busca por nombre o área"
              aria-label="Buscar integrante"
              className="w-full py-2 text-sm outline-none"
              onKeyDown={(e) => {
                if (e.key === "Enter" && lista.length > 0) {
                  e.preventDefault();
                  pick(lista[0].id);
                }
              }}
            />
          </label>
          <ul role="listbox" aria-label={label} className="max-h-60 overflow-y-auto py-1">
            {value && (
              <li>
                <button type="button" onClick={() => pick(null)} className="flex w-full items-center gap-2 px-2.5 py-1.5 text-left text-sm text-neutral-500 hover:bg-neutral-50">
                  <X className="h-4 w-4" /> Quitar mi elección
                </button>
              </li>
            )}
            {lista.map((c) => (
              <li key={c.id} role="option" aria-selected={c.id === value}>
                <button
                  type="button"
                  onClick={() => pick(c.id)}
                  className={`flex w-full items-center gap-2 px-2.5 py-1.5 text-left text-sm hover:bg-[#D7141E]/5 ${c.id === value ? "bg-[#D7141E]/10 font-semibold" : ""}`}
                >
                  <Avatar name={c.full_name} src={c.avatar_url} size={26} />
                  <span className="min-w-0 flex-1 truncate">{c.full_name}</span>
                  <span className="shrink-0 text-[11px] text-neutral-400">{unidades[c.unit_id] ?? ""}</span>
                </button>
              </li>
            ))}
            {lista.length === 0 && <li className="px-3 py-3 text-sm text-neutral-500">Nadie con ese nombre.</li>}
          </ul>
        </div>
      )}
    </div>
  );
}
