import { CHOCO } from "@/lib/choco";
import { display } from "./fonts";

/** Video del evento (YouTube, sin cookies de seguimiento hasta que se reproduce). */
export default function ChocoVideo() {
  if (!CHOCO.video) return null;
  return (
    <section className="mb-6 overflow-hidden rounded-2xl bg-[#070708] pb-4 shadow-xl">
      <h2 className={`${display.className} flex items-center gap-2 px-5 py-3 text-base font-black uppercase tracking-wide text-white`}>
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#D7141E] text-xs">▶</span>
        Mira el video de la <span className="text-[#D7141E]">ChocoEMU</span>
      </h2>
      {/* Video vertical (como un reel): marco alto y centrado para que se vea grande en el celular */}
      <div className="relative mx-auto aspect-[9/16] w-full max-w-[360px] bg-black">
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${CHOCO.video}?rel=0`}
          title="Video ChocoEMU 2026"
          loading="lazy"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
          className="absolute inset-0 h-full w-full border-0"
        />
      </div>
    </section>
  );
}
