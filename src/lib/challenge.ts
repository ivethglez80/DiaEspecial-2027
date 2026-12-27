import type { Challenge } from "@/contract/inquiries";
import { apiSend } from "./api-client";

const BATCH = 500;
/** El back lo acepta durante dos horas: se renueva antes. */
const LIFE = 90 * 60_000;

/** Pide un desafío y lo resuelve: ver `Challenge`. Tarda cerca de un segundo. */
async function solve() {
  const result = await apiSend("GET", "/inquiries/challenge");
  if (!result.ok) throw new Error("No se pudo pedir el desafío");
  const { challenge, bits } = result.data as Challenge;
  const encoder = new TextEncoder();
  for (let start = 0; ; start += BATCH) {
    const hashes = await Promise.all(
      Array.from({ length: BATCH }, (_, i) => crypto.subtle.digest("SHA-256", encoder.encode(`${challenge}:${start + i}`))),
    );
    const found = hashes.findIndex((hash) => new DataView(hash).getUint32(0) >>> (32 - bits) === 0);
    if (found >= 0) return { challenge, solution: String(start + found) };
  }
}

export type Answer = Awaited<ReturnType<typeof solve>>;

/** Lo prepara mientras la persona escribe. Cada respuesta sirve una vez. */
export function createSolver() {
  let current: { answer: Promise<Answer>; at: number } | null = null;
  const prepare = () => {
    if (current && Date.now() - current.at < LIFE) return current.answer;
    const mine = { answer: solve(), at: Date.now() };
    current = mine;
    // Si falla, el próximo intento empieza de nuevo.
    mine.answer.catch(() => {
      if (current === mine) current = null;
    });
    return mine.answer;
  };
  return { prepare, reset: () => void (current = null) };
}
