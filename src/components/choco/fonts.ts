import { Montserrat, Yellowtail } from "next/font/google";

/** Letras del evento: títulos muy gruesos y «Choco» en cursiva. */
export const display = Montserrat({ weight: ["800", "900"], subsets: ["latin"], display: "swap" });
export const script = Yellowtail({ weight: "400", subsets: ["latin"], display: "swap" });
