"use client";

import { useActionState, useState } from "react";
import { Loader2, Minus, Plus } from "lucide-react";
import { display } from "@/components/choco/fonts";
import { CHOCO } from "@/lib/choco";
import { confirmarInvitado } from "./actions";

const input =
  "w-full rounded-lg border border-neutral-300 px-3 py-2.5 text-base outline-none focus:border-[#D7141E] focus:ring-2 focus:ring-[#D7141E]/20";

export default function FormInvitado({ abierto }: { abierto: boolean }) {
  const [state, action, pending] = useActionState(confirmarInvitado, undefined);
  const [asistira, setAsistira] = useState<boolean | null>(null);
  const [acomp, setAcomp] = useState(0);

  if (state?.ok) {
    return (
      <div className="animate-rise py-4 text-center">
        <p className="text-5xl">{state.asistira ? "🏁" : "🤝"}</p>
        <p className={`${display.className} mt-3 text-2xl font-black uppercase`}>
          {state.asistira ? <>¡Te esperamos{state.nombre ? `, ${state.nombre}` : ""}!</> : <>¡Gracias por avisar{state.nombre ? `, ${state.nombre}` : ""}!</>}
        </p>
        <p className="mt-2 text-sm text-neutral-600">
          {state.asistira
            ? `${CHOCO.dia} ${CHOCO.numero} ${CHOCO.mes} · ${CHOCO.hora} · ${CHOCO.lugar}, ${CHOCO.salon}.`
            : "Te extrañaremos. ¡Será para la próxima!"}
        </p>
        {CHOCO.video && (
          <a href={`https://youtu.be/${CHOCO.video}`} target="_blank" rel="noopener noreferrer" className="mt-5 inline-block rounded-full bg-[#D7141E] px-5 py-2.5 text-sm font-bold text-white">
            ▶ Mira el video
          </a>
        )}
      </div>
    );
  }
  if (!abierto) {
    return <p className="py-4 text-center text-sm text-neutral-600">La confirmación ya está cerrada. Si tienes dudas, escribe a quien te invitó.</p>;
  }

  return (
    <form action={action} className="space-y-4">
      <label className="block">
        <span className="mb-1 block text-sm font-semibold text-neutral-800">Tu nombre y apellido *</span>
        <input name="nombre" required minLength={2} maxLength={120} autoComplete="name" className={input} />
      </label>

      <div>
        <span className="mb-1 block text-sm font-semibold text-neutral-800">¿Vienes? *</span>
        <div className="grid grid-cols-2 gap-3" role="radiogroup" aria-label="¿Vienes?">
          {([true, false] as const).map((v) => (
            <button
              key={String(v)}
              type="button"
              role="radio"
              aria-checked={asistira === v}
              onClick={() => setAsistira(v)}
              className={`${display.className} rounded-xl border-2 px-3 py-3.5 text-base font-black uppercase transition active:scale-[0.97] ${
                asistira === v
                  ? v ? "border-[#D7141E] bg-[#D7141E] text-white shadow-lg shadow-[#D7141E]/30" : "border-[#070708] bg-[#070708] text-white"
                  : "border-neutral-200 bg-white text-neutral-700 hover:border-neutral-400"
              }`}
            >
              {v ? "🏁 Sí, voy" : "No podré"}
            </button>
          ))}
        </div>
        <input type="hidden" name="asistira" value={asistira === null ? "" : asistira ? "si" : "no"} />
      </div>

      {asistira && (
        <div className="animate-rise space-y-4">
          <div>
            <span className="mb-1 block text-sm font-semibold text-neutral-800">¿Cuántas personas vienen contigo?</span>
            <div className="flex items-center gap-3">
              <button type="button" disabled={acomp <= 0} onClick={() => setAcomp(acomp - 1)} aria-label="Una menos" className="rounded-lg border border-neutral-300 p-2.5 active:scale-90 disabled:opacity-40">
                <Minus className="h-4 w-4" />
              </button>
              <span className="w-8 text-center text-xl font-bold" aria-live="polite">{acomp}</span>
              <button type="button" disabled={acomp >= 5} onClick={() => setAcomp(acomp + 1)} aria-label="Una más" className="rounded-lg border border-neutral-300 p-2.5 active:scale-90 disabled:opacity-40">
                <Plus className="h-4 w-4" />
              </button>
              <span className="text-xs text-neutral-500">{acomp === 0 ? "Solo yo" : `Yo + ${acomp}`}</span>
            </div>
            <input type="hidden" name="acompanantes" value={acomp} />
          </div>
          <label className="block">
            <span className="mb-1 block text-sm font-semibold text-neutral-800">Restricciones alimentarias <span className="font-normal text-neutral-500">(opcional)</span></span>
            <input name="restricciones" maxLength={200} placeholder="Ej.: sin lactosa, vegetariano" className={input} />
          </label>
        </div>
      )}

      <label className="block">
        <span className="mb-1 block text-sm font-semibold text-neutral-800">Celular / WhatsApp <span className="font-normal text-neutral-500">(opcional)</span></span>
        <input name="celular" type="tel" maxLength={30} autoComplete="tel" className={input} />
      </label>
      <label className="block">
        <span className="mb-1 block text-sm font-semibold text-neutral-800">¿Quién te invitó? <span className="font-normal text-neutral-500">(opcional)</span></span>
        <input name="invitado_por" maxLength={120} className={input} />
      </label>
      {/* Campo trampa para robots: oculto para las personas */}
      <input name="sitio" tabIndex={-1} autoComplete="off" aria-hidden className="absolute -left-[9999px] h-0 w-0 opacity-0" />

      {state?.error && <p className="text-sm text-red-600">{state.error}</p>}
      <button
        disabled={pending || asistira === null}
        className={`${display.className} flex w-full items-center justify-center gap-2 rounded-full bg-[#D7141E] py-3.5 text-base font-black uppercase tracking-wide text-white shadow-lg transition hover:bg-[#b5030f] active:scale-[0.98] disabled:opacity-50`}
      >
        {pending && <Loader2 className="h-5 w-5 animate-spin" />} Enviar mi respuesta ▶
      </button>
      <p className="text-center text-xs text-neutral-500">Tus datos solo los ve la coordinación del evento.</p>
    </form>
  );
}
