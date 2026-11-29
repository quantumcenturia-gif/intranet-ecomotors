import Link from "next/link";
import { ArrowRight, BookOpen, Bell, CheckCircle2, ClipboardList, FileText, HardHat, Send, Wrench } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import GuideShot from "@/components/guia/GuideShot";
import { card } from "@/components/ui";
import { requireMe } from "@/lib/me";
import { GUIA, type GuiaSectionId, type GuiaStep } from "@/data/guia";

export default async function GuiaPage({ searchParams }: PageProps<"/guia">) {
  const sp = await searchParams;
  const { isAdmin, isSafety, canPublish } = await requireMe();

  const visible = GUIA.filter(
    (s) => s.id === "todos" || (s.id === "encargados" && canPublish) || (s.id === "seguridad" && isSafety) || (s.id === "coordinacion" && isAdmin),
  );
  const fallback: GuiaSectionId = isAdmin ? "todos" : isSafety ? "seguridad" : canPublish ? "encargados" : "todos";
  const section = visible.find((s) => s.id === sp.rol) ?? visible.find((s) => s.id === fallback) ?? visible[0];
  const shots = section.steps.filter((s): s is Extract<GuiaStep, { kind: "shot" }> => s.kind === "shot");

  return (
    <>
      <PageHeader icon={BookOpen} title="Guía rápida" subtitle="Mira la foto y sigue los números 👆" />

      {visible.length > 1 && (
        <nav className="mb-5 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap" aria-label="Guía según tu rol">
          {visible.map((s) => (
            <Link
              key={s.id}
              href={`/guia?rol=${s.id}`}
              scroll={false}
              className={`flex items-center justify-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold transition active:scale-95 ${
                s.id === section.id ? "bg-black text-white shadow-md" : "bg-white text-neutral-700 ring-1 ring-neutral-200 hover:bg-neutral-50"
              }`}
            >
              <span className="text-lg leading-none">{s.emoji}</span> {s.label}
            </Link>
          ))}
        </nav>
      )}

      {/* Índice: cada paso con su número, para saltar directo */}
      <div className="-mx-4 mb-6 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
        {shots.map((s, i) => (
          <a key={i} href={`#paso-${i + 1}`} className="flex shrink-0 items-center gap-1.5 rounded-lg bg-white px-2.5 py-1.5 text-xs font-medium text-neutral-600 ring-1 ring-neutral-200 transition hover:text-brand-600 active:scale-95">
            <span className="grid h-5 w-5 place-items-center rounded-full bg-neutral-900 text-[10px] font-bold text-white">{i + 1}</span>
            <span aria-hidden>{s.emoji}</span> {s.title}
          </a>
        ))}
      </div>

      <div key={section.id} className="stagger space-y-5">
        {section.steps.map((step, i) => {
          if (step.kind === "flow") return <Flow key={`f${i}`} id={step.flow} />;
          const n = shots.indexOf(step) + 1;
          return (
            <section key={i} id={`paso-${n}`} className={`${card} scroll-mt-20 p-4 sm:p-6`}>
              <div className="mb-4 flex items-center gap-3">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-black text-lg font-bold text-white">{n}</span>
                <h2 className="flex-1 text-lg font-bold leading-tight">
                  <span className="mr-1.5" aria-hidden>{step.emoji}</span>{step.title}
                </h2>
                {step.href && (
                  <Link href={step.href} className="group flex shrink-0 items-center gap-1 rounded-lg bg-brand-50 px-3 py-1.5 text-xs font-semibold text-brand-700 transition hover:bg-brand-100 active:scale-95">
                    Ir <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
                  </Link>
                )}
              </div>
              <GuideShot shot={step.shot} alt={step.title} />
              {step.note && (
                <p className="mt-4 flex items-start gap-2 rounded-xl bg-amber-50 px-3 py-2.5 text-sm font-medium text-amber-900">
                  <span aria-hidden>💡</span> {step.note}
                </p>
              )}
            </section>
          );
        })}
      </div>

      <p className="mt-8 text-center text-sm text-neutral-500">¿Dudas? Pregúntale a tu encargado/a 🙌</p>
    </>
  );
}

function Flow({ id }: { id: "tarea" | "riesgo" | "seguridad" }) {
  if (id === "tarea") return <TaskFlow />;
  if (id === "riesgo") return <RiskFlow />;
  return <SafetyJobs />;
}

/** Cómo avanza una tarea, de punta a punta */
function TaskFlow() {
  const nodes = [
    { icon: Bell, label: "Te llega", sub: "Pendiente", cls: "bg-neutral-100 text-neutral-700" },
    { icon: Wrench, label: "La haces", sub: "En proceso", cls: "bg-neutral-900 text-white" },
    { icon: Send, label: "La envías", sub: "En revisión", cls: "bg-brand-600 text-white" },
    { icon: CheckCircle2, label: "Validada", sub: "+ tus horas", cls: "bg-emerald-600 text-white" },
  ];
  return (
    <section className={`${card} p-4 sm:p-6`}>
      <h2 className="mb-5 text-lg font-bold">🔄 Así avanza una tarea</h2>
      <div className="relative">
        <div className="grow-x absolute left-[12.5%] right-[12.5%] top-6 h-1 rounded-full bg-gradient-to-r from-neutral-300 via-brand-500 to-emerald-500" />
        <ol className="stagger relative grid grid-cols-4 gap-1 text-center">
          {nodes.map(({ icon: Icon, label, sub, cls }) => (
            <li key={label} className="flex flex-col items-center">
              <span className={`grid h-12 w-12 place-items-center rounded-full shadow-md ring-4 ring-white ${cls}`}>
                <Icon className="h-6 w-6" />
              </span>
              <span className="mt-2 text-sm font-bold leading-tight">{label}</span>
              <span className="text-[11px] text-neutral-500">{sub}</span>
            </li>
          ))}
        </ol>
      </div>
      <p className="mt-5 flex items-center justify-center gap-2 rounded-xl bg-amber-50 px-3 py-2 text-center text-sm font-medium text-amber-900">
        ⚠️ ¿Te la observaron? Corriges y la envías otra vez ↩️
      </p>
    </section>
  );
}

/** Qué trabajos pasan por Seguridad y qué puede responder */
function RiskFlow() {
  const levels = [
    { name: "Bajo", cls: "bg-neutral-100 text-neutral-700" },
    { name: "Medio", cls: "bg-amber-100 text-amber-900" },
    { name: "Alto", cls: "bg-orange-600 text-white" },
    { name: "Crítico", cls: "bg-red-700 text-white" },
  ];
  const outcomes = [
    { emoji: "✅", label: "Aprobado", cls: "bg-emerald-50 text-emerald-800" },
    { emoji: "⚠️", label: "Con condiciones", cls: "bg-amber-50 text-amber-900" },
    { emoji: "⛔", label: "Detenido", cls: "bg-red-50 text-red-800" },
  ];
  return (
    <section className={`${card} p-4 sm:p-6`}>
      <h2 className="mb-5 text-lg font-bold">🦺 ¿Necesita permiso de Seguridad?</h2>
      <div className="stagger grid grid-cols-4 gap-2 text-center">
        {levels.map((l) => (
          <span key={l.name} className={`rounded-lg px-1 py-2.5 text-sm font-bold ${l.cls}`}>{l.name}</span>
        ))}
      </div>
      <div className="mt-2 grid grid-cols-4 gap-2 text-center text-xs font-semibold">
        <div className="pt-3 text-neutral-600">👍<br />Se hace<br />directo</div>
        <div className="col-span-3 rounded-b-xl border-x-2 border-b-2 border-dashed border-orange-400 px-2 pb-2 pt-3 text-orange-800">
          🦺 Primero lo aprueba Seguridad
        </div>
      </div>
      <div className="mx-auto my-3 h-5 w-0.5 bg-orange-300 sm:ml-[62.5%]" />
      <div className="stagger grid grid-cols-3 gap-2 text-center sm:ml-[25%]">
        {outcomes.map((o) => (
          <span key={o.label} className={`rounded-xl px-2 py-2.5 text-xs font-bold ${o.cls}`}>
            <span className="block text-xl">{o.emoji}</span>{o.label}
          </span>
        ))}
      </div>
      <p className="mt-4 text-center text-xs text-neutral-500">Mientras espera el permiso, la tarea no puede empezar.</p>
    </section>
  );
}

/** Las tres cosas que hace el área de Seguridad, con acceso directo */
function SafetyJobs() {
  const jobs = [
    { href: "/seguridad?vista=aprobar", icon: HardHat, label: "Aprobar trabajos", cls: "bg-orange-600" },
    { href: "/seguridad?vista=reportes", icon: ClipboardList, label: "Atender reportes", cls: "bg-brand-600" },
    { href: "/seguridad?vista=fichas", icon: FileText, label: "Publicar fichas", cls: "bg-neutral-900" },
  ];
  return (
    <section className={`${card} p-4 sm:p-6`}>
      <h2 className="mb-4 text-lg font-bold">⛑️ Lo que haces en Seguridad</h2>
      <div className="stagger grid grid-cols-3 gap-2">
        {jobs.map(({ href, icon: Icon, label, cls }) => (
          <Link key={href} href={href} className="group flex flex-col items-center gap-2 rounded-xl bg-neutral-50 p-3 text-center text-sm font-semibold transition hover:-translate-y-0.5 hover:shadow-md active:scale-95">
            <span className={`grid h-12 w-12 place-items-center rounded-full text-white shadow ${cls}`}>
              <Icon className="h-6 w-6 group-hover:animate-wiggle" />
            </span>
            {label}
          </Link>
        ))}
      </div>
    </section>
  );
}
