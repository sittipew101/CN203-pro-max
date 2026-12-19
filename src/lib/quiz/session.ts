import { rng, shuffle } from "./rng";
import { heapCode, type HeapFn } from "../algorithms/heap";

// ลอจิกของควิซแบบด่าน: วางชุดด่าน, สำรับแฟลชการ์ดที่วนจนจำได้ครบ, โจทย์เติมคำ
// ทุกอย่างเป็นฟังก์ชันล้วนและ state เป็น JSON ล้วน เก็บลง localStorage แล้วรีเฟรชกลับมาที่เดิมได้

export interface StageSpec { kind: string; seed: number; cards?: string[] }

const newSeed = (r: () => number) => 1 + Math.floor(r() * 1_000_000);

/** สุ่มชนิดด่านคละกัน ชนิดเดียวกันติดกันไม่เกิน 2 ด่าน โจทย์ (ตาม idOf) และการ์ดไม่ซ้ำในชุด */
export function planSession(o: {
  seed: number; length: number; kinds: string[]; weights?: Record<string, number>;
  idOf: (kind: string, seed: number) => string; cardPool?: string[]; deckSize?: number;
}): StageSpec[] {
  const r = rng(o.seed);
  for (let attempt = 0; attempt < 20; attempt++) {
    const plan = tryPlan(o, r);
    if (plan) return plan;
  }
  throw new Error("planSession: ไม่มีชนิดด่านที่ใช้ต่อได้");
}

// วางทีละด่าน ถ้าเดินต่อไม่ได้ (การ์ดหมดและชนิดที่เหลือจะติดกัน 3 ด่าน) คืน null ให้เริ่มใหม่
function tryPlan(o: Parameters<typeof planSession>[0], r: () => number): StageSpec[] | null {
  const plan: StageSpec[] = [];
  const used = new Set<string>();
  let cardsLeft = shuffle(r, o.cardPool ?? []);
  const size = o.deckSize ?? 4;
  while (plan.length < o.length) {
    const n = plan.length;
    const tripled = (k: string) => n >= 2 && plan[n - 1].kind === k && plan[n - 2].kind === k;
    let options = o.kinds.filter((k) => !tripled(k) && (k !== "cards" || cardsLeft.length >= 2));
    let spec: StageSpec | null = null;
    while (!spec && options.length) {
      const w = options.map((k) => o.weights?.[k] ?? 1);
      let x = r() * w.reduce((s, v) => s + v, 0);
      const kind = options[w.findIndex((v) => (x -= v) < 0)] ?? options.at(-1)!;
      if (kind === "cards") {
        spec = { kind, seed: newSeed(r), cards: cardsLeft.slice(0, size) };
        cardsLeft = cardsLeft.slice(size);
        break;
      }
      for (let t = 0; t < 50 && !spec; t++) {
        const seed = newSeed(r);
        if (!used.has(o.idOf(kind, seed))) { used.add(o.idOf(kind, seed)); spec = { kind, seed }; }
      }
      if (!spec) options = options.filter((k) => k !== kind); // ชนิดนี้หมดโจทย์ใหม่แล้ว
    }
    if (!spec) return null;
    plan.push(spec);
  }
  return plan;
}

/** สำรับแฟลชการ์ด pass คือรอบที่วน ใช้ภายในเท่านั้น ห้ามแสดงบนจอ */
export interface Deck { order: string[]; pos: number; missed: string[]; known: string[]; last: string | null; seed: number; pass: number }

export const newDeck = (ids: string[], seed: number): Deck =>
  ({ order: shuffle(rng(seed), ids), pos: 0, missed: [], known: [], last: null, seed, pass: 0 });
export const currentCard = (d: Deck): string | null => d.order[d.pos] ?? null;
export const deckDone = (d: Deck) => d.pos >= d.order.length && d.missed.length === 0;

export function answerCard(d: Deck, remembered: boolean): Deck {
  const card = currentCard(d);
  if (card === null) return d;
  const next: Deck = {
    ...d, pos: d.pos + 1, last: card,
    known: remembered ? [...d.known, card] : d.known,
    missed: remembered ? d.missed : [...d.missed, card],
  };
  if (next.pos < next.order.length || next.missed.length === 0) return next;
  return { ...next, order: nextOrder(next.missed, card, rng(d.seed + (d.pass + 1) * 7919)), pos: 0, missed: [], pass: d.pass + 1 };
}

/**
 * ลำดับของรอบใหม่จากใบที่ยังจำไม่ได้ (prev เรียงตามที่เห็น) ใบแรกห้ามเป็นใบที่เพิ่งเห็น (last)
 * และลำดับต้องไม่เหมือนเดิม ถ้าเหลือ 2 ใบแล้วสองกฎขัดกัน ยึดกฎไม่ติดกันก่อน
 */
export function nextOrder(prev: string[], last: string | null, r: () => number): string[] {
  if (prev.length < 2) return [...prev];
  if (prev.length === 2) { const rev = [prev[1], prev[0]]; return rev[0] !== last ? rev : [...prev]; }
  for (let t = 0; t < 30; t++) {
    const o = shuffle(r, prev);
    if (o[0] !== last && o.some((x, k) => x !== prev[k])) return o;
  }
  return [...prev.slice(1), prev[0]]; // ใบที่เพิ่งเห็นอยู่ท้าย prev เสมอ ใบแรกของการหมุนจึงไม่ใช่มัน
}

// ---------- เติมคำ: ช่องว่างในโค้ดจากสไลด์ ----------

export interface FillQuestion { kind: "fill"; id: string; skill: string; fn: HeapFn; lines: (string | { blank: number })[][]; answers: string[]; bank: string[] }

const TOKENS = ["largest", "max", "l", "r", "i", "n", "p", "0"];
const TOKEN_RE = new RegExp(`\\b(${TOKENS.join("|")})\\b`, "g");
const FILL_FNS: HeapFn[] = ["maxHeapify", "insert", "removeMax", "heapSort", "buildMaxHeap"];
const isCode = (line: string) => !/^\s*(\/\/|[{}]\s*$)/.test(line);

/** หน้าต่างโค้ด 2-4 บรรทัดติดกันจาก heapCode เว้น 2 ช่อง ตัวเลือกเป็นคำตอบ + ตัวหลอกจากโค้ดฟังก์ชันเดียวกัน */
export function makeFill(seed: number): FillQuestion {
  const r = rng(seed * 31 + 7);
  type Spot = { li: number; at: number; tok: string };
  const spotsOf = (src: string[]): Spot[] => src.flatMap((line, li) => [...line.matchAll(TOKEN_RE)].map((m) => ({ li, at: m.index!, tok: m[0] })));
  // คู่ช่องที่ใช้ได้: คนละบรรทัดและคำตอบต่างกัน สลับช่องแล้วจึงผิดแน่นอน
  const pairsOf = (spots: Spot[]) => spots.flatMap((a, x) => spots.slice(x + 1).filter((b) => b.li !== a.li && b.tok !== a.tok).map((b) => [a, b] as const));
  const windows: { fn: HeapFn; src: string[]; start: number; len: number }[] = [];
  for (const fn of FILL_FNS) {
    const code = heapCode[fn];
    for (let start = 1; start < code.length; start++) for (let len = 2; len <= 4 && start + len <= code.length; len++) {
      const src = code.slice(start, start + len);
      if (isCode(src[0]) && isCode(src.at(-1)!) && pairsOf(spotsOf(src)).length) windows.push({ fn, src, start, len });
    }
  }
  const w = windows[Math.floor(r() * windows.length)];
  const src = w.src;
  const pairs = pairsOf(spotsOf(src));
  const picked = [...pairs[Math.floor(r() * pairs.length)]];
  const lines = src.map((line, li) => {
    const segs: (string | { blank: number })[] = [];
    let from = 0;
    picked.forEach((p, k) => {
      if (p.li !== li) return;
      segs.push(line.slice(from, p.at), { blank: k });
      from = p.at + p.tok.length;
    });
    segs.push(line.slice(from));
    return segs.filter((x) => x !== "");
  });
  const answers = picked.map((p) => p.tok);
  const inFn = [...new Set(heapCode[w.fn].join("\n").match(TOKEN_RE))];
  const decoys = [...shuffle(r, inFn.filter((t) => !answers.includes(t))), ...shuffle(r, TOKENS.filter((t) => !inFn.includes(t)))].slice(0, 2);
  const id = `fill:${w.fn}:${w.start}:${w.len}:${picked.map((p) => `${p.li}.${p.at}`).join(",")}`;
  return { kind: "fill", id, skill: "heap-code", fn: w.fn, lines, answers, bank: shuffle(r, [...answers, ...decoys]) };
}

export function checkFill(q: FillQuestion, placed: (string | null)[]): { ok: boolean; why: string } {
  const wrong = q.answers.findIndex((a, k) => placed[k] !== a);
  if (wrong < 0) return { ok: true, why: `ตรงกับโค้ด ${q.fn} ในสไลด์` };
  const li = q.lines.findIndex((segs) => segs.some((x) => typeof x !== "string" && x.blank === wrong));
  const full = q.lines[li].map((x) => (typeof x === "string" ? x : q.answers[x.blank])).join("").trim();
  return { ok: false, why: `ช่องที่ ${wrong + 1} ต้องเป็น ${q.answers[wrong]} บรรทัดนี้ใน ${q.fn} คือ ${full}` };
}
