import Link from "next/link";
import { connection } from "next/server";
import { BarChart3 } from "lucide-react";
import ChocoHero from "@/components/choco/Hero";
import ChocoVideo from "@/components/choco/Video";
import Asistencia from "@/components/choco/Asistencia";
import Votacion from "@/components/choco/Votacion";
import { requireMe } from "@/lib/me";
import { antesDe, estadoChoco, fmtLima, type Candidato, type ChocoConfig, type Nominacion, type Rsvp } from "@/lib/choco";

export const metadata = { title: "ChocoEMU 2026 · Eco Motors" };

export default async function ChocoPage({ searchParams }: PageProps<"/chocoemu">) {
  await connection();
  const sp = await searchParams;
  const preseleccion = sp.asistencia === "si" ? true : sp.asistencia === "no" ? false : null;
  const { supabase, member, isAdmin, preview, units } = await requireMe();

  const [cfg, noms, rsvp, votos, cands] = await Promise.all([
    supabase.from("choco_config").select("*").eq("id", 1).maybeSingle<ChocoConfig>(),
    supabase.from("choco_nominaciones").select("*").order("id").returns<Nominacion[]>(),
    member
      ? supabase.from("choco_rsvp").select("*").eq("member_id", member.id).maybeSingle<Rsvp>()
      : Promise.resolve({ data: null }),
    member
      ? supabase.from("choco_votos").select("nominacion_id,nominee_id").eq("voter_id", member.id)
      : Promise.resolve({ data: [] }),
    supabase.from("members").select("id,full_name,avatar_url,unit_id").eq("estado", "Activo").eq("es_prueba", false).order("full_name").returns<Candidato[]>(),
  ]);

  if (cfg.error || !cfg.data) {
    return (
      <>
        <ChocoHero eventoInicio="2026-12-19T19:00:00Z" />
        <p className="rounded-xl border border-neutral-200 bg-white p-5 text-sm text-neutral-600">
          La confirmación y la votación se abren muy pronto. Vuelve en un rato. 🍫
        </p>
      </>
    );
  }

  const config = cfg.data;
  const estado = estadoChoco(config);
  const rsvpAbierto = estado.rsvp;
  const votacionAbierta = estado.votacion === "abierta";
  const rsvpCerrado =
    config.rsvp_abierta === false && antesDe(config.evento_inicio)
      ? "La confirmación está cerrada por ahora. Si te olvidaste de confirmar, escríbele a coordinación."
      : "La confirmación ya se cerró.";
  const votacionCerrada =
    estado.votacion === "pronto"
      ? `La votación abre el ${fmtLima(config.votacion_inicio!)}`
      : estado.votacion === "pausada"
        ? "La votación está cerrada en este momento. Coordinación avisará cuando se abra."
        : "La votación está cerrada. Los resultados se anuncian en la ChocoEMU.";
  const participa = !!member && member.estado === "Activo" && !member.es_prueba;
  const soloLectura = preview
    ? "Estás en la vista previa: aquí solo puedes mirar."
    : !member
      ? "Tu cuenta no está vinculada a una ficha de integrante, así que no puedes confirmar ni votar."
      : !participa
        ? "Solo participan los miembros activos."
        : null;
  const misVotos: Record<number, string | null> = {};
  for (const v of (votos.data ?? []) as { nominacion_id: number; nominee_id: string }[]) misVotos[v.nominacion_id] = v.nominee_id;
  const candidatos = (cands.data ?? []).filter((c) => config.autovoto || c.id !== member?.id);
  const unidades = Object.fromEntries(units.map((u) => [u.id, u.name]));

  return (
    <>
      <ChocoHero eventoInicio={config.evento_inicio} />

      <ChocoVideo />

      {sp.bienvenida === "1" && (
        <p role="status" className="mb-6 animate-rise rounded-xl border-l-4 border-emerald-500 bg-emerald-50 p-4 text-sm text-emerald-900">
          🎉 <b>¡Bienvenido/a a la intranet!</b> Tu contraseña quedó lista. Ahora confirma si vienes y deja tus votos.
        </p>
      )}

      {isAdmin && (
        <Link
          href="/chocoemu/coordinacion"
          className="mb-6 flex items-center gap-3 rounded-xl border-l-4 border-[#D7141E] bg-white p-4 shadow-sm transition hover:bg-neutral-50"
        >
          <BarChart3 className="h-5 w-5 text-[#D7141E]" />
          <span className="flex-1 text-sm">
            <b>Panel de coordinación:</b> quién viene, porciones, quién falta votar, resultados y enlaces para quienes nunca entraron.
          </span>
          <span className="text-sm font-medium text-[#D7141E]">Abrir →</span>
        </Link>
      )}

      <Asistencia
        key={String(preseleccion)}
        rsvp={rsvp.data ?? null}
        preseleccion={preseleccion}
        abierto={rsvpAbierto}
        cierreTexto={`el ${fmtLima(config.evento_inicio)}`}
        cerradoTexto={rsvpCerrado}
        soloLectura={soloLectura}
      />

      <Votacion
        nominaciones={noms.data ?? []}
        candidatos={candidatos}
        unidades={unidades}
        misVotos={misVotos}
        abierta={votacionAbierta}
        cierreTexto={`el ${fmtLima(config.votacion_cierre)}`}
        cerradaTexto={votacionCerrada}
        soloLectura={soloLectura}
      />
    </>
  );
}
