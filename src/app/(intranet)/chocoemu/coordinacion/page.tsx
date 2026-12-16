import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { ArrowLeft, Settings, Ticket, Trophy, UserX, Users } from "lucide-react";
import Avatar from "@/components/Avatar";
import { CopiarBoton, CsvBoton } from "@/components/choco/Exportar";
import Invitaciones from "@/components/choco/Invitaciones";
import BorrarInvitado from "@/components/choco/BorrarInvitado";
import { display } from "@/components/choco/fonts";
import { card } from "@/components/ui";
import { requireMe } from "@/lib/me";
import { BLOQUES, estadoChoco, fmtLima, toLimaInput, type ChocoConfig, type Nominacion, type Rsvp } from "@/lib/choco";
import { borrarInvitado } from "../actions";
import ControlChoco from "@/components/choco/ControlChoco";
import { siteOrigin } from "@/app/login/actions";

export const metadata = { title: "ChocoEMU · Coordinación" };

type Persona = { id: string; full_name: string; unit_id: string; email: string | null; avatar_url: string | null };
type Resultado = { nominacion_id: number; nominee_id: string; full_name: string; avatar_url: string | null; votos: number; puesto: number };
type Invitado = { id: number; nombre: string; asistira: boolean; acompanantes: number; celular: string | null; invitado_por: string | null; restricciones: string | null; created_at: string };
type SinAcceso = { member_id: string; full_name: string; email: string; unit_id: string; tiene_cuenta: boolean; ultimo_acceso: string | null };

const MEDALLA = ["🥇", "🥈", "🥉"];

export default async function CoordinacionChoco() {
  await connection();
  const { supabase, isAdmin, units } = await requireMe();
  if (!isAdmin) redirect("/chocoemu");

  const [cfg, gente, rsvps, noms, res, part, sin, inv] = await Promise.all([
    supabase.from("choco_config").select("*").eq("id", 1).maybeSingle<ChocoConfig>(),
    supabase.from("members").select("id,full_name,unit_id,email,avatar_url").eq("estado", "Activo").eq("es_prueba", false).order("full_name").returns<Persona[]>(),
    supabase.from("choco_rsvp").select("*").returns<Rsvp[]>(),
    supabase.from("choco_nominaciones").select("*").order("id").returns<Nominacion[]>(),
    supabase.rpc("choco_resultados"),
    supabase.rpc("choco_participacion"),
    supabase.rpc("admin_sin_acceso"),
    supabase.from("choco_invitados").select("*").order("created_at").returns<Invitado[]>(),
  ]);

  if (cfg.error || !cfg.data) {
    return (
      <p className={`${card} p-5 text-sm text-neutral-600`}>
        Falta activar ChocoEMU en la base de datos (archivo <code>supabase/13_chocoemu.sql</code>).
      </p>
    );
  }
  const config = cfg.data;
  const estado = estadoChoco(config);
  const area = (id: string) => units.find((u) => u.id === id)?.name ?? "";
  const personas = gente.data ?? [];
  const resp = new Map((rsvps.data ?? []).map((r) => [r.member_id, r]));
  const van = personas.filter((p) => resp.get(p.id)?.asistira === true);
  const noVan = personas.filter((p) => resp.get(p.id)?.asistira === false);
  const sinResp = personas.filter((p) => !resp.has(p.id));
  const acomp = van.reduce((s, p) => s + (resp.get(p.id)?.acompanantes ?? 0), 0);
  const porciones = van.length + acomp;
  const conRestr = van.filter((p) => resp.get(p.id)?.restricciones);
  // Invitados externos (formulario público /invitacion)
  const invitados = inv.error ? [] : (inv.data ?? []);
  const invVan = invitados.filter((i) => i.asistira);
  const invNo = invitados.filter((i) => !i.asistira);
  const invAcomp = invVan.reduce((s, i) => s + i.acompanantes, 0);
  const invPorciones = invVan.length + invAcomp;
  const porcionesTotal = porciones + invPorciones;
  const enlaceInvitados = `${await siteOrigin()}/invitacion`;
  const p0 = ((part.data ?? []) as { votantes: number; votos: number }[])[0] ?? { votantes: 0, votos: 0 };
  const totalNoms = noms.data?.length ?? 25;

  const textoLista = [
    `🍫 ChocoEMU 2026 — asistencia`,
    ``,
    `✅ Van: ${van.length} (+${acomp} acompañantes) → ${porciones} porciones`,
    ...van.map((p, i) => {
      const r = resp.get(p.id)!;
      return `${i + 1}. ${p.full_name}${r.acompanantes ? ` (+${r.acompanantes})` : ""}${r.restricciones ? ` — ${r.restricciones}` : ""}`;
    }),
    ``,
    `❌ No van: ${noVan.length}`,
    ...noVan.map((p, i) => `${i + 1}. ${p.full_name}`),
    ``,
    `⏳ Sin responder: ${sinResp.length}`,
    ...sinResp.map((p, i) => `${i + 1}. ${p.full_name}`),
    ...(invitados.length
      ? [
          ``,
          `🎟️ Invitados externos que van: ${invVan.length} (+${invAcomp}) → ${invPorciones} porciones`,
          ...invVan.map((x, i) => `${i + 1}. ${x.nombre}${x.acompanantes ? ` (+${x.acompanantes})` : ""}${x.invitado_por ? ` — invitado/a por ${x.invitado_por}` : ""}${x.restricciones ? ` — ${x.restricciones}` : ""}`),
        ]
      : []),
    ``,
    `🍫 TOTAL PORCIONES: ${porcionesTotal}`,
  ].join("\n");
  const csvAsistencia: (string | number | null)[][] = [
    ["Nombre", "Área", "Respuesta", "Acompañantes", "Porciones", "Restricciones", "Respondió", "Celular", "Invitado/a por"],
    ...personas.map((p) => {
      const r = resp.get(p.id);
      return [
        p.full_name, area(p.unit_id),
        r ? (r.asistira ? "Sí va" : "No va") : "Sin responder",
        r?.asistira ? r.acompanantes : "",
        r?.asistira ? 1 + r.acompanantes : "",
        r?.restricciones ?? "",
        r ? fmtLima(r.updated_at) : "",
      ];
    }),
    ...invitados.map((x) => [
      x.nombre, "Invitado/a externo/a", x.asistira ? "Sí va" : "No va",
      x.asistira ? x.acompanantes : "", x.asistira ? 1 + x.acompanantes : "",
      x.restricciones ?? "", fmtLima(x.created_at), x.celular ?? "", x.invitado_por ?? "",
    ]),
  ];

  const podios = new Map<number, Resultado[]>();
  for (const r of (res.data ?? []) as Resultado[]) podios.set(r.nominacion_id, [...(podios.get(r.nominacion_id) ?? []), r]);
  const textoResultados = (noms.data ?? [])
    .map((n) => {
      const p = podios.get(n.id) ?? [];
      const linea = [1, 2, 3]
        .map((k) => p.filter((r) => r.puesto === k).map((r) => `${MEDALLA[k - 1]} ${r.full_name} (${r.votos})`).join(" · "))
        .filter(Boolean)
        .join("  ");
      return `${n.id}. ${n.titulo}: ${linea || "sin votos"}`;
    })
    .join("\n");

  const sinAcceso = (sin.data ?? []) as SinAcceso[];
  const todosCorreo = personas.filter((p) => p.email).map((p) => ({ member_id: p.id, nombre: p.full_name, correo: p.email! }));

  return (
    <>
      <Link href="/chocoemu" className="mb-3 inline-flex items-center gap-1 text-sm text-neutral-500 hover:text-neutral-800">
        <ArrowLeft className="h-4 w-4" /> Volver a ChocoEMU
      </Link>
      <h1 className={`${display.className} mb-1 text-2xl font-black uppercase`}>
        ChocoEMU <span className="text-[#D7141E]">· Coordinación</span>
      </h1>
      <p className="mb-6 text-sm text-neutral-500">Solo coordinación ve esta página. Los votos de cada persona no se muestran a nadie.</p>

      {/* ---------- Abrir y cerrar ---------- */}
      <section className="mb-8">
        <h2 className="mb-1 flex items-center gap-2 text-lg font-bold"><Settings className="h-5 w-5 text-neutral-500" /> Abrir y cerrar</h2>
        <p className="mb-3 text-sm text-neutral-600">Cada parte se abre y se cierra por separado, al instante. Puedes volver a abrirla un rato si alguien se olvidó.</p>
        <ControlChoco
          rsvp={{
            encendido: config.rsvp_abierta !== false,
            abierto: estado.rsvp,
            texto: estado.rsvp
              ? `Abierta. Se cierra sola el ${fmtLima(config.evento_inicio)}`
              : config.rsvp_abierta === false ? "Cerrada por coordinación. Nadie puede confirmar ni cambiar su respuesta." : "Cerrada: el evento ya empezó.",
          }}
          invitados={{
            encendido: config.invitados_abierto !== false,
            abierto: estado.invitados,
            texto: estado.invitados
              ? "Abierto: los invitados pueden responder."
              : config.invitados_abierto === false ? "Cerrado por coordinación. El formulario dice que la confirmación terminó." : "Cerrado: el evento ya empezó.",
          }}
          votacion={{
            encendido: config.votacion_abierta !== false,
            abierto: estado.votacion === "abierta",
            texto:
              estado.votacion === "abierta" ? `Abierta hasta el ${fmtLima(config.votacion_cierre)}`
              : estado.votacion === "pronto" ? `Se abre sola el ${fmtLima(config.votacion_inicio!)}`
              : estado.votacion === "pausada" ? "Cerrada por coordinación. Nadie puede votar ni cambiar sus votos."
              : `Cerrada: pasó la fecha de cierre (${fmtLima(config.votacion_cierre)}).`,
            inicio: config.votacion_inicio ? toLimaInput(config.votacion_inicio) : "",
            cierre: toLimaInput(config.votacion_cierre),
          }}
          evento={toLimaInput(config.evento_inicio)}
          autovoto={config.autovoto}
        />
      </section>

      {/* ---------- Asistencia ---------- */}
      <section className="mb-8">
        <div className="mb-3 grid grid-cols-2 gap-3 md:grid-cols-4">
          <Tile n={van.length} label="Van" tono="text-emerald-600" />
          <Tile n={noVan.length} label="No van" tono="text-neutral-700" />
          <Tile n={sinResp.length} label="Sin responder" tono="text-amber-600" />
          <Tile
            n={porcionesTotal}
            label={invitados.length ? `Porciones: ${porciones} del equipo + ${invPorciones} de invitados` : `Porciones (incluye ${acomp} acompañantes)`}
            tono="text-[#D7141E]"
          />
        </div>
        <div className="mb-3 flex flex-wrap gap-2">
          <CopiarBoton texto={textoLista} label="Copiar lista (WhatsApp)" />
          <CsvBoton filas={csvAsistencia} nombre="chocoemu-asistencia.csv" label="Descargar asistencia (CSV)" />
        </div>
        <div className="grid gap-3 md:grid-cols-3">
          <Lista titulo={`✅ Van (${van.length})`} vacio="Nadie todavía.">
            {van.map((p) => {
              const r = resp.get(p.id)!;
              return (
                <Fila key={p.id} p={p} extra={area(p.unit_id)}>
                  {r.acompanantes > 0 && <span className="rounded-full bg-emerald-100 px-1.5 text-xs text-emerald-700">+{r.acompanantes}</span>}
                </Fila>
              );
            })}
          </Lista>
          <Lista titulo={`❌ No van (${noVan.length})`} vacio="Nadie.">
            {noVan.map((p) => <Fila key={p.id} p={p} extra={area(p.unit_id)} />)}
          </Lista>
          <Lista titulo={`⏳ Sin responder (${sinResp.length})`} vacio="¡Todos respondieron!">
            {sinResp.map((p) => <Fila key={p.id} p={p} extra={area(p.unit_id)} />)}
          </Lista>
        </div>
        {conRestr.length + invVan.filter((x) => x.restricciones).length > 0 && (
          <div className={`${card} mt-3 p-4`}>
            <h3 className="mb-2 text-sm font-semibold">🥗 Restricciones alimentarias ({conRestr.length + invVan.filter((x) => x.restricciones).length})</h3>
            <ul className="space-y-1 text-sm">
              {conRestr.map((p) => (
                <li key={p.id}><b>{p.full_name}:</b> {resp.get(p.id)!.restricciones}</li>
              ))}
              {invVan.filter((x) => x.restricciones).map((x) => (
                <li key={`i${x.id}`}><b>{x.nombre}</b> <span className="text-xs text-neutral-500">(invitado/a)</span>: {x.restricciones}</li>
              ))}
            </ul>
          </div>
        )}
      </section>

      {/* ---------- Invitados externos ---------- */}
      <section className="mb-8">
        <h2 className="mb-2 flex items-center gap-2 text-lg font-bold">
          <Ticket className="h-5 w-5 text-[#D7141E]" /> Invitados externos ({invitados.length})
        </h2>
        <p className="mb-3 text-sm text-neutral-600">
          Personas que no son miembros y confirmaron con el formulario público. Van <b>{invVan.length}</b>
          {invAcomp > 0 && <> (+{invAcomp} acompañantes)</>} · No van <b>{invNo.length}</b>.
        </p>
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <code className="rounded-lg bg-neutral-100 px-3 py-2 text-xs">{enlaceInvitados}</code>
          <CopiarBoton texto={enlaceInvitados} label="Copiar enlace del formulario" />
        </div>
        {inv.error ? (
          <p className="text-sm text-neutral-500">Falta activar los invitados en la base de datos (archivo <code>supabase/15_chocoemu_invitados.sql</code>).</p>
        ) : invitados.length === 0 ? (
          <p className={`${card} p-4 text-sm text-neutral-500`}>Aún no responde ningún invitado.</p>
        ) : (
          <div className={`${card} max-h-96 overflow-auto`}>
            <table className="w-full text-sm">
              <thead className="sticky top-0 bg-neutral-50 text-left text-xs uppercase tracking-wide text-neutral-500">
                <tr>
                  <th className="px-3 py-2">Nombre</th>
                  <th className="px-3 py-2">¿Viene?</th>
                  <th className="hidden px-3 py-2 md:table-cell">Celular</th>
                  <th className="hidden px-3 py-2 md:table-cell">Invitado/a por</th>
                  <th className="px-3 py-2" />
                </tr>
              </thead>
              <tbody>
                {invitados.map((x) => (
                  <tr key={x.id} className="border-t border-neutral-100 align-middle">
                    <td className="px-3 py-1.5">
                      <span className="font-medium">{x.nombre}</span>
                      {x.restricciones && <span className="block text-xs text-neutral-500">🥗 {x.restricciones}</span>}
                    </td>
                    <td className="px-3 py-1.5 whitespace-nowrap">{x.asistira ? `✅ Sí${x.acompanantes ? ` (+${x.acompanantes})` : ""}` : "❌ No"}</td>
                    <td className="hidden px-3 py-1.5 text-neutral-600 md:table-cell">{x.celular ?? ""}</td>
                    <td className="hidden px-3 py-1.5 text-neutral-600 md:table-cell">{x.invitado_por ?? ""}</td>
                    <td className="px-3 py-1.5 text-right">
                      <form action={borrarInvitado}>
                        <input type="hidden" name="id" value={x.id} />
                        <BorrarInvitado nombre={x.nombre} />
                      </form>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* ---------- Votación ---------- */}
      <section className="mb-8">
        <h2 className="mb-2 flex items-center gap-2 text-lg font-bold"><Trophy className="h-5 w-5 text-[#D7141E]" /> Votación</h2>
        <p className="mb-3 text-sm text-neutral-600">
          <b>{p0.votantes}</b> de {personas.length} personas ya votaron · {p0.votos} {p0.votos === 1 ? "voto" : "votos"} en total
          {p0.votantes > 0 && <> · en promedio {Math.round(p0.votos / p0.votantes)} de {totalNoms} nominaciones por persona</>}.
          {estado.votacion === "abierta" ? <>Cierra el <b>{fmtLima(config.votacion_cierre)}</b></> : <b>Votación cerrada</b>}
        </p>
        <details className={`${card} group`}>
          <summary className="flex items-center justify-between px-4 py-3 text-sm font-semibold">
            🏆 Ver resultados de las {totalNoms} nominaciones (podio de cada una)
          </summary>
          <div className="border-t border-neutral-100 p-4">
            <div className="mb-3"><CopiarBoton texto={textoResultados} label="Copiar resultados" /></div>
            {BLOQUES.map((b) => {
              const lista = (noms.data ?? []).filter((n) => n.bloque === b.nombre);
              if (!lista.length) return null;
              return (
                <div key={b.nombre} className="mb-5">
                  <h3 className="mb-2 text-xs font-bold uppercase tracking-widest text-neutral-500">{b.emoji} {b.nombre} ({lista.length})</h3>
                  <div className="grid gap-2 md:grid-cols-2">
                    {lista.map((n) => {
                      const p = podios.get(n.id) ?? [];
                      return (
                        <div key={n.id} className="rounded-lg border border-neutral-200 p-3">
                          <p className={`${display.className} mb-1.5 text-sm font-black uppercase`}>{n.id}. {n.titulo}</p>
                          {p.length === 0 && <p className="text-xs text-neutral-400">Sin votos aún.</p>}
                          <ol className="space-y-1">
                            {p.map((r) => (
                              <li key={r.nominee_id} className="flex items-center gap-2 text-sm">
                                <span className="w-5 text-center">{MEDALLA[r.puesto - 1]}</span>
                                <Avatar name={r.full_name} src={r.avatar_url} size={22} />
                                <span className="min-w-0 flex-1 truncate">{r.full_name}</span>
                                <span className="text-xs font-semibold text-neutral-500">{r.votos} {r.votos === 1 ? "voto" : "votos"}</span>
                              </li>
                            ))}
                          </ol>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </details>
      </section>

      {/* ---------- Quienes nunca entraron ---------- */}
      <section className="mb-8">
        <h2 className="mb-2 flex items-center gap-2 text-lg font-bold"><UserX className="h-5 w-5 text-[#D7141E]" /> Quienes nunca entraron ({sinAcceso.length})</h2>
        <p className="mb-3 text-sm text-neutral-600">
          No tienen cuenta, nunca iniciaron sesión o no cambiaron la contraseña provisional. En vez de enviarles una contraseña,
          el correo les lleva <b>un enlace personal para crear la suya</b>.
        </p>
        <Invitaciones
          todos={todosCorreo}
          sinAcceso={sinAcceso.map((s) => ({
            member_id: s.member_id,
            full_name: s.full_name,
            email: s.email,
            area: area(s.unit_id),
            situacion: !s.tiene_cuenta ? "Sin cuenta" : !s.ultimo_acceso ? "Nunca inició sesión" : "No cambió la contraseña provisional",
          }))}
        />
        <p className="mt-2 text-xs text-neutral-500">
          La «lista para el correo» trae a todos los miembros activos con correo ({todosCorreo.length}); la columna «enlace» solo
          está llena para quienes nunca entraron. Esa lista es privada: no la subas a grupos ni carpetas compartidas.
        </p>
      </section>


      <p className="flex items-center gap-2 text-xs text-neutral-400"><Users className="h-4 w-4" /> Participan los {personas.length} miembros con estado «Activo».</p>
    </>
  );
}

function Tile({ n, label, tono }: { n: number; label: string; tono: string }) {
  return (
    <div className={`${card} p-4`}>
      <p className={`${display.className} text-3xl font-black ${tono}`}>{n}</p>
      <p className="text-xs text-neutral-500">{label}</p>
    </div>
  );
}

function Lista({ titulo, vacio, children }: { titulo: string; vacio: string; children: React.ReactNode[] }) {
  return (
    <div className={`${card} p-3`}>
      <h3 className="mb-2 text-sm font-semibold">{titulo}</h3>
      {children.length === 0 ? <p className="text-xs text-neutral-400">{vacio}</p> : <ul className="max-h-80 space-y-1 overflow-y-auto">{children}</ul>}
    </div>
  );
}

function Fila({ p, extra, children }: { p: Persona; extra: string; children?: React.ReactNode }) {
  return (
    <li className="flex items-center gap-2 text-sm">
      <Avatar name={p.full_name} src={p.avatar_url} size={24} />
      <span className="min-w-0 flex-1 truncate">{p.full_name}</span>
      {children}
      <span className="hidden shrink-0 text-[11px] text-neutral-400 sm:inline">{extra}</span>
    </li>
  );
}
