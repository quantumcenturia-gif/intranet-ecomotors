"use client";

import { useState, useTransition } from "react";
import { Download, KeyRound, Loader2 } from "lucide-react";
import { crearInvitaciones, type Invitacion } from "@/app/(intranet)/chocoemu/actions";
import { btnDark, btnGhost } from "@/components/ui";
import { csv, descargar, CopiarBoton } from "./Exportar";

type Persona = { member_id: string; nombre: string; correo: string };

/**
 * Enlaces para crear contraseña (quienes nunca entraron) y la lista para el envío del correo.
 * Los enlaces solo se muestran aquí, una vez: no se guardan en ningún lado.
 */
export default function Invitaciones({ todos, sinAcceso }: { todos: Persona[]; sinAcceso: number }) {
  const [filas, setFilas] = useState<Invitacion[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  const generar = () => {
    const ok = window.confirm(
      `Se crearán enlaces nuevos para ${sinAcceso} ${sinAcceso === 1 ? "persona" : "personas"}.\n\n` +
        "Si ya habías generado enlaces antes, esos dejarán de funcionar.\n\n¿Continuar?",
    );
    if (!ok) return;
    setError(null);
    start(async () => {
      const r = await crearInvitaciones();
      if (r.error) setError(r.error);
      else setFilas(r.filas ?? []);
    });
  };

  const enlaces = new Map((filas ?? []).map((f) => [f.member_id, f.enlace]));
  const listaCorreo = () =>
    csv([
      ["nombre", "correo", "enlace"],
      ...todos.map((p) => [p.nombre, p.correo, enlaces.get(p.member_id) ?? ""]),
    ]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={generar} disabled={pending || sinAcceso === 0} className={btnDark}>
          {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <KeyRound className="h-4 w-4" />}
          {filas ? "Volver a generar enlaces" : `Generar enlaces (${sinAcceso})`}
        </button>
        <button type="button" className={btnGhost} onClick={() => descargar("chocoemu-lista-para-correo.csv", listaCorreo())}>
          <Download className="h-4 w-4" /> Lista para el correo ({todos.length})
        </button>
      </div>
      {!filas && sinAcceso > 0 && (
        <p className="text-xs text-neutral-500">
          Genera los enlaces <b>antes</b> de descargar la lista para el correo; si no, la columna «enlace» saldrá vacía.
        </p>
      )}
      {error && <p className="text-sm text-red-600">{error}</p>}

      {filas && (
        <div className="animate-rise rounded-xl border border-amber-200 bg-amber-50 p-4">
          <p className="mb-3 text-sm text-amber-900">
            ✅ {filas.length} enlaces creados. <b>Solo se muestran ahora</b>: descarga la lista para el correo antes de salir.
            Cada enlace sirve <b>una sola vez</b> y caduca en <b>21 días</b>. No los compartas en grupos: cada uno es personal.
          </p>
          <ul className="max-h-72 space-y-1 overflow-y-auto text-sm">
            {filas.map((f) => (
              <li key={f.member_id} className="flex flex-wrap items-center gap-x-2 rounded-lg bg-white px-3 py-1.5">
                <span className="font-medium">{f.full_name}</span>
                <span className="text-xs text-neutral-500">{f.email}</span>
                <span className="ml-auto"><CopiarBoton texto={f.enlace} label="Copiar enlace" /></span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
