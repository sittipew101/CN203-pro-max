"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ProgressLine } from "@/components/ProgressLine";

// เปลือกของตัวเล่นทุกบท: โค้ด, คำอธิบาย, ปุ่ม, คีย์บอร์ด, ตัวนับ ส่วนภาพของแต่ละโครงสร้างส่งมาเป็น children

export interface Chip { icon: string; label: string; tone?: "accent" | "ok" | "plain" }

interface Props {
  id: string;
  label: string;
  /** listing ของฟังก์ชันที่กำลังทำงาน index 0 = หัว "Algorithm ..." ไม่มีเลขบรรทัด */
  code: string[];
  codeName: string;
  line: number;
  explain: string;
  /** จำนวน step ทั้งหมด และ step ปัจจุบัน (0-based) */
  total: number;
  k: number;
  setK: (f: (k: number) => number) => void;
  chip: Chip;
  counters: [string, string | number][];
  children: React.ReactNode;
  /** ใต้ภาพ เช่นค่าตัวแปร */
  vars?: React.ReactNode;
  /** ฟอร์มใส่ข้อมูลเอง อยู่บนสุดในกล่องตัวเล่น */
  input?: React.ReactNode;
  /** ภาพอยู่บน โค้ดอยู่ล่างเต็มความกว้าง ใช้เมื่อ listing มีบรรทัดยาวหรือภาพกว้าง (B-tree, 2-3-4) */
  stacked?: boolean;
}

const typing = (t: EventTarget | null) => t instanceof HTMLElement && /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName);

// ถ้ามีตัวเล่นหลายตัวในหน้าเดียว ปุ่มลูกศรสั่งเฉพาะตัวที่ใกล้กลางจอที่สุด
function nearestToViewportCenter(me: HTMLElement | null) {
  if (!me) return false;
  const mid = window.innerHeight / 2;
  const dist = (el: Element) => { const r = el.getBoundingClientRect(); return r.top > mid ? r.top - mid : r.bottom < mid ? mid - r.bottom : 0; };
  const all = [...document.querySelectorAll("[data-code-player]")];
  return all.reduce((best, el) => (dist(el) < dist(best) ? el : best), all[0]) === me;
}

const MIN_CODE = 3 * 28 + 32; // อย่างน้อย 3 บรรทัด ภาพสูงแค่ไหนก็ยังเห็นบรรทัดปัจจุบันกับบรรทัดรอบ ๆ
// บรรทัดยาวตัดขึ้นบรรทัดใหม่โดยเยื้องเข้าไปลึกกว่าบรรทัดแรก 2 ตัวอักษร เลขบรรทัดอยู่บรรทัดแรกเสมอ
const hang = (text: string) => { const lead = text.length - text.trimStart().length + 2; return { paddingLeft: `${lead}ch`, textIndent: `-${lead}ch` }; };

const chipCls = { accent: "border-transparent bg-green text-on-shape", ok: "border-ok text-ok", plain: "border-hair" };

export function CodePlayer({ id, label, code, codeName, line, explain, total, k, setK, chip, counters, children, vars, input, stacked }: Props) {
  const root = useRef<HTMLElement>(null);
  const pre = useRef<HTMLPreElement>(null);
  const inputBox = useRef<HTMLDivElement>(null);
  const vizBox = useRef<HTMLDivElement>(null);
  const foot = useRef<HTMLDivElement>(null);
  const inView = useRef(false); // คีย์บอร์ดทำงานเฉพาะตอนตัวเล่นนี้อยู่ในจอ ไม่แย่ง Home/ลูกศรของส่วนอื่นในหน้า
  // แถบปุ่มติดขอบจอเฉพาะตอนตัวเล่นอยู่ในจอพอสมควร ไม่งั้นแถบของตัวเล่นที่ยังไม่ถึงจะบังเนื้อหา
  const [pinned, setPinned] = useState(false);
  const last = total - 1;

  const next = useCallback(() => setK((x) => Math.min(x + 1, last)), [setK, last]);
  const prev = useCallback(() => setK((x) => Math.max(x - 1, 0)), [setK]);
  const reset = useCallback(() => setK(() => 0), [setK]);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      const v = e.intersectionRect.height >= Math.min(320, e.boundingClientRect.height * 0.5);
      inView.current = v;
      setPinned(v);
    }, { threshold: Array.from({ length: 21 }, (_, x) => x / 20) });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (typing(e.target) || e.ctrlKey || e.metaKey || e.altKey || !inView.current || !nearestToViewportCenter(root.current)) return;
      if (e.key === "ArrowRight") next();
      else if (e.key === "ArrowLeft") prev();
      else if (e.key === "Home" || e.key === "r") reset();
      else return;
      e.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [next, prev, reset]);

  // กล่องเลื่อนให้บรรทัดปัจจุบันอยู่กลางกล่อง ปรับแค่ scrollTop ของกล่อง หน้าเว็บจึงไม่ขยับ
  const follow = useCallback((smooth: boolean) => {
    const box = pre.current;
    const cur = box?.querySelector<HTMLElement>("[aria-current]");
    if (!box || !cur || box.scrollHeight <= box.clientHeight) return;
    const top = cur.offsetTop - box.clientHeight / 2 + cur.offsetHeight / 2;
    box.scrollTo({ top, behavior: smooth && !window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "smooth" : "auto" });
  }, []);

  // ความสูงกล่องโค้ด = ที่ว่างที่เหลือในจอ เมื่อขอบบนกล่องอยู่บนสุดของจอ ต้องเห็นภาพ บรรทัดปัจจุบัน คำอธิบาย และปุ่มพร้อมกัน
  // ตั้งที่ DOM ตรง ๆ ใน ResizeObserver ซึ่งทำงานก่อนวาดจอ กล่องจึงไม่สูงเกินจอแม้แค่เฟรมเดียว
  useEffect(() => {
    const fit = () => {
      const side = !stacked && window.matchMedia("(min-width: 1024px)").matches;
      const h = (r: React.RefObject<HTMLElement | null>) => r.current?.offsetHeight ?? 0;
      const max = Math.max(MIN_CODE, window.innerHeight - h(inputBox) - h(foot) - (side ? 0 : h(vizBox)) - 2);
      if (pre.current && pre.current.style.maxHeight !== `${max}px`) { pre.current.style.maxHeight = `${max}px`; follow(false); }
    };
    fit();
    const ro = new ResizeObserver(fit);
    for (const r of [inputBox, vizBox, foot]) if (r.current) ro.observe(r.current);
    window.addEventListener("resize", fit);
    return () => { ro.disconnect(); window.removeEventListener("resize", fit); };
  }, [stacked, follow]);

  useEffect(() => follow(true), [line, codeName, follow]);

  const done = k >= last;
  const lineText = line === 0 ? `${codeName} (หัวฟังก์ชัน)` : `บรรทัด ${line}: ${code[line]?.trim()}`;

  return (
    <section ref={root} data-code-player id={id} aria-label={label} className="card mt-6 scroll-mt-2 [overflow:clip]">
      {input && <div ref={inputBox} className="border-b border-hair px-5 py-4">{input}</div>}

      <div className={`grid grid-cols-[minmax(0,1fr)] ${stacked ? "" : "lg:grid-cols-[fit-content(62%)_minmax(0,1fr)]"}`}>
        <pre ref={pre} lang="en" aria-label={`pseudocode ${codeName}`} className={`relative max-h-[32rem] overflow-y-auto overflow-x-hidden py-4 font-mono text-sm leading-7 ${stacked ? "order-2 border-t border-hair" : "order-2 border-t border-hair lg:order-1 lg:border-t-0"}`}>
          {code.map((text, n) => (
            <div key={n} aria-current={n === line ? "step" : undefined} className={`flex items-start pr-5 ${n === line ? "bg-green-soft font-semibold" : ""} ${text.trimStart().startsWith("//") ? "text-ink-soft" : ""}`}>
              <span aria-hidden className="w-11 shrink-0 select-none pr-3 text-right text-ink-soft">{n === 0 ? "" : n}</span>
              <code className="min-w-0 whitespace-pre-wrap [overflow-wrap:anywhere]" style={hang(text)}>{text}</code>
            </div>
          ))}
        </pre>

        <div ref={vizBox} data-player-viz className={`min-w-0 p-5 ${stacked ? "order-1" : "order-1 lg:order-2 lg:border-l lg:border-hair"}`}>
          <span className={`mb-3 inline-flex items-center gap-1.5 rounded-full border px-3 py-0.5 text-sm font-semibold ${chipCls[chip.tone ?? "plain"]}`}>
            <span aria-hidden>{chip.icon}</span>{chip.label}
          </span>
          {children}
          {vars && <div lang="en" className="mt-3 font-mono text-sm text-ink-soft">{vars}</div>}
        </div>
      </div>

      <div ref={foot} data-player-foot className={`${pinned ? "sticky bottom-0 z-20" : ""} border-t border-hair bg-card px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-4`}>
        <ProgressLine value={Math.min(k, last)} max={last} label="step ที่ดูอยู่" />
        <div className="mt-3 flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="min-w-0 flex-1">
            <div aria-live="polite" aria-atomic className="h-[4.5rem] overflow-y-auto leading-snug">
              <p lang="en" className="truncate font-mono text-xs text-green-text lg:hidden">{lineText}</p>
              <p>{explain}</p>
            </div>
            <p className="mt-1 text-sm text-ink-soft">
              step {Math.min(k, last) + 1} จาก {total}
              {counters.map(([name, v]) => <span key={name}> · {name} <b className="font-mono font-semibold text-ink">{v}</b></span>)}
              <span className="hidden xl:inline"> · ใช้ลูกศรซ้าย/ขวาได้</span>
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <button onClick={reset} disabled={k === 0} className="btn flex-1 lg:flex-none">เริ่มใหม่</button>
            <button onClick={prev} disabled={k === 0} className="btn flex-1 lg:flex-none">ถอยหลัง</button>
            <button onClick={next} disabled={done} className="btn-primary flex-[1.4] lg:flex-none">เดินหน้า</button>
          </div>
        </div>
      </div>
    </section>
  );
}

/**
 * แถบใส่ค่าบนสุดของตัวเล่น (ภาพ 04): ช่องกรอก ปุ่มใช้ค่านี้ และ dropdown ตัวอย่างอยู่แถวเดียวกัน
 * ข้อจำกัด (hint) ขึ้นตอนโฟกัสช่องกรอกหรือตอนใส่ผิด preset = -1 คือกำลังเล่นค่าที่ผู้ใช้ใส่เอง
 */
export function PlayerForm({ id, onSubmit, presets, preset, onPick, hint, error, children }: {
  id: string; onSubmit: () => void; presets: { label: string }[]; preset: number; onPick: (i: number) => void;
  hint: React.ReactNode; error: React.ReactNode | null; children: React.ReactNode;
}) {
  return (
    <form id={`${id}-input`} onSubmit={(e) => { e.preventDefault(); onSubmit(); }} className="group scroll-mt-4">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        {children}
        <button className="btn">ใช้ค่านี้</button>
        <PresetSelect items={presets} value={preset} onPick={onPick} />
      </div>
      <p className={`mt-2 text-sm text-ink-soft ${error ? "" : "hidden group-has-[input:focus]:block"}`}>{hint}</p>
      {error && <div role="alert" className="mt-2 rounded-xl border border-bad p-3 text-bad"><span aria-hidden>✗ </span>{error}</div>}
    </form>
  );
}

/** ช่องกรอกแบบ label อยู่ซ้าย */
export function Field({ label, className = "", ...rest }: { label: React.ReactNode } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="flex items-center gap-2 font-display font-semibold">
      {label}
      <input autoComplete="off" spellCheck={false} {...rest} className={`field font-mono text-base font-normal ${className}`} />
    </label>
  );
}

/** ตัวอย่างของตัวเล่น เลือกแล้วเริ่มเล่นทันที value = -1 แสดงว่าใช้ค่าของฉันอยู่ */
export function PresetSelect({ items, value, onPick }: { items: { label: string }[]; value: number; onPick: (i: number) => void }) {
  return (
    <label className="ml-auto flex min-w-0 max-w-80 flex-1 basis-44 items-center justify-end gap-2 text-sm text-ink-soft">
      ตัวอย่าง
      <select value={value} onChange={(e) => onPick(Number(e.target.value))} className="field min-w-0 flex-1 font-semibold text-ink">
        {value === -1 && <option value={-1}>ค่าของฉัน</option>}
        {items.map((p, i) => <option key={p.label} value={i}>{p.label}</option>)}
      </select>
    </label>
  );
}
