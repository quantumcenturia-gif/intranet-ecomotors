"use client";

import { useActionState, useState } from "react";
import { Check, Loader2, Minus, Plus } from "lucide-react";
import { guardarAsistencia } from "@/app/(intranet)/chocoemu/actions";
import type { Rsvp } from "@/lib/choco";
import { display } from "./fonts";

/** Tarjeta «¿Vienes?»: Sí, voy / No podré, con acompañantes y restricciones opcionales. */
export default function Asistencia({
  rsvp, preseleccion, abierto, cierreTexto, cerradoTexto, soloLectura,
}: {
  rsvp: Rsvp | null;
  preseleccion: boolean | null;
  abierto: boolean;
  cierreTexto: string;
  cerradoTexto?: string;
  soloLectura: string | null;
}) {
  const [state, action, pending] = useActionState(guardarAsistencia, undefined);
  const [asistira, setAsistira] = useState<boolean | null>(preseleccion ?? rsvp?.asistira ?? null);
  const [acomp, setAcomp] = useState(rsvp?.acompanantes ?? 0);
  const bloqueado = !abierto || !!soloLectura;
  // Viene del botón del correo y aún no lo guardó (o eligió otra cosa)
  const faltaConfirmar = preseleccion !== null && (rsvp?.asistira ?? null) !== preseleccion && !state?.ok;
  const guardado = state?.ok ? asistira : rsvp?.asistira ?? null;

  return (
    <section id="asistencia" className="mb-6 scroll-mt-20 overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-sm">
      <div className="flex items-center justify-between gap-3 border-b border-neutral-100 bg-[#070708] px-5 py-3 text-white">
        <h2 className={`${display.className} text-lg font-black uppercase tracking-wide`}>
          ¿Vienes? <span className="text-[#D7141E]">Confirma tu asistencia</span>
        </h2>
        <span aria-hidden className="checkered hidden h-5 w-16 shrink-0 rounded-sm opacity-80 sm:block" />
      </div>

      <form action={action} className="space-y-4 p-5">
        {faltaConfirmar && (
          <p role="status" className="rounded-lg border-l-4 border-[#FF5A1E] bg-orange-50 px-3 py-2 text-sm text-orange-900">
            Falta un paso: revisa tu respuesta y pulsa <b>Confirmar</b>.
          </p>
        )}
        {guardado !== null && !faltaConfirmar && (
          <p className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-sm text-emerald-700">
            <Check className="h-4 w-4" />
            <b>{guardado ? "Tu respuesta: ¡Sí, vas!" : "Tu respuesta: no podrás ir."}</b>
            {abierto && <span className="w-full text-neutral-500 sm:w-auto">Puedes cambiarla mientras la confirmación esté abierta.</span>}
          </p>
        )}

        <div className="grid grid-cols-2 gap-3" role="radiogroup" aria-label="¿Vienes a la ChocoEMU?">
          <Opcion activa={asistira === true} disabled={bloqueado} onClick={() => setAsistira(true)} tono="rojo">
            🏁 Sí, voy
          </Opcion>
          <Opcion activa={asistira === false} disabled={bloqueado} onClick={() => setAsistira(false)} tono="negro">
            No podré
          </Opcion>
        </div>
        <input type="hidden" name="asistira" value={asistira === null ? "" : asistira ? "si" : "no"} />

        {asistira && (
          <div className="grid animate-rise gap-4 sm:grid-cols-[auto_1fr]">
            <div>
              <p className="mb-1 text-xs font-medium uppercase tracking-wide text-neutral-500">Acompañantes (opcional)</p>
              <div className="flex items-center gap-2">
                <button type="button" disabled={bloqueado || acomp <= 0} onClick={() => setAcomp(acomp - 1)} aria-label="Uno menos" className="rounded-lg border border-neutral-300 p-2 transition hover:bg-neutral-50 active:scale-90 disabled:opacity-40">
                  <Minus className="h-4 w-4" />
                </button>
                <span className="w-8 text-center text-lg font-bold" aria-live="polite">{acomp}</span>
                <button type="button" disabled={bloqueado || acomp >= 5} onClick={() => setAcomp(acomp + 1)} aria-label="Uno más" className="rounded-lg border border-neutral-300 p-2 transition hover:bg-neutral-50 active:scale-90 disabled:opacity-40">
                  <Plus className="h-4 w-4" />
                </button>
              </div>
              <input type="hidden" name="acompanantes" value={acomp} />
            </div>
            <label className="block">
              <span className="mb-1 block text-xs font-medium uppercase tracking-wide text-neutral-500">Restricciones alimentarias (opcional)</span>
              <input
                name="restricciones"
                defaultValue={rsvp?.restricciones ?? ""}
                maxLength={200}
                disabled={bloqueado}
                placeholder="Ej.: sin lactosa, vegetariano, alergia al maní"
                className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm outline-none focus:border-[#D7141E] focus:ring-2 focus:ring-[#D7141E]/20 disabled:bg-neutral-50"
              />
            </label>
          </div>
        )}

        {state?.error && <p className="text-sm text-red-600">{state.error}</p>}
        {soloLectura && <p className="text-sm text-neutral-500">{soloLectura}</p>}
        {!abierto && !soloLectura && <p className="text-sm text-neutral-500">{cerradoTexto ?? "La confirmación ya se cerró."}</p>}

        {!bloqueado && (
          <div className="flex flex-wrap items-center gap-3">
            <button
              disabled={pending || asistira === null}
              className={`${display.className} inline-flex items-center gap-2 rounded-full bg-[#D7141E] px-6 py-2.5 text-sm font-black uppercase tracking-wide text-white shadow-md transition hover:bg-[#b5030f] active:scale-95 disabled:opacity-50 ${faltaConfirmar ? "ring-4 ring-[#FF5A1E]/40" : ""}`}
            >
              {pending && <Loader2 className="h-4 w-4 animate-spin" />} Confirmar
            </button>
            {state?.ok && <span className="animate-rise text-sm font-medium text-emerald-700">✅ ¡Guardado!</span>}
            <span className="text-xs text-neutral-500">Puedes cambiarla hasta {cierreTexto}</span>
          </div>
        )}
      </form>
    </section>
  );
}

function Opcion({ activa, disabled, onClick, tono, children }: {
  activa: boolean; disabled: boolean; onClick: () => void; tono: "rojo" | "negro"; children: React.ReactNode;
}) {
  const on = tono === "rojo" ? "border-[#D7141E] bg-[#D7141E] text-white shadow-lg shadow-[#D7141E]/30" : "border-[#070708] bg-[#070708] text-white shadow-lg";
  return (
    <button
      type="button"
      role="radio"
      aria-checked={activa}
      disabled={disabled}
      onClick={onClick}
      className={`${display.className} rounded-xl border-2 px-3 py-4 text-base font-black uppercase tracking-wide transition active:scale-[0.97] disabled:cursor-not-allowed md:text-lg ${
        activa ? on : "border-neutral-200 bg-white text-neutral-700 hover:border-neutral-400"
      } ${disabled && !activa ? "opacity-50" : ""}`}
    >
      {children}
    </button>
  );
}
