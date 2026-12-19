"use client";

import { useMemo, useState } from "react";
import { chainRun, hashRun, isPrime, type Cfg, type HS, type Op } from "@/lib/algorithms/hash";
import { hashCode, type HCode } from "@/lib/algorithms/hashCode";
import type { Step } from "@/lib/algorithms/step";
import { CodePlayer, type Chip } from "./CodePlayer";
import { HashChainViz, HashOpenViz } from "./HashViz";

export type Scheme = "linear" | "quadratic" | "double" | "chaining";
export const SCHEME_LABEL: Record<Scheme, string> = { linear: "linear probing", quadratic: "quadratic probing", double: "double hashing", chaining: "separate chaining" };
const MAX_N = 31;
const MAX_KEYS = 20;

export interface PresetH { label: string; scheme: Scheme; N: number; c?: number; keys: number[]; search: number[] }
const K = [18, 41, 22, 44, 59, 32, 31, 73];
// ค่าตั้งต้นคัดจากสไลด์ Lec04 และเฉลย Hw07/Hw08 ข้อที่ไม่ได้ระบุว่า "ของเรา" มาจากเอกสารนั้นโดยตรง
export const presetsH: PresetH[] = [
  { label: "สไลด์หน้า 22: linear, N = 13", scheme: "linear", N: 13, keys: K, search: [] },
  { label: "สไลด์หน้า 25: quadratic, N = 13", scheme: "quadratic", N: 13, keys: K, search: [] },
  { label: "สไลด์หน้า 28: double hashing, h2 = 7 − (k mod 7)", scheme: "double", N: 13, c: 7, keys: K, search: [] },
  { label: "สไลด์หน้า 16: separate chaining, N = 13", scheme: "chaining", N: 13, keys: K, search: [] },
  { label: "ของเรา: search 31 (เจอ) และ 5 (ไม่เจอ) บนตารางหน้า 22 ด้วย hashSearch หน้า 20", scheme: "linear", N: 13, keys: K, search: [31, 5] },
  { label: "Hw08 ข้อ 2ข: linear, N = 17", scheme: "linear", N: 17, keys: [4, 10, 12, 21, 30, 43, 44, 46, 28, 5], search: [] },
  { label: "ตัวอย่างออกแบบ: quadratic, N = 17", scheme: "quadratic", N: 17, keys: [5, 28, 19, 15, 20, 33, 12, 17], search: [] },
  { label: "ของเรา (แนว Hw07 ข้อ 2): key ลงช่องเดียวกันหมด linear, N = 11", scheme: "linear", N: 11, keys: [12, 23, 34, 45, 56, 67], search: [] },
  { label: "ของเรา (แนว Hw07 ข้อ 2): key ลงช่องเดียวกันหมด quadratic, N = 11", scheme: "quadratic", N: 11, keys: [12, 23, 34, 45, 56, 67], search: [] },
];

export function parseNums(text: string): { ok: true; keys: number[] } | { ok: false; error: string } {
  const raw = text.split(/[\s,]+/).filter(Boolean);
  if (raw.length > MAX_KEYS) return { ok: false, error: `ใส่ได้ไม่เกิน ${MAX_KEYS} ตัว` };
  if (!raw.every((r) => /^\d{1,6}$/.test(r))) return { ok: false, error: "ใส่ได้เฉพาะจำนวนเต็มไม่ติดลบ (ไม่เกิน 6 หลัก)" };
  return { ok: true, keys: raw.map(Number) };
}

const chips: Record<string, Chip> = {
  hit: { label: "ชน", icon: "!", tone: "accent" },
  done: { label: "เสร็จ", icon: "✓", tone: "ok" },
  other: { label: "ทำงาน", icon: "•" },
};
const cfgOf = (p: PresetH): Cfg => ({ method: p.scheme === "chaining" ? "linear" : p.scheme, N: p.N, c: p.c });

export function HashPlayer({ id, defaultPreset = 0 }: { id: string; defaultPreset?: number }) {
  const first = presetsH[defaultPreset] ?? presetsH[0];
  const [run, setRun] = useState<PresetH>(first);
  const [scheme, setScheme] = useState<Scheme>(first.scheme);
  const [N, setN] = useState(first.N);
  const [c, setC] = useState(first.c ?? 7);
  const [keysText, setKeysText] = useState("");
  const [searchText, setSearchText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [k, setK] = useState(0);

  const steps: Step<HS>[] = useMemo(() => {
    const ops: Op[] = [...run.keys.map((x) => ({ op: "insert" as const, k: x })), ...run.search.map((x) => ({ op: "search" as const, k: x }))];
    return run.scheme === "chaining" ? chainRun(run.N, ops) : hashRun({ ...cfgOf(run) }, ops);
  }, [run]);
  const last = steps.length - 1;
  const i = Math.min(k, last);
  const step = steps[i];
  const upto = steps.slice(0, i + 1);
  const inserted = upto.filter((s) => s.code === "hashInsert" && s.line === 6);
  const avg = inserted.length ? inserted.reduce((a, s) => a + (s.vars.probes as number), 0) / inserted.length : null;
  const collided = !!(step.code === "hashInsert" && step.line === 7);
  const chip = i === last ? chips.done : collided ? chips.hit : chips.other;
  const counters: [string, string | number][] = run.scheme === "chaining"
    ? [["key ที่ใส่แล้ว", upto.filter((s) => s.code === "chainInsert" && s.line === 3).length], ["เทียบกัน", step.vars.compare ?? "-"]]
    : [["probe ครั้งนี้", step.vars.probes ?? "-"], ["insert แล้ว", inserted.length], ["probe เฉลี่ย insert", avg === null ? "-" : Math.round(avg * 1000) / 1000]];

  function start(p: PresetH) {
    setRun(p); setK(0); setError(null); setOpen(false);
    document.getElementById(id)?.scrollIntoView({ block: "start" });
  }
  function custom() {
    const a = parseNums(keysText);
    const b = parseNums(searchText);
    if (!a.ok) { setError(a.error); setOpen(true); return; }
    if (!b.ok) { setError(b.error); setOpen(true); return; }
    if (new Set(a.keys).size !== a.keys.length) { setError("ห้ามมี key ซ้ำ"); setOpen(true); return; }
    if (!a.keys.length) { setError("ใส่ key ที่จะ insert อย่างน้อย 1 ตัว"); setOpen(true); return; }
    if (scheme !== "chaining" && a.keys.length > N) { setError(`open addressing ใส่ได้ไม่เกิน N = ${N} ตัว`); setOpen(true); return; }
    if (scheme === "double" && (c < 2 || c >= N)) { setError("ค่าคงที่ของ h2 ต้องมากกว่า 1 และน้อยกว่า N (สไลด์แนะนำจำนวนเฉพาะ)"); setOpen(true); return; }
    start({ label: `ตารางของคุณ (${SCHEME_LABEL[scheme]}, N = ${N}${scheme === "double" ? `, c = ${c}` : ""})`, scheme, N, c: scheme === "double" ? c : undefined, keys: a.keys, search: b.keys });
  }
  const warn = scheme !== "chaining" && !isPrime(N) ? "N ไม่ใช่จำนวนเฉพาะ สไลด์หน้า 6 แนะนำให้ใช้จำนวนเฉพาะ ผลอาจชนมากขึ้น (และ quadratic หาช่องไม่เจอได้แม้ตารางยังไม่เต็ม ไม่ว่า N จะเป็นจำนวนเฉพาะหรือไม่)" : null;

  const input = (
    <details id={`${id}-input`} open={open} onToggle={(e) => setOpen(e.currentTarget.open)} className="scroll-mt-4 card">
      <summary className="flex min-h-12 cursor-pointer items-center px-4 font-semibold">ใส่ตารางเอง หรือเลือกตัวอย่าง</summary>
      <form onSubmit={(e) => { e.preventDefault(); custom(); }} className="border-t border-faint p-4">
        <div className="flex flex-wrap items-end gap-3">
          <label className="text-sm font-semibold">วิธีแก้ชน
            <select value={scheme} onChange={(e) => setScheme(e.target.value as Scheme)} className="mt-1 block min-h-11 rounded-xl border-[1.5px] border-line bg-paper px-3 text-base">
              {(Object.keys(SCHEME_LABEL) as Scheme[]).map((s) => <option key={s} value={s}>{SCHEME_LABEL[s]}</option>)}
            </select>
          </label>
          <label className="w-24 text-sm font-semibold">N
            <input type="number" min={2} max={MAX_N} value={N} onChange={(e) => setN(Math.max(2, Math.min(MAX_N, Number(e.target.value) || 2)))} className="mt-1 block min-h-11 w-full rounded-xl border-[1.5px] border-line bg-paper px-3 font-mono text-base" />
          </label>
          {scheme === "double" && (
            <label className="w-24 text-sm font-semibold">c ของ h2
              <input type="number" min={2} max={MAX_N} value={c} onChange={(e) => setC(Number(e.target.value) || 2)} className="mt-1 block min-h-11 w-full rounded-xl border-[1.5px] border-line bg-paper px-3 font-mono text-base" />
            </label>
          )}
          <label className="min-w-0 flex-1 basis-56 text-sm font-semibold">key ที่ insert ตามลำดับ
            <input value={keysText} onChange={(e) => setKeysText(e.target.value)} placeholder="เช่น 18 41 22 44 59 32 31 73" autoComplete="off" aria-invalid={!!error} className="mt-1 block min-h-11 w-full rounded-xl border-[1.5px] border-line bg-paper px-3 font-mono text-base" />
          </label>
          <label className="w-40 text-sm font-semibold">search (ไม่ใส่ก็ได้)
            <input value={searchText} onChange={(e) => setSearchText(e.target.value)} placeholder="เช่น 31 5" autoComplete="off" className="mt-1 block min-h-11 w-full rounded-xl border-[1.5px] border-line bg-paper px-3 font-mono text-base" />
          </label>
          <button className="min-h-11 rounded-xl border-[1.5px] border-on-accent bg-accent px-5 font-semibold text-on-accent hover:brightness-105">เริ่ม</button>
        </div>
        {warn && <p className="mt-2 text-sm text-ink-soft">{warn}</p>}
        <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
          <span className="text-ink-soft">ตัวอย่าง</span>
          {presetsH.map((p) => <button key={p.label} type="button" onClick={() => start(p)} className="min-h-11 rounded-xl border-[1.5px] border-line px-3 font-medium hover:bg-accent-soft">{p.label}</button>)}
        </div>
        {error && <p role="alert" className="mt-3 rounded-xl border-[1.5px] border-bad p-3 text-bad"><span aria-hidden>✗ </span>{error}</p>}
      </form>
    </details>
  );

  const stepKey = step.vars.key;
  const name = step.code as HCode;
  const state = step.state;
  return (
    <CodePlayer id={id} label={`ตัวเล่น hash table (${SCHEME_LABEL[run.scheme]})`} code={[...hashCode[name]]} stacked codeName={step.code} line={step.line} explain={step.explain} total={steps.length} k={k} setK={setK} chip={chip} counters={counters} input={input}
      vars={<p className="mt-1 font-mono text-xs text-ink-soft" lang="en">key = {stepKey}{step.vars.h !== undefined ? `, h(k) = ${step.vars.h}` : ""}{step.vars.h2 !== undefined ? `, h2(k) = ${step.vars.h2}` : ""}{step.vars.i !== undefined ? `, i = ${step.vars.i}` : ""}{step.vars.j !== undefined ? `, j = ${step.vars.j}` : ""}</p>}>
      <p className="mb-2 text-sm text-ink-soft">{run.label}</p>
      {run.scheme === "chaining" ? <HashChainViz chains={state.chains} hi={step.focus as number[]} mark={step.vars.found ? (stepKey as number) : undefined} /> : <HashOpenViz table={state.table} hi={step.focus as number[]} />}
    </CodePlayer>
  );
}
