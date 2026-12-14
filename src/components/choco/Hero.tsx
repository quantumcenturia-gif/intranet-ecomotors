import { CHOCO, diasHasta } from "@/lib/choco";
import { display, script } from "./fonts";

/** Portada del evento: fibra de carbono, bandera a cuadros y la fecha grande. */
export default function ChocoHero({ eventoInicio }: { eventoInicio: string }) {
  const faltan = diasHasta(eventoInicio);
  return (
    <section className="relative mb-6 overflow-hidden rounded-2xl bg-[#070708] text-white shadow-xl">
      <div
        aria-hidden
        className="absolute inset-0 bg-cover bg-center opacity-60"
        style={{ backgroundImage: "url(/chocoemu/fondo-carbono.webp)" }}
      />
      <div aria-hidden className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(215,20,30,0.45),transparent_65%)]" />
      <div aria-hidden className="checkered animate-flag relative h-4 w-full" />
      <div className="relative grid gap-6 px-5 py-8 text-center md:grid-cols-[1.3fr_1fr] md:items-center md:px-10 md:text-left">
        <div>
          <p className="text-[11px] uppercase tracking-[0.4em] text-[#9A9AA0]">Eco Motors UNI te invita</p>
          <p className={`${script.className} -mb-3 mt-2 text-5xl text-[#fde9df] md:text-6xl`}>Choco</p>
          <h1 className={`${display.className} text-7xl font-black leading-none tracking-tight text-[#D7141E] md:text-8xl`}>EMU</h1>
          <p className="mt-1 text-lg tracking-[0.6em] text-white/90">2026</p>
          <p className="mt-4 text-sm text-white/80">
            Cerramos un año a toda velocidad. Y lo celebramos <b className="text-[#FF5A1E]">juntos</b>.
          </p>
        </div>
        <div className="mx-auto w-full max-w-xs rounded-2xl border border-white/10 bg-black/50 p-5 text-center backdrop-blur-sm">
          <p className="text-xs uppercase tracking-[0.5em] text-white/80">{CHOCO.dia}</p>
          <p className={`${display.className} text-7xl font-black leading-none text-[#D7141E]`}>{CHOCO.numero}</p>
          <p className={`${display.className} text-lg font-black uppercase tracking-[0.2em]`}>{CHOCO.mes}</p>
          <p className={`${display.className} mx-auto mt-3 w-fit rounded-lg bg-[#D7141E] px-4 py-1.5 text-base font-black`}>{CHOCO.hora}</p>
          <p className="mt-3 text-sm font-semibold">🏁 {CHOCO.lugar}</p>
          <p className={`${display.className} text-sm font-black uppercase tracking-[0.25em] text-[#D7141E]`}>{CHOCO.salon}</p>
          {faltan > 0 && (
            <p className="mt-3 text-xs text-[#9A9AA0]">{faltan === 1 ? "¡Es mañana!" : `Faltan ${faltan} días`}</p>
          )}
          {faltan === 0 && <p className="mt-3 text-xs font-semibold text-[#FF5A1E]">¡Es hoy!</p>}
        </div>
      </div>
      <p className={`${display.className} relative pb-5 text-center text-sm font-black uppercase tracking-widest text-white/90`}>
        Más que un equipo… <span className="text-[#D7141E]">una familia</span>
      </p>
      <div aria-hidden className="relative flex h-2">
        {Array.from({ length: 20 }, (_, i) => (
          <span key={i} className={`flex-1 ${i % 2 ? "bg-transparent" : "bg-[#D7141E]"}`} />
        ))}
      </div>
    </section>
  );
}
