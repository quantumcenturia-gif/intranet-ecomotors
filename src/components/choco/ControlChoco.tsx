"use client";

import { useActionState, useState, useTransition } from "react";
import { AlertTriangle, CheckCircle2, Loader2, Lock, Unlock } from "lucide-react";
import SubmitButton from "@/components/SubmitButton";
import { btnPrimary, inputCls } from "@/components/ui";
import {
  cambiarInterruptor, guardarConfig, guardarFechasVotacion, type ChocoState, type Interruptor,
} from "@/app/(intranet)/chocoemu/actions";

const lbl = "mb-1 block text-xs font-medium uppercase tracking-wide text-neutral-500";

function Aviso({ state, ok }: { state: ChocoState; ok: string }) {
  if (state?.error)
    return (
      <p role="alert" className="flex items-start gap-2 text-sm font-medium text-brand-700">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" /> {state.error}
      </p>
    );
  if (state?.ok)
    return (
      <p key={state.at} role="status" className="flex animate-rise items-start gap-2 text-sm font-medium text-emerald-700">
        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" /> {ok}
      </p>
    );
  return null;
}

/** Tarjeta con un interruptor: muestra si está abierto y un botón para abrir/cerrar al instante. */
function Parte({
  titulo, detalle, campo, encendido, abierto, estadoTexto, children,
}: {
  titulo: string;
  detalle: string;
  campo: Interruptor;
  encendido: boolean; // valor del interruptor
  abierto: boolean; // abierto de verdad ahora (interruptor + fechas)
  estadoTexto: string;
  children?: React.ReactNode;
}) {
  const [pending, start] = useTransition();
  const [state, setState] = useState<ChocoState>(undefined);
  const cambiar = () => start(async () => setState(await cambiarInterruptor(campo, !encendido)));
  return (
    <div className="flex flex-col gap-3 rounded-xl border border-neutral-200 bg-white p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="font-bold">{titulo}</h3>
          <p className="text-xs text-neutral-500">{detalle}</p>
        </div>
        <span
          className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-bold ${abierto ? "bg-emerald-100 text-emerald-800" : "bg-neutral-200 text-neutral-700"}`}
        >
          {abierto ? "● Abierta" : "● Cerrada"}
        </span>
      </div>
      <p className="text-sm text-neutral-700">{estadoTexto}</p>
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={cambiar}
          disabled={pending}
          className={
            encendido
              ? "inline-flex items-center gap-2 rounded-lg border border-neutral-300 bg-white px-4 py-2 text-sm font-semibold text-neutral-800 transition hover:bg-neutral-100 disabled:opacity-60"
              : "inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-60"
          }
        >
          {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : encendido ? <Lock className="h-4 w-4" /> : <Unlock className="h-4 w-4" />}
          {encendido ? "Cerrar ahora" : "Abrir"}
        </button>
        <Aviso state={state} ok={encendido ? "Abierta." : "Cerrada."} />
      </div>
      {children}
    </div>
  );
}

export type ControlProps = {
  rsvp: { encendido: boolean; abierto: boolean; texto: string };
  invitados: { encendido: boolean; abierto: boolean; texto: string };
  votacion: { encendido: boolean; abierto: boolean; texto: string; inicio: string; cierre: string };
  evento: string;
  autovoto: boolean;
};

export default function ControlChoco({ rsvp, invitados, votacion, evento, autovoto }: ControlProps) {
  const [sv, accionVot] = useActionState<ChocoState, FormData>(guardarFechasVotacion, undefined);
  const [sc, accionCfg] = useActionState<ChocoState, FormData>(guardarConfig, undefined);
  const [ini, setIni] = useState(votacion.inicio);
  const [cie, setCie] = useState(votacion.cierre);
  const [ev, setEv] = useState(evento);
  const [auto, setAuto] = useState(autovoto);

  return (
    <div className="space-y-4">
      <div className="grid gap-4 lg:grid-cols-3">
        <Parte
          titulo="Confirmación de miembros"
          detalle="«¿Vienes a la ChocoEMU?» en la intranet"
          campo="rsvp_abierta"
          encendido={rsvp.encendido}
          abierto={rsvp.abierto}
          estadoTexto={rsvp.texto}
        />
        <Parte
          titulo="Invitados externos"
          detalle="Formulario público /invitacion"
          campo="invitados_abierto"
          encendido={invitados.encendido}
          abierto={invitados.abierto}
          estadoTexto={invitados.texto}
        />
        <Parte
          titulo="Votación de nominaciones"
          detalle="Las 26 nominaciones"
          campo="votacion_abierta"
          encendido={votacion.encendido}
          abierto={votacion.abierto}
          estadoTexto={votacion.texto}
        >
          <form action={accionVot} className="space-y-3 border-t border-neutral-100 pt-3">
            <label className="block">
              <span className={lbl}>Se abre (opcional)</span>
              <input type="datetime-local" name="votacion_inicio" value={ini} onChange={(e) => setIni(e.target.value)} className={inputCls} />
              <span className="mt-1 block text-xs text-neutral-500">Vacío = abierta desde ya (si el botón está en «Abierta»).</span>
            </label>
            <label className="block">
              <span className={lbl}>Se cierra</span>
              <input type="datetime-local" name="votacion_cierre" required value={cie} onChange={(e) => setCie(e.target.value)} className={inputCls} />
            </label>
            <div className="flex flex-wrap items-center gap-3">
              <SubmitButton className={btnPrimary} pendingText="Guardando…">Guardar fechas</SubmitButton>
              {ini && (
                <button type="button" onClick={() => setIni("")} className="text-xs font-medium text-neutral-500 underline">
                  Quitar apertura
                </button>
              )}
            </div>
            <Aviso state={sv} ok="Fechas de la votación guardadas." />
          </form>
        </Parte>
      </div>

      <form action={accionCfg} className="grid gap-4 rounded-xl border border-neutral-200 bg-white p-4 md:grid-cols-2">
        <label className="block">
          <span className={lbl}>Inicio del evento (hora de Lima)</span>
          <input type="datetime-local" name="evento_inicio" required value={ev} onChange={(e) => setEv(e.target.value)} className={inputCls} />
          <span className="mt-1 block text-xs text-neutral-500">A esa hora se cierran solas la confirmación y el formulario de invitados.</span>
        </label>
        <label className="flex items-start gap-2 self-center text-sm">
          <input type="checkbox" name="autovoto" checked={auto} onChange={(e) => setAuto(e.target.checked)} className="mt-0.5 h-4 w-4 accent-[#D7141E]" />
          <span>Permitir votar por uno/a mismo/a <span className="text-neutral-500">(por defecto, no)</span></span>
        </label>
        <div className="flex flex-wrap items-center gap-3 md:col-span-2">
          <SubmitButton className={btnPrimary} pendingText="Guardando…">Guardar</SubmitButton>
          <Aviso state={sc} ok="Guardado." />
        </div>
      </form>
    </div>
  );
}
