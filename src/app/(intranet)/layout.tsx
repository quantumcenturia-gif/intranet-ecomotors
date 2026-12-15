import { Suspense } from "react";
import { redirect } from "next/navigation";
import { Loader2 } from "lucide-react";
import Sidebar from "@/components/Sidebar";
import ActionError from "@/components/ActionError";
import PageTransition from "@/components/PageTransition";
import { getMe } from "@/lib/me";
import { chocoVisible } from "@/lib/choco";
import { stopPreview } from "./vista-previa/actions";
import SubmitButton from "@/components/SubmitButton";

export default function IntranetLayout({ children }: LayoutProps<"/">) {
  return (
    <Suspense fallback={<Loading />}>
      <Shell>{children}</Shell>
    </Suspense>
  );
}

async function Shell({ children }: { children: React.ReactNode }) {
  const me = await getMe();
  if (!me) redirect("/login");
  const { supabase, user, profile, member, isAdmin, isManager, realAdmin, preview, units, manageable } = me;
  if (profile?.must_change_password && !preview) redirect("/nueva-contrasena?primera=1");
  // Dado/a de baja: su cuenta ya está bloqueada en Supabase; esto corta también la sesión que tuviera abierta
  if (member?.estado === "Miembro retirado" && !preview && !realAdmin) {
    return <SinAcceso titulo="Tu acceso está desactivado" texto="Coordinación te dio de baja en la intranet de Eco Motors. Si crees que es un error, escríbele a coordinación." />;
  }
  // Una cuenta sin ficha de integrante (p. ej. creada por fuera de la intranet) no ve nada
  if (!member && !realAdmin) {
    return <SinAcceso titulo="Tu cuenta no está vinculada" texto="Esta cuenta no corresponde a ningún integrante de Eco Motors. Si eres del equipo, pídele a coordinación que te dé acceso." />;
  }
  const { count: unread } = member
    ? await supabase.from("notifications").select("id", { count: "exact", head: true }).eq("member_id", member.id).is("read_at", null)
    : { count: 0 };

  return (
    <>
    {preview && (
      <div className="relative z-50 flex flex-wrap items-center justify-center gap-3 bg-brand-600 md:sticky md:top-0 px-4 py-2 text-sm text-white print:hidden">
        <span>👁 Vista previa: estás viendo la intranet como <b>{member?.rol}</b> de <b>{units.find((u) => u.id === member?.unit_id)?.name}</b></span>
        <form action={stopPreview}><SubmitButton pendingText="Saliendo…" className="inline-flex items-center gap-1 rounded-md bg-white px-3 py-1 text-xs font-semibold text-brand-700 transition active:scale-95">Salir de la vista previa</SubmitButton></form>
        <a href="/vista-previa" className="text-xs underline">Cambiar</a>
      </div>
    )}
    <div className="flex min-h-screen flex-col md:flex-row">
      <Sidebar
        name={member?.full_name || profile?.full_name || user.email || ""}
        role={member?.rol ?? (isAdmin ? "Coordinación" : "Sin ficha vinculada")}
        isAdmin={isAdmin}
        isManager={isManager}
        realAdmin={realAdmin && !preview}
        unread={unread ?? 0}
        pilots={member?.unit_id === "pilotos" || manageable.has("pilotos")}
        choco={chocoVisible()}
      />
      <main className="min-w-0 flex-1 p-4 md:p-8 print:p-0">
        <div className="mx-auto max-w-5xl">
          <Suspense fallback={null}><ActionError /></Suspense>
          <Suspense fallback={<Loading />}><PageTransition>{children}</PageTransition></Suspense>
        </div>
      </main>
    </div>
    </>
  );
}

function SinAcceso({ titulo, texto }: { titulo: string; texto: string }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-neutral-50 p-6">
      <div className="max-w-sm rounded-2xl border border-neutral-200 bg-white p-6 text-center shadow-sm">
        <h1 className="text-lg font-bold">{titulo}</h1>
        <p className="mt-2 text-sm text-neutral-600">{texto}</p>
        <form action="/auth/signout" method="post" className="mt-5">
          <button className="rounded-lg bg-black px-4 py-2 text-sm font-semibold text-white hover:bg-neutral-800">Cerrar sesión</button>
        </form>
      </div>
    </div>
  );
}

function Loading() {
  return (
    <div className="flex min-h-[50vh] items-center justify-center text-neutral-400">
      <Loader2 className="h-6 w-6 animate-spin" />
    </div>
  );
}
