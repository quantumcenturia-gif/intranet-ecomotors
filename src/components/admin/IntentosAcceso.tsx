import { LockKeyhole, ShieldAlert, Unlock } from "lucide-react";
import SubmitButton from "@/components/SubmitButton";
import { card } from "@/components/ui";
import type { ResumenIntento } from "@/lib/intentos";

const hora = (iso: string) =>
  new Intl.DateTimeFormat("es-PE", { timeZone: "America/Lima", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" }).format(new Date(iso));

/** Intentos fallidos de inicio de sesión de las últimas 24 h (solo coordinación). */
export default function IntentosAcceso({
  filas,
  falta,
  quitarPausa,
}: {
  filas: ResumenIntento[];
  falta: boolean;
  quitarPausa: (formData: FormData) => Promise<void>;
}) {
  const enPausa = filas.filter((f) => f.pausaHasta).length;
  return (
    <section className={`${card} mb-6 p-5`}>
      <h2 className="mb-1 flex items-center gap-2 font-semibold"><ShieldAlert className="h-5 w-5 text-brand-600" /> Intentos de acceso</h2>
      <p className="mb-3 text-sm text-neutral-600">
        Con <b>5 contraseñas equivocadas</b> seguidas, ese correo queda en pausa <b>15 minutos</b>. Aquí ves los intentos fallidos de las
        últimas 24 horas. Si alguien del equipo quedó en pausa por error, quítasela.
      </p>
      {falta ? (
        <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-800">Falta correr el SQL 17 (17_limite_intentos_acceso.sql) en Supabase para activar el límite.</p>
      ) : !filas.length ? (
        <p className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800">Sin intentos fallidos en las últimas 24 horas.</p>
      ) : (
        <>
          {enPausa > 0 && (
            <p className="mb-2 text-sm font-medium text-brand-700">{enPausa === 1 ? "1 correo está en pausa ahora." : `${enPausa} correos están en pausa ahora.`}</p>
          )}
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-sm">
              <thead className="text-left text-xs uppercase text-neutral-500">
                <tr>
                  <th className="py-2 pr-3 font-medium">Correo escrito</th>
                  <th className="py-2 pr-3 font-medium">Fallos</th>
                  <th className="py-2 pr-3 font-medium">Último</th>
                  <th className="py-2 font-medium">Estado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {filas.slice(0, 25).map((f) => (
                  <tr key={f.email}>
                    <td className="max-w-[16rem] truncate py-2 pr-3">
                      {f.email}
                      {!f.delEquipo && <span className="ml-2 rounded bg-neutral-100 px-1.5 py-0.5 text-[11px] text-neutral-600">no es del equipo</span>}
                    </td>
                    <td className="py-2 pr-3">
                      {f.fallos}
                      {f.redes > 1 && <span className="text-xs text-neutral-500"> · {f.redes} redes</span>}
                    </td>
                    <td className="whitespace-nowrap py-2 pr-3 text-neutral-600">{hora(f.ultimo)}</td>
                    <td className="py-2">
                      {f.pausaHasta ? (
                        <form action={quitarPausa} className="flex flex-wrap items-center gap-2">
                          <span className="inline-flex items-center gap-1 text-brand-700"><LockKeyhole className="h-3.5 w-3.5" /> En pausa hasta {hora(f.pausaHasta).split(", ").pop()}</span>
                          <input type="hidden" name="email" value={f.email} />
                          <SubmitButton pendingText="Quitando…" className="inline-flex items-center gap-1 rounded-md border border-neutral-300 px-2 py-1 text-xs font-medium hover:bg-neutral-50">
                            <Unlock className="h-3.5 w-3.5" /> Quitar pausa
                          </SubmitButton>
                        </form>
                      ) : (
                        <span className="text-neutral-400">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </section>
  );
}
