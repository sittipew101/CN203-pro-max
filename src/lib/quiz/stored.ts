import type { StorageLike } from "../progress";
import type { Deck, StageSpec } from "./session";

/** ชุดควิซที่กำลังทำ เก็บไว้ให้รีเฟรชแล้วกลับมาที่ด่านและลำดับการ์ดเดิม index = stages.length คือจบแล้ว */
export interface Session { v: 1; stages: StageSpec[]; index: number; results: (boolean | null)[]; deck: Deck | null }

const isStage = (x: unknown): x is StageSpec => {
  const s = x as StageSpec;
  return !!s && typeof s.kind === "string" && typeof s.seed === "number" && (s.cards === undefined || (Array.isArray(s.cards) && s.cards.every((c) => typeof c === "string")));
};
const isDeck = (x: unknown): x is Deck => {
  const d = x as Deck;
  return !!d && Array.isArray(d.order) && Array.isArray(d.missed) && Array.isArray(d.known) && typeof d.pos === "number" && typeof d.seed === "number" && typeof d.pass === "number";
};

export function loadSession(storage: StorageLike | undefined, key: string): Session | null {
  try {
    const s = JSON.parse(storage?.getItem(key) ?? "null") as Session | null;
    if (!s || s.v !== 1 || !Array.isArray(s.stages) || !s.stages.every(isStage)) return null;
    if (!Array.isArray(s.results) || s.results.length !== s.stages.length) return null;
    if (!Number.isInteger(s.index) || s.index < 0 || s.index > s.stages.length) return null;
    if (s.deck !== null && !isDeck(s.deck)) return null;
    return s;
  } catch {
    return null;
  }
}

export const saveSession = (storage: StorageLike | undefined, key: string, s: Session) => storage?.setItem(key, JSON.stringify(s));
