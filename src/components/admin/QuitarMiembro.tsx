"use client";

import { useRef, useState } from "react";
import { Archive, Trash2, UserMinus, X } from "lucide-react";
import SubmitButton from "@/components/SubmitButton";

/**
 * Botón «Quitar» de cada fila de Administración. Va DENTRO del formulario de la fila
 * (después del botón Guardar, para que Enter siga guardando) y envía ese mismo formulario
 * a la acción `baja` o `borrar`.
 */
export default function QuitarMiembro({
  nombre,
  retirado,
  esYo,
  baja,
  borrar,
}: {
  nombre: string;
  retirado: boolean;
  esYo: boolean;
  baja: (formData: FormData) => Promise<void>;
  borrar: (formData: FormData) => Promise<void>;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [abierto, setAbierto] = useState(false);
  const [entiendo, setEntiendo] = useState(false);

  const abrir = () => {
    setEntiendo(false);
    setAbierto(true);
    ref.current?.showModal();
  };
  const cerrar = () => ref.current?.close();

  if (esYo) {
    return (
      <span title="No puedes quitarte a ti mismo" className="rounded-md border border-neutral-200 p-1.5 text-neutral-300">
        <UserMinus className="h-4 w-4" />
      </span>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={abrir}
        aria-label={`Quitar a ${nombre}`}
        title="Quitar del equipo"
        className="rounded-md border border-neutral-300 p-1.5 text-neutral-500 transition hover:border-brand-500 hover:bg-brand-50 hover:text-brand-600"
      >
        <UserMinus className="h-4 w-4" />
      </button>

      <dialog
        ref={ref}
        onClose={() => setAbierto(false)}
        onClick={(e) => e.target === ref.current && cerrar()}
        className="m-auto w-[min(32rem,calc(100vw-2rem))] rounded-2xl p-0 shadow-2xl backdrop:bg-black/50"
      >
        <div className="p-5">
          <div className="mb-4 flex items-start justify-between gap-3">
            <h3 className="text-lg font-bold">Quitar a {nombre}</h3>
            <button type="button" onClick={cerrar} aria-label="Cerrar" className="rounded-md p-1 text-neutral-500 hover:bg-neutral-100">
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="space-y-3 text-sm">
            <section className="rounded-xl border border-neutral-200 p-4">
              <p className="flex items-center gap-2 font-semibold"><Archive className="h-4 w-4 text-brand-600" /> Dar de baja <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700">Recomendado</span></p>
              {retirado ? (
                <p className="mt-1 text-neutral-600">
                  Ya está dado/a de baja. Para que vuelva, cambia su <b>Estado</b> a «Activo» y guarda.
                </p>
              ) : (
                <>
                  <p className="mt-1 text-neutral-600">
                    Ya no podrá entrar a la intranet y deja de aparecer en listas, tareas y asistencias. <b>Su historial se guarda.</b> Si
                    vuelve, cambia su Estado a «Activo».
                  </p>
                  <SubmitButton
                    formAction={baja}
                    disabled={!abierto}
                    pendingText="Dando de baja…"
                    className="mt-3 inline-flex items-center gap-2 rounded-lg bg-black px-4 py-2 font-semibold text-white hover:bg-neutral-800 disabled:opacity-50"
                  >
                    <Archive className="h-4 w-4" /> Dar de baja
                  </SubmitButton>
                </>
              )}
            </section>

            <section className="rounded-xl border border-red-200 bg-red-50/50 p-4">
              <p className="flex items-center gap-2 font-semibold text-red-700"><Trash2 className="h-4 w-4" /> Borrar para siempre</p>
              <p className="mt-1 text-neutral-700">
                Borra su ficha, su cuenta y <b>todo su historial</b> (horas, asistencias, votos…). Úsalo solo para fichas repetidas o
                creadas por error. <b>No se puede deshacer.</b>
              </p>
              <label className="mt-3 flex items-center gap-2 text-neutral-700">
                <input type="checkbox" checked={entiendo} onChange={(e) => setEntiendo(e.target.checked)} className="h-4 w-4 accent-red-600" />
                Entiendo que no se puede deshacer
              </label>
              <SubmitButton
                formAction={borrar}
                disabled={!abierto || !entiendo}
                pendingText="Borrando…"
                className="mt-3 inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 font-semibold text-white hover:bg-red-700 disabled:opacity-40"
              >
                <Trash2 className="h-4 w-4" /> Borrar para siempre
              </SubmitButton>
            </section>
          </div>

          <div className="mt-4 text-right">
            <button type="button" onClick={cerrar} className="rounded-lg px-4 py-2 text-sm font-medium text-neutral-600 hover:bg-neutral-100">
              Cancelar
            </button>
          </div>
        </div>
      </dialog>
    </>
  );
}
