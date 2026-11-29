"use client";
/* eslint-disable @next/next/no-img-element -- capturas estáticas de la guía */
import { useState } from "react";
import type { GuiaShot } from "@/data/guia";

/** Captura con marcas numeradas. Tocar un número (en la imagen o en la lista) resalta esa parte. */
export default function GuideShot({ shot, alt }: { shot: GuiaShot; alt: string }) {
  const [active, setActive] = useState<number | null>(null);
  const toggle = (i: number) => setActive((a) => (a === i ? null : i));
  const tall = shot.h / shot.w > 1.6;

  return (
    <div className="flex flex-col gap-4 md:flex-row md:items-start md:gap-6">
      <div className={`relative mx-auto w-full shrink-0 ${tall ? "max-w-[300px]" : "max-w-[380px]"} md:mx-0`}>
        <img
          src={shot.img}
          alt={alt}
          width={shot.w}
          height={shot.h}
          loading="lazy"
          decoding="async"
          className="block h-auto w-full rounded-xl border border-neutral-200 bg-white shadow-sm"
        />
        {shot.marks.map((m, i) => {
          const on = active === i;
          const dim = active !== null && !on;
          return (
            <button
              key={i}
              type="button"
              onClick={() => toggle(i)}
              aria-label={m.label}
              className={`absolute rounded-lg border-2 transition duration-200 ${
                m.n ? "border-brand-600" : "border-dashed border-amber-500"
              } ${on ? "bg-brand-600/10 ring-4 ring-brand-600/25" : ""} ${dim ? "opacity-25" : ""}`}
              style={{ left: `${m.x}%`, top: `${m.y}%`, width: `${m.w}%`, height: `${m.h}%` }}
            >
              <Badge n={m.n} pulse={!dim} className="absolute -left-2.5 -top-2.5" />
            </button>
          );
        })}
      </div>

      <ol className="stagger flex-1 space-y-2">
        {shot.marks.map((m, i) => (
          <li key={i}>
            <button
              type="button"
              onClick={() => toggle(i)}
              className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-[15px] font-medium transition active:scale-[0.98] ${
                active === i ? "bg-black text-white shadow-md" : "bg-neutral-50 hover:bg-neutral-100"
              }`}
            >
              <Badge n={m.n} />
              {m.label}
            </button>
          </li>
        ))}
      </ol>
    </div>
  );
}

function Badge({ n, pulse, className = "" }: { n: number; pulse?: boolean; className?: string }) {
  const color = n ? "bg-brand-600" : "bg-amber-500";
  return (
    <span className={`grid h-6 w-6 shrink-0 place-items-center ${className || "relative"}`}>
      {pulse && <span className={`absolute inset-0 rounded-full ${color} animate-beacon`} />}
      <span className={`relative grid h-6 w-6 place-items-center rounded-full ${color} text-xs font-bold text-white shadow ring-2 ring-white`}>
        {n || "?"}
      </span>
    </span>
  );
}
