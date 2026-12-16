"use client";

import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import { Check, Loader2, Lock } from "lucide-react";
import { guardarVotos } from "@/app/(intranet)/chocoemu/actions";
import { BLOQUES, type Candidato, type Nominacion } from "@/lib/choco";
import MemberPicker from "./MemberPicker";
import { display } from "./fonts";

type Votos = Record<number, string | null>;

/** Votación por bloques: un selector por nominación y un botón «Enviar» al final de cada bloque. */
export default function Votacion({
  nominaciones, candidatos, unidades, misVotos, abierta, cierreTexto, cerradaTexto, soloLectura,
}: {
  nominaciones: Nominacion[];
  candidatos: Candidato[];
  unidades: Record<string, string>;
  misVotos: Votos;
  abierta: boolean;
  cierreTexto: string;
  cerradaTexto?: string;
  soloLectura: string | null;
}) {
  const [guardados, setGuardados] = useState<Votos>(misVotos);
  const [sel, setSel] = useState<Votos>(misVotos);
  const porBloque = useMemo(
    () => BLOQUES.map((b) => ({ ...b, noms: nominaciones.filter((n) => n.bloque === b.nombre) })).filter((b) => b.noms.length),
    [nominaciones],
  );
  const primeroIncompleto = porBloque.findIndex((b) => b.noms.some((n) => !misVotos[n.id]));
  const [tab, setTab] = useState(Math.max(0, primeroIncompleto));
  const [pending, start] = useTransition();
  const [msg, setMsg] = useState<{ ok?: string; error?: string } | null>(null);
  const top = useRef<HTMLDivElement>(null);
  const bloqueado = !abierta || !!soloLectura;

  const total = nominaciones.length;
  const hechas = nominaciones.filter((n) => guardados[n.id]).length;
  const actual = porBloque[tab];
  const sinEnviar = (n: Nominacion) => (sel[n.id] ?? null) !== (guardados[n.id] ?? null);
  const cambios = actual ? actual.noms.filter(sinEnviar) : [];
  const hayPendientes = nominaciones.some(sinEnviar);

  // Aviso del navegador si se va con votos elegidos pero sin enviar
  useEffect(() => {
    if (!hayPendientes) return;
    const h = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", h);
    return () => window.removeEventListener("beforeunload", h);
  }, [hayPendientes]);

  const enviar = () => {
    if (!actual) return;
    setMsg(null);
    start(async () => {
      const r = await guardarVotos(actual.nombre, cambios.map((n) => ({ nominacion_id: n.id, nominee_id: sel[n.id] ?? null })));
      if (r?.error) {
        setMsg({ error: r.error });
        return;
      }
      const nuevos = { ...guardados };
      cambios.forEach((n) => (nuevos[n.id] = sel[n.id] ?? null));
      setGuardados(nuevos);
      // Pasa al siguiente bloque que tenga nominaciones sin votar
      const sig = porBloque.findIndex((b, i) => i !== tab && b.noms.some((n) => !nuevos[n.id]));
      if (sig >= 0) {
        setMsg({ ok: `¡Votos de «${actual.nombre}» enviados! Sigue con «${porBloque[sig].nombre}».` });
        setTab(sig);
        top.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      } else {
        setMsg({ ok: "¡Votos enviados! Puedes cambiarlos hasta que cierre la votación." });
      }
    });
  };

  return (
    <section id="votacion" ref={top} className="mb-6 scroll-mt-20 overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-sm">
      <div className="bg-[#070708] px-5 pb-4 pt-3 text-white">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <h2 className={`${display.className} text-lg font-black uppercase tracking-wide`}>
            ¡Tú eliges a los <span className="text-[#D7141E]">nominados!</span>
          </h2>
          <p className="text-sm font-semibold" aria-live="polite">
            <span className="text-[#D7141E]">{hechas}</span> / {total} votadas
          </p>
        </div>
        <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-white/15" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={hechas} aria-label="Nominaciones votadas">
          <div className="h-full rounded-full bg-gradient-to-r from-[#D7141E] to-[#FF5A1E] transition-all duration-500" style={{ width: `${(hechas / Math.max(1, total)) * 100}%` }} />
        </div>
        <p className="mt-2 text-xs text-[#9A9AA0]">
          {abierta
            ? `Un voto por nominación. Nadie más ve por quién votas. Puedes cambiarlos hasta ${cierreTexto}`
            : (cerradaTexto ?? "La votación está cerrada. Los resultados se anuncian en la ChocoEMU.")}
        </p>
      </div>

      <div className="flex gap-1 overflow-x-auto border-b border-neutral-200 bg-neutral-50 px-2 pt-2" role="tablist">
        {porBloque.map((b, i) => {
          const v = b.noms.filter((n) => guardados[n.id]).length;
          const p = b.noms.some(sinEnviar);
          return (
            <button
              key={b.nombre}
              role="tab"
              aria-selected={i === tab}
              onClick={() => { setTab(i); setMsg(null); }}
              className={`shrink-0 rounded-t-lg border-b-2 px-3 py-2 text-sm font-semibold transition ${
                i === tab ? "border-[#D7141E] bg-white text-neutral-900" : "border-transparent text-neutral-500 hover:text-neutral-800"
              }`}
            >
              {b.emoji} {b.nombre}{" "}
              <span className={`ml-1 rounded-full px-1.5 py-0.5 text-[11px] ${v === b.noms.length ? "bg-emerald-100 text-emerald-700" : "bg-neutral-200 text-neutral-600"}`}>
                {v}/{b.noms.length}
              </span>
              {p && <span title="Tiene cambios sin enviar" className="ml-1 inline-block h-2 w-2 rounded-full bg-[#FF5A1E]" />}
            </button>
          );
        })}
      </div>

      {actual && (
        <div className="p-4 md:p-5">
          <div className="grid gap-3 md:grid-cols-2">
            {actual.noms.map((n) => {
              const listo = !!guardados[n.id] && sel[n.id] === guardados[n.id];
              return (
                <div key={n.id} className={`rounded-xl border p-3.5 transition ${listo ? "border-emerald-200 bg-emerald-50/40" : "border-neutral-200"}`}>
                  <div className="mb-2 flex items-start gap-2.5">
                    <span className={`${display.className} flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-[#070708] text-xs font-black text-white`}>
                      {n.id}
                    </span>
                    <div className="min-w-0 flex-1">
                      <h3 className={`${display.className} text-sm font-black uppercase leading-tight`}>{n.titulo}</h3>
                      <p className="text-xs italic text-neutral-500">{n.frase}</p>
                    </div>
                    {listo && <Check aria-label="Votada" className="h-4 w-4 shrink-0 text-emerald-600" />}
                  </div>
                  <MemberPicker
                    label={n.titulo}
                    value={sel[n.id] ?? null}
                    onChange={(id) => setSel((s) => ({ ...s, [n.id]: id }))}
                    candidatos={candidatos}
                    unidades={unidades}
                    disabled={bloqueado}
                  />
                </div>
              );
            })}
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-3">
            {bloqueado ? (
              <p className="flex items-center gap-2 text-sm text-neutral-500">
                <Lock className="h-4 w-4" /> {soloLectura ?? "La votación está cerrada."}
              </p>
            ) : (
              <>
                <button
                  onClick={enviar}
                  disabled={pending || cambios.length === 0}
                  className={`${display.className} inline-flex items-center gap-2 rounded-full bg-[#D7141E] px-6 py-2.5 text-sm font-black uppercase tracking-wide text-white shadow-md transition hover:bg-[#b5030f] active:scale-95 disabled:opacity-50`}
                >
                  {pending && <Loader2 className="h-4 w-4 animate-spin" />}
                  Enviar votos de {actual.nombre} ▶
                </button>
                <span className="text-xs text-neutral-500">
                  {cambios.length === 0
                    ? "No hay cambios sin enviar en este bloque."
                    : cambios.length === 1 ? "1 cambio sin enviar" : `${cambios.length} cambios sin enviar`}
                </span>
              </>
            )}
          </div>
          {msg?.ok && <p role="status" className="mt-3 animate-rise text-sm font-medium text-emerald-700">✅ {msg.ok}</p>}
          {msg?.error && <p role="alert" className="mt-3 text-sm text-red-600">{msg.error}</p>}
        </div>
      )}
    </section>
  );
}
