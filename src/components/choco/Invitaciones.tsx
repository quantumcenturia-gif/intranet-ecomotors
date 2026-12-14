"use client";

import { useState, useTransition } from "react";
import { Download, KeyRound, Loader2, RefreshCw } from "lucide-react";
import { crearInvitaciones, type Invitacion } from "@/app/(intranet)/chocoemu/actions";
import { btnDark, btnGhost, card } from "@/components/ui";
import { csv, descargar, CopiarBoton } from "./Exportar";

type Persona = { member_id: string; nombre: string; correo: string };
export type SinAccesoFila = { member_id: string; full_name: string; email: string; area: string; situacion: string };

/**
 * Enlaces para crear contraseña (quienes nunca entraron) y la lista para el envío del correo.
 * Los enlaces solo se muestran aquí, una vez: no se guardan en ningún lado.
 */
export default function Invitaciones({ todos, sinAcceso }: { todos: Persona[]; sinAcceso: SinAccesoFila[] }) {
  const [enlaces, setEnlaces] = useState<Map<string, string>>(new Map());
  const [tanda, setTanda] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const [uno, setUno] = useState<string | null>(null);

  const agregar = (filas: Invitacion[]) =>
    setEnlaces((prev) => {
      const m = new Map(prev);
      filas.forEach((f) => m.set(f.member_id, f.enlace));
      return m;
    });

  const generarTodos = () => {
    const n = sinAcceso.length;
    const ok = window.confirm(
      `Se crearán enlaces para ${n} ${n === 1 ? "persona" : "personas"}.\n\n` +
        "Hazlo una sola vez, justo antes del envío: si ya habías enviado enlaces, esos dejarán de funcionar.\n\n¿Continuar?",
    );
    if (!ok) return;
    setError(null);
    start(async () => {
      const r = await crearInvitaciones();
      if (r.error) setError(r.error);
      else {
        agregar(r.filas ?? []);
        setTanda(true);
      }
    });
  };

  const generarUno = (p: SinAccesoFila) => {
    if (!window.confirm(`¿Crear un enlace nuevo para ${p.full_name}?\n\nSu enlace anterior dejará de funcionar. Los de los demás siguen igual.`)) return;
    setError(null);
    setUno(p.member_id);
    start(async () => {
      const r = await crearInvitaciones(p.member_id);
      setUno(null);
      if (r.error) setError(r.error);
      else if (!r.filas?.length) setError(`${p.full_name} ya activó su cuenta: ya no necesita enlace.`);
      else agregar(r.filas);
    });
  };

  const listaCorreo = () =>
    csv([["nombre", "correo", "enlace"], ...todos.map((p) => [p.nombre, p.correo, enlaces.get(p.member_id) ?? ""])]);

  return (
    <div className="space-y-3">
      {sinAcceso.length > 0 && (
        <div className={`${card} max-h-96 overflow-y-auto`}>
          <table className="w-full text-sm">
            <thead className="sticky top-0 z-10 bg-neutral-50 text-left text-xs uppercase tracking-wide text-neutral-500">
              <tr>
                <th className="px-3 py-2">Nombre</th>
                <th className="hidden px-3 py-2 md:table-cell">Área</th>
                <th className="px-3 py-2">Situación</th>
                <th className="px-3 py-2 text-right">Enlace</th>
              </tr>
            </thead>
            <tbody>
              {sinAcceso.map((s) => {
                const enlace = enlaces.get(s.member_id);
                return (
                  <tr key={s.member_id} className="border-t border-neutral-100 align-middle">
                    <td className="px-3 py-1.5">
                      <span className="font-medium">{s.full_name}</span>
                      <span className="block break-all text-xs text-neutral-500">{s.email}</span>
                    </td>
                    <td className="hidden px-3 py-1.5 text-neutral-500 md:table-cell">{s.area}</td>
                    <td className="px-3 py-1.5 text-xs text-neutral-500">{s.situacion}</td>
                    <td className="px-3 py-1.5 text-right">
                      {enlace ? (
                        <CopiarBoton texto={enlace} label="Copiar enlace" />
                      ) : (
                        <button type="button" disabled={pending} onClick={() => generarUno(s)} className={`${btnGhost} !px-2 !py-1 text-xs`} title="Crear un enlace solo para esta persona">
                          {uno === s.member_id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <RefreshCw className="h-3.5 w-3.5" />} Enlace nuevo
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={generarTodos} disabled={pending || sinAcceso.length === 0 || tanda} className={btnDark}>
          {pending && !uno ? <Loader2 className="h-4 w-4 animate-spin" /> : <KeyRound className="h-4 w-4" />}
          {tanda ? "Enlaces creados" : `Generar enlaces para todos (${sinAcceso.length})`}
        </button>
        <button type="button" className={btnGhost} onClick={() => descargar("chocoemu-lista-para-correo.csv", listaCorreo())}>
          <Download className="h-4 w-4" /> Lista para el correo ({todos.length})
        </button>
      </div>
      {error && <p className="text-sm text-red-600">{error}</p>}
      {!tanda && sinAcceso.length > 0 && (
        <p className="text-xs text-neutral-500">
          Para el envío masivo: pulsa <b>«Generar enlaces para todos»</b> y luego <b>«Lista para el correo»</b>, en ese orden y sin salir de la página.
          Si a alguien se le pierde o le caduca el enlace, usa <b>«Enlace nuevo»</b> en su fila y mándaselo por WhatsApp: los demás no se ven afectados.
        </p>
      )}
      {enlaces.size > 0 && (
        <p className="animate-rise rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
          ✅ {enlaces.size} {enlaces.size === 1 ? "enlace creado" : "enlaces creados"}. <b>Solo se muestran ahora</b>: si es el envío masivo, descarga
          ya la «Lista para el correo». Cada enlace es personal, sirve <b>una sola vez</b> y caduca en <b>21 días</b>.
        </p>
      )}
    </div>
  );
}
