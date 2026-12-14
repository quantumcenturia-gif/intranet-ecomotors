import Link from "next/link";
import { Suspense } from "react";
import { Loader2 } from "lucide-react";
import { connection } from "next/server";
import AuthShell from "@/components/auth/AuthShell";
import { createClient } from "@/lib/supabase/server";
import ActivarForm from "./ActivarForm";

// El enlace lleva un código personal: que no viaje a otras webs ni quede en buscadores
export const metadata = { title: "Crea tu contraseña · Eco Motors", referrer: "no-referrer", robots: { index: false } };

export default function ActivarPage({ searchParams }: PageProps<"/activar">) {
  return (
    <Suspense
      fallback={
        <AuthShell title="Crea tu contraseña" subtitle="Revisando tu enlace…">
          <Loader2 className="mx-auto h-6 w-6 animate-spin text-neutral-400" />
        </AuthShell>
      }
    >
      <Activar searchParams={searchParams} />
    </Suspense>
  );
}

async function Activar({ searchParams }: Pick<PageProps<"/activar">, "searchParams">) {
  await connection();
  const t = (await searchParams).t;
  const token = typeof t === "string" ? t.trim() : "";
  const supabase = await createClient();
  const { data } = token && token.length <= 200
    ? await supabase.rpc("invitacion_info", { p_token: token })
    : { data: null };
  const info = (Array.isArray(data) ? data[0] : null) as { full_name: string; email: string } | null;

  if (!info) {
    return (
      <AuthShell title="Este enlace ya no sirve" subtitle="Se usó antes, caducó o está incompleto">
        <div className="space-y-3 text-sm text-neutral-600">
          <p>Si ya creaste tu contraseña, entra normalmente con tu correo.</p>
          <p>Si la olvidaste, usa «¿Olvidaste tu contraseña?». Y si nada funciona, pide un enlace nuevo a coordinación.</p>
          <div className="flex gap-2 pt-2">
            <Link href="/login" className="flex-1 rounded-lg bg-brand-600 py-2.5 text-center font-medium text-white hover:bg-brand-700">Iniciar sesión</Link>
            <Link href="/recuperar" className="flex-1 rounded-lg border border-neutral-300 py-2.5 text-center font-medium text-neutral-700 hover:bg-neutral-50">Olvidé mi contraseña</Link>
          </div>
        </div>
      </AuthShell>
    );
  }
  const nombre = info.full_name.split(" ")[0];
  return (
    <AuthShell title={`¡Hola, ${nombre}!`} subtitle="Crea tu contraseña para entrar a la intranet de Eco Motors">
      <ActivarForm token={token} email={info.email} />
    </AuthShell>
  );
}
