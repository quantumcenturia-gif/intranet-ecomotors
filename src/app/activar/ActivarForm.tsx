"use client";

import Link from "next/link";
import { useActionState, useEffect } from "react";
import { Loader2 } from "lucide-react";
import { activar } from "./actions";

export default function ActivarForm({ token, email }: { token: string; email: string }) {
  const [state, action, pending] = useActionState(activar, undefined);
  useEffect(() => {
    // Recarga completa para que la intranet lea la sesión nueva
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    if (state?.done) window.location.assign("/chocoemu?bienvenida=1");
  }, [state]);
  const input = "w-full rounded-lg border border-neutral-300 px-3 py-2 outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-200";
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="t" value={token} />
      <div className="rounded-lg bg-neutral-50 px-3 py-2 text-sm">
        <span className="block text-xs uppercase tracking-wide text-neutral-500">Tu usuario</span>
        <b className="break-all">{email}</b>
      </div>
      {/* Para que el gestor de contraseñas del celular la guarde con el usuario correcto */}
      <input type="email" name="username" autoComplete="username" value={email} readOnly hidden />
      <label className="block">
        <span className="mb-1 block text-sm font-medium text-neutral-700">Crea tu contraseña</span>
        <input name="password" type="password" minLength={8} required autoComplete="new-password" className={input} />
        <span className="mt-1 block text-xs text-neutral-500">Mínimo 8 caracteres. No la compartas con nadie.</span>
      </label>
      <label className="block">
        <span className="mb-1 block text-sm font-medium text-neutral-700">Repítela</span>
        <input name="confirm" type="password" minLength={8} required autoComplete="new-password" className={input} />
      </label>
      {state?.error && (
        <p className="text-sm text-red-600">
          {state.error}{" "}
          {state.email && <Link href="/login" className="font-medium underline">Iniciar sesión</Link>}
        </p>
      )}
      {state?.done && <p className="text-sm text-emerald-700">✅ ¡Listo! Entrando…</p>}
      <button disabled={pending || state?.done} className="flex w-full items-center justify-center gap-2 rounded-lg bg-brand-600 py-2.5 font-medium text-white hover:bg-brand-700 disabled:opacity-60">
        {pending && <Loader2 className="h-4 w-4 animate-spin" />} Crear contraseña y entrar
      </button>
    </form>
  );
}
