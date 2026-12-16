/** ChocoEMU 2026: datos del evento y utilidades compartidas. */

export const CHOCO = {
  nombre: "ChocoEMU 2026",
  dia: "Sábado",
  numero: "19",
  mes: "de diciembre",
  hora: "2:00 – 7:00 p. m.",
  lugar: "FIM-UNI · 3.er piso",
  salon: "Salón 340",
  lema: "Más que un equipo… una familia",
  /** Video del evento en YouTube (no listado) */
  video: "muUj06-yQo0",
};

/** Cómo llegar (Google Maps) */
export const MAPA = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent("Facultad de Ingeniería Mecánica UNI, Lima");

/** Hasta cuándo se muestra en el menú y en el inicio (20 dic 2026, 00:00 en Lima). */
export const CHOCO_VISIBLE_HASTA = Date.parse("2026-12-20T05:00:00Z");
export const chocoVisible = () => Date.now() < CHOCO_VISIBLE_HASTA;
/** ¿Aún no llega esa fecha? (para saber si algo sigue abierto) */
export const antesDe = (iso: string) => Date.now() < Date.parse(iso);

export type ChocoConfig = {
  evento_inicio: string;
  votacion_cierre: string;
  autovoto: boolean;
  /** Interruptores (SQL 19). Si aún no existen, se toman como abiertos. */
  rsvp_abierta?: boolean;
  invitados_abierto?: boolean;
  votacion_abierta?: boolean;
  votacion_inicio?: string | null;
};
export const CONFIG_COLS = "*";

/** Estado de cada parte, juntando el interruptor y las fechas. */
export function estadoChoco(c: ChocoConfig, ahora = Date.now()) {
  const antesEvento = ahora < Date.parse(c.evento_inicio);
  const rsvp = c.rsvp_abierta !== false && antesEvento;
  const invitados = c.invitados_abierto !== false && antesEvento;
  let votacion: "abierta" | "pronto" | "cerrada" | "pausada";
  if (c.votacion_abierta === false) votacion = "pausada";
  else if (c.votacion_inicio && ahora < Date.parse(c.votacion_inicio)) votacion = "pronto";
  else if (ahora >= Date.parse(c.votacion_cierre)) votacion = "cerrada";
  else votacion = "abierta";
  return { rsvp, invitados, votacion };
}
export type Nominacion = { id: number; bloque: string; titulo: string; frase: string };
export type Rsvp = { member_id: string; asistira: boolean; acompanantes: number; restricciones: string | null; updated_at: string };
export type Candidato = { id: string; full_name: string; avatar_url: string | null; unit_id: string };

export const BLOQUES = [
  { nombre: "Liderazgo y taller", emoji: "🔧" },
  { nombre: "Corazones del equipo", emoji: "💘" },
  { nombre: "En pista", emoji: "🏁" },
  { nombre: "Ingeniería", emoji: "⚙️" },
] as const;

const LIMA = "America/Lima";

/** «jueves 18 de diciembre, 11:59 p. m.» en hora de Lima. */
export function fmtLima(iso: string) {
  return new Intl.DateTimeFormat("es-PE", {
    timeZone: LIMA, weekday: "long", day: "numeric", month: "long", hour: "numeric", minute: "2-digit",
  }).format(new Date(iso));
}

/** Valor para <input type="datetime-local"> en hora de Lima: «2026-12-18T23:59». */
export function toLimaInput(iso: string) {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat("en-CA", {
      timeZone: LIMA, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
    }).formatToParts(new Date(iso)).map((x) => [x.type, x.value]),
  );
  return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}`;
}

/** Convierte lo escrito en datetime-local (hora de Lima, sin horario de verano) a ISO. */
export function fromLimaInput(v: string) {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(v)) return null;
  const d = new Date(`${v}:00-05:00`);
  return Number.isNaN(d.getTime()) ? null : d.toISOString();
}

/** Días que faltan (en Lima) para una fecha. */
export function diasHasta(iso: string) {
  const day = (t: number) => Math.floor((t - 5 * 3600_000) / 86400_000);
  return day(Date.parse(iso)) - day(Date.now());
}

/** Solo rutas internas para volver después de iniciar sesión. */
export function safeNext(v: unknown) {
  if (typeof v !== "string" || !v.startsWith("/") || v.startsWith("//") || /[\\\x00-\x20]/.test(v)) return null;
  try {
    const u = new URL(v, "http://intranet.local");
    if (u.host !== "intranet.local") return null;
    return (u.pathname + u.search + u.hash).slice(0, 300);
  } catch {
    return null;
  }
}
