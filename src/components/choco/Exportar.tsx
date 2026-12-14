"use client";

import { useState } from "react";
import { Check, Copy, Download } from "lucide-react";
import { btnGhost } from "@/components/ui";

/** Copia un texto (p. ej. para pegarlo en WhatsApp). */
export function CopiarBoton({ texto, label = "Copiar lista" }: { texto: string; label?: string }) {
  const [ok, setOk] = useState(false);
  return (
    <button
      type="button"
      className={btnGhost}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(texto);
          setOk(true);
          setTimeout(() => setOk(false), 2000);
        } catch {
          window.prompt("Copia el texto:", texto);
        }
      }}
    >
      {ok ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4" />} {ok ? "¡Copiado!" : label}
    </button>
  );
}

const celda = (v: string | number | null | undefined) => {
  const s = String(v ?? "");
  // Evita que Excel/Sheets ejecuten fórmulas escritas en un campo de texto
  const seguro = /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
  return /[",\n;]/.test(seguro) ? `"${seguro.replace(/"/g, '""')}"` : seguro;
};

export function csv(filas: (string | number | null | undefined)[][]) {
  return "﻿" + filas.map((f) => f.map(celda).join(",")).join("\r\n");
}

export function descargar(nombre: string, contenido: string) {
  const url = URL.createObjectURL(new Blob([contenido], { type: "text/csv;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = nombre;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** Descarga una tabla como CSV (se abre en Excel o Google Sheets). */
export function CsvBoton({ filas, nombre, label = "Descargar CSV" }: { filas: (string | number | null)[][]; nombre: string; label?: string }) {
  return (
    <button type="button" className={btnGhost} onClick={() => descargar(nombre, csv(filas))}>
      <Download className="h-4 w-4" /> {label}
    </button>
  );
}
