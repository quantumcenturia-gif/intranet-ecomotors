/** Resumen de intentos de inicio de sesión (tabla login_intentos, SQL 17) para Administración. */

export type Intento = { id: number; email: string; ip: string | null; ok: boolean; creado: string };
export type ResumenIntento = {
  email: string;
  fallos: number; // fallos en las últimas 24 h
  redes: number; // desde cuántas IP distintas
  ultimo: string; // último fallo
  pausaHasta: string | null; // si está en pausa ahora mismo
  delEquipo: boolean; // el correo es de algún integrante
};

const VENTANA = 15 * 60_000;
const MAX_FALLOS = 5;

/** `desde` = hace cuántas horas mirar (para la consulta). */
export const haceHoras = (h: number) => new Date(Date.now() - h * 3_600_000).toISOString();

/** Agrupa por correo, igual que la base de datos decide la pausa (5 fallos en 15 min desde el último acceso bueno). */
export function resumirIntentos(rows: Intento[], correosEquipo: Set<string>): ResumenIntento[] {
  const ahora = Date.now();
  const porCorreo = new Map<string, Intento[]>();
  for (const r of [...rows].sort((a, b) => a.id - b.id)) {
    const lista = porCorreo.get(r.email) ?? [];
    lista.push(r);
    porCorreo.set(r.email, lista);
  }
  const out: ResumenIntento[] = [];
  for (const [email, lista] of porCorreo) {
    const fallos = lista.filter((r) => !r.ok);
    if (!fallos.length) continue;
    const ultimoBueno = Math.max(0, ...lista.filter((r) => r.ok).map((r) => r.id));
    const recientes = fallos.filter((r) => r.id > ultimoBueno && ahora - Date.parse(r.creado) < VENTANA);
    const ultimo = fallos[fallos.length - 1].creado;
    const fin = Date.parse(ultimo) + VENTANA;
    out.push({
      email,
      fallos: fallos.length,
      redes: new Set(fallos.map((r) => r.ip ?? "")).size,
      ultimo,
      pausaHasta: recientes.length >= MAX_FALLOS && fin > ahora ? new Date(fin).toISOString() : null,
      delEquipo: correosEquipo.has(email),
    });
  }
  return out.sort((a, b) => Number(!!b.pausaHasta) - Number(!!a.pausaHasta) || b.fallos - a.fallos);
}
