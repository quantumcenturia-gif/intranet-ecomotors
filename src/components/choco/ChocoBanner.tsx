import Link from "next/link";
import { CHOCO } from "@/lib/choco";
import { display, script } from "./fonts";

/** Aviso en el inicio hasta el día del evento. */
export default function ChocoBanner({
  asistira, votos, total, rsvpAbierto = true, votacionAbierta = true,
}: { asistira: boolean | null; votos: number; total: number; rsvpAbierto?: boolean; votacionAbierta?: boolean }) {
  const pendiente =
    asistira === null && rsvpAbierto ? "Confirma tu asistencia" : votacionAbierta && votos < total ? "Sigue votando" : null;
  return (
    <Link
      href="/chocoemu"
      className="group relative mb-4 block overflow-hidden rounded-xl bg-[#070708] p-4 pl-5 text-white shadow-md transition hover:shadow-lg active:scale-[0.99]"
    >
      <div aria-hidden className="checkered animate-flag absolute inset-y-0 left-0 w-1.5" />
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <p className="leading-none">
          <span className={`${script.className} text-2xl text-[#fde9df]`}>Choco</span>
          <span className={`${display.className} text-2xl font-black text-[#D7141E]`}>EMU</span>
          <span className="ml-1 text-xs tracking-[0.3em] text-white/70">2026</span>
        </p>
        <p className="min-w-0 flex-1 text-sm text-white/80">
          {CHOCO.dia} {CHOCO.numero} {CHOCO.mes} · {CHOCO.hora} · {CHOCO.salon}
          <span className="block text-xs text-[#9A9AA0]">
            {asistira === true ? "✅ Vas" : asistira === false ? "No podrás ir" : "Aún no confirmas"} · Votaste {votos} de {total}
          </span>
        </p>
        <span className="rounded-full bg-[#D7141E] px-3 py-1.5 text-xs font-bold uppercase tracking-wide transition group-hover:bg-[#FF5A1E]">
          {pendiente ?? "Ver"} →
        </span>
      </div>
    </Link>
  );
}
