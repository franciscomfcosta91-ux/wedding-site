import { z } from "zod";

/** Internal paths only (prevents open redirects): "/pt/..." or "/en/...", no scheme, no "//". */
export const internalPath = z
  .string()
  .trim()
  .max(300)
  .regex(/^\/(pt|en)(\/[a-z0-9-]+)*$/, "Use um caminho interno, por exemplo /pt/planeamento/artigo");

export const redirectSchema = z
  .object({ from: internalPath, to: internalPath })
  .refine((r) => r.from !== r.to, { message: "Origem e destino não podem ser iguais.", path: ["to"] });

/** Detect whether adding from→to would create a chain or loop with existing redirects. */
export function redirectConflict(existing: Array<{ from: string; to: string }>, next: { from: string; to: string }): string | null {
  if (existing.some((r) => r.from === next.to)) return "O destino já é redirecionado (criaria uma cadeia ou loop).";
  if (existing.some((r) => r.to === next.from)) return "Outro redirecionamento aponta para esta origem (criaria uma cadeia).";
  if (existing.some((r) => r.from === next.from)) return "Já existe um redirecionamento com esta origem.";
  return null;
}
