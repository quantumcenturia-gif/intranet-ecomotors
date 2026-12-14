/* eslint-disable @next/next/no-img-element -- logo estático */
import { Suspense } from "react";
import { connection } from "next/server";
import { Loader2 } from "lucide-react";
import { display, script } from "@/components/choco/fonts";
import { createClient } from "@/lib/supabase/server";
import { CHOCO, MAPA, antesDe } from "@/lib/choco";
import FormInvitado from "./FormInvitado";

export const metadata = {
  title: "Invitación ChocoEMU 2026 · Eco Motors UNI",
  description: "Sábado 19 de diciembre · 2:00 – 7:00 p. m. · FIM-UNI, Salón 340. Confirma tu asistencia.",
  robots: { index: false },
};

/** Página pública para invitados externos (no necesitan cuenta). */
export default function InvitacionPage() {
  return (
    <main className="relative min-h-screen bg-[#070708] text-white">
      <div aria-hidden className="absolute inset-0 bg-cover bg-top opacity-50" style={{ backgroundImage: "url(/chocoemu/fondo-carbono.webp)" }} />
      <div aria-hidden className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(215,20,30,0.45),transparent_60%)]" />
      <div aria-hidden className="checkered animate-flag relative h-4 w-full" />
      <div className="relative mx-auto max-w-md px-4 pb-10 pt-8">
        <div className="text-center">
          <img src="/chocoemu/logo-ecomotors.png" alt="Eco Motors UNI" className="mx-auto mb-5 w-40" />
          <p className="text-[11px] uppercase tracking-[0.4em] text-[#9A9AA0]">Eco Motors UNI te invita</p>
          <p className={`${script.className} -mb-3 mt-1 text-5xl text-[#fde9df]`}>Choco</p>
          <h1 className={`${display.className} text-7xl font-black leading-none text-[#D7141E]`}>EMU</h1>
          <p className="mt-1 tracking-[0.6em]">2026</p>
          <div className="mx-auto mt-5 w-fit rounded-2xl border border-white/10 bg-black/50 px-6 py-4 backdrop-blur-sm">
            <p className={`${display.className} text-lg font-black uppercase`}>
              {CHOCO.dia} <span className="text-[#D7141E]">{CHOCO.numero}</span> {CHOCO.mes}
            </p>
            <p className={`${display.className} mx-auto mt-2 w-fit rounded-lg bg-[#D7141E] px-3 py-1 text-sm font-black`}>{CHOCO.hora}</p>
            <p className="mt-2 text-sm font-semibold">🏁 {CHOCO.lugar} · <span className="text-[#D7141E]">{CHOCO.salon}</span></p>
            <a href={MAPA} target="_blank" rel="noopener noreferrer" className="mt-1 inline-block text-xs text-[#9A9AA0] underline underline-offset-2 hover:text-white">
              📍 Cómo llegar
            </a>
          </div>
        </div>

        <section className="mt-6 rounded-2xl border-t-4 border-[#D7141E] bg-white p-5 text-neutral-900 shadow-2xl">
          <h2 className={`${display.className} mb-4 text-center text-xl font-black uppercase`}>
            Confirma tu <span className="text-[#D7141E]">asistencia</span>
          </h2>
          <Suspense fallback={<Loader2 className="mx-auto h-6 w-6 animate-spin text-neutral-400" />}>
            <Formulario />
          </Suspense>
        </section>

        <p className={`${display.className} mt-6 text-center text-sm font-black uppercase tracking-widest`}>
          Más que un equipo… <span className="text-[#D7141E]">una familia</span>
        </p>
      </div>
    </main>
  );
}

async function Formulario() {
  await connection();
  const supabase = await createClient();
  const { data } = await supabase.from("choco_config").select("evento_inicio").eq("id", 1).maybeSingle<{ evento_inicio: string }>();
  // Sin sesión no se puede leer la configuración: se usa la fecha del evento
  return <FormInvitado abierto={antesDe(data?.evento_inicio ?? "2026-12-19T19:00:00Z")} />;
}
