"use client";

import { useActionState, useState } from "react";
import { CheckCircle2, AlertTriangle } from "lucide-react";
import SubmitButton from "@/components/SubmitButton";
import { btnPrimary, inputCls } from "@/components/ui";
import { guardarConfig, type ChocoState } from "@/app/(intranet)/chocoemu/actions";

const lbl = "mb-1 block text-xs font-medium uppercase tracking-wide text-neutral-500";

function bonito(v: string) {
  const d = new Date(`${v}:00-05:00`);
  if (Number.isNaN(d.getTime())) return v;
  return new Intl.DateTimeFormat("es-PE", {
    timeZone: "America/Lima", weekday: "long", day: "numeric", month: "long", hour: "numeric", minute: "2-digit",
  }).format(d);
}

/** Fechas y reglas de la ChocoEMU. Avisa aquí mismo si se guardó o qué falta. */
export default function ConfigFechas({ cierre, inicio, autovoto }: { cierre: string; inicio: string; autovoto: boolean }) {
  const [state, action] = useActionState<ChocoState, FormData>(guardarConfig, undefined);
  const [c, setC] = useState(cierre);
  const [i, setI] = useState(inicio);
  const [auto, setAuto] = useState(autovoto);
  const alReves = !!c && !!i && c > i;

  return (
    <form action={action} className="grid gap-4 md:grid-cols-2">
      <label className="block">
        <span className={lbl}>Cierre de la votación (hora de Lima)</span>
        <input type="datetime-local" name="votacion_cierre" required value={c} onChange={(e) => setC(e.target.value)} className={inputCls} />
      </label>
      <label className="block">
        <span className={lbl}>Inicio del evento (se cierra la confirmación)</span>
        <input type="datetime-local" name="evento_inicio" required value={i} onChange={(e) => setI(e.target.value)} className={inputCls} />
      </label>
      <label className="flex items-start gap-2 text-sm md:col-span-2">
        <input type="checkbox" name="autovoto" checked={auto} onChange={(e) => setAuto(e.target.checked)} className="mt-0.5 h-4 w-4 accent-[#D7141E]" />
        <span>Permitir votar por uno/a mismo/a <span className="text-neutral-500">(por defecto, no)</span></span>
      </label>
      {alReves && (
        <p className="flex items-start gap-2 text-sm text-amber-700 md:col-span-2">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" /> El cierre de la votación quedó después del inicio del evento. Ponlo antes para poder guardar.
        </p>
      )}
      <div className="flex flex-wrap items-center gap-3 md:col-span-2">
        <SubmitButton className={btnPrimary} pendingText="Guardando…" disabled={alReves}>Guardar</SubmitButton>
        {state?.error && (
          <p role="alert" className="flex items-start gap-2 text-sm font-medium text-brand-700">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" /> {state.error}
          </p>
        )}
        {state?.ok && (
          <p key={state.at} role="status" className="flex items-start gap-2 text-sm font-medium text-emerald-700">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
            Guardado. La votación cierra el {bonito(c)} y el evento empieza el {bonito(i)}
          </p>
        )}
      </div>
    </form>
  );
}
