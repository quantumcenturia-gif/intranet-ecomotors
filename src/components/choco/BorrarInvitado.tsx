"use client";

import { useFormStatus } from "react-dom";
import { Loader2, Trash2 } from "lucide-react";

/** Botón de borrar con confirmación (para duplicados o spam). */
export default function BorrarInvitado({ nombre }: { nombre: string }) {
  const { pending } = useFormStatus();
  return (
    <button
      disabled={pending}
      aria-label={`Borrar a ${nombre}`}
      title="Borrar (duplicado o spam)"
      onClick={(e) => {
        if (!window.confirm(`¿Borrar la respuesta de ${nombre}?\n\nÚsalo solo para duplicados o spam.`)) e.preventDefault();
      }}
      className="rounded-md p-1.5 text-neutral-400 transition hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
    >
      {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
    </button>
  );
}
