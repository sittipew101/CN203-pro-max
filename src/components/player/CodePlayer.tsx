"use client";

import { useCallback, useEffect, useRef, useState } from "react";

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
  /** ฟอร์มใส่ข้อมูลเอง อยู่ใต้ตัวเล่น */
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

const chipCls = { accent: "border-on-accent bg-accent text-on-accent", ok: "border-ok text-ok", plain: "border-line" };

export function CodePlayer({ id, label, code, codeName, line, explain, total, k, setK, chip, counters, children, vars, input, stacked }: Props) {
  const root = useRef<HTMLElement>(null);
  const pre = useRef<HTMLPreElement>(null);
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

  // กล่องโค้ดเลื่อนตามบรรทัดปัจจุบันเอง ปรับแค่ scrollTop ของกล่อง หน้าเว็บจึงไม่ขยับ
  useEffect(() => {
    const box = pre.current;
    const cur = box?.querySelector<HTMLElement>("[aria-current]");
    if (!box || !cur || box.scrollHeight <= box.clientHeight) return;
    const top = cur.offsetTop - box.clientHeight / 2 + cur.offsetHeight / 2;
    box.scrollTo({ top, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }, [line, codeName]);

  const done = k >= last;
  const lineText = line === 0 ? `${codeName} (หัวฟังก์ชัน)` : `บรรทัด ${line}: ${code[line]?.trim()}`;

  return (
    <section ref={root} data-code-player id={id} aria-label={label} className="mt-6 flex scroll-mt-2 flex-col">
      <div className={`grid grid-cols-[minmax(0,1fr)] gap-4 ${stacked ? "" : "lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-5"}`}>
        <div className={stacked ? "order-2" : "order-2 lg:order-1"}>
          <pre ref={pre} lang="en" aria-label={`pseudocode ${codeName}`} className="relative max-h-[28rem] overflow-auto card py-2 font-mono text-[13px] leading-7 sm:text-sm">
            {code.map((text, n) => (
              <div key={n} aria-current={n === line ? "step" : undefined} className={`flex border-l-4 pr-4 ${n === line ? "border-accent bg-accent-soft font-bold" : "border-transparent"} ${text.trimStart().startsWith("//") ? "text-ink-soft" : ""}`}>
                <span aria-hidden className="w-9 shrink-0 select-none pr-3 text-right text-ink-soft">{n === 0 ? "" : n}</span>
                <code className="whitespace-pre">{text}</code>
              </div>
            ))}
          </pre>
        </div>

        <div className={stacked ? "order-1 min-w-0" : "order-1 min-w-0 lg:order-2"}>
          <div className="card p-3 sm:p-4">
            <div className="mb-2 flex flex-wrap items-center gap-x-3 gap-y-1">
              <span className={`inline-flex items-center gap-1.5 rounded-full border-[1.5px] px-3 py-0.5 text-sm font-bold ${chipCls[chip.tone ?? "plain"]}`}>
                <span aria-hidden>{chip.icon}</span>{chip.label}
              </span>
              <dl className="flex flex-wrap gap-x-3 text-sm">
                {counters.map(([name, v]) => (
                  <div key={name} className="flex items-baseline gap-1"><dt className="text-ink-soft">{name}</dt><dd className="font-mono font-bold">{v}</dd></div>
                ))}
              </dl>
            </div>
            {children}
          </div>
          {vars && <div lang="en" className="mt-2 font-mono text-sm text-ink-soft">{vars}</div>}
        </div>
      </div>

      <div className={`${pinned ? "sticky bottom-0 z-20" : ""} order-2 -mx-[var(--gutter)] mt-4 border-t-[length:var(--card-border)] border-line bg-paper px-[var(--gutter)] pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-2`}>
        <div className="col-wide flex flex-col gap-2 lg:flex-row lg:items-center">
          <div aria-live="polite" aria-atomic className="h-[4.75rem] min-w-0 flex-1 overflow-y-auto rounded-xl bg-card px-3 py-1.5 text-sm leading-snug lg:h-14 lg:text-base">
            <p lang="en" className="truncate font-mono text-xs text-accent-text lg:hidden">{lineText}</p>
            <p>{explain}</p>
          </div>
          <div className="flex items-center gap-2 lg:w-[26rem]">
            <button onClick={prev} disabled={k === 0} className="min-h-12 flex-1 rounded-xl border-[1.5px] border-line bg-card font-semibold disabled:opacity-40"><span aria-hidden>← </span>ถอยหลัง</button>
            <button onClick={next} disabled={done} className="min-h-12 flex-[1.6] rounded-xl border-[1.5px] border-on-accent bg-accent font-bold text-on-accent hover:brightness-105 disabled:opacity-40">เดินหน้า<span aria-hidden> →</span></button>
            <button onClick={reset} disabled={k === 0} className="min-h-12 flex-1 rounded-xl border-[1.5px] border-line bg-card font-semibold disabled:opacity-40">เริ่มใหม่</button>
          </div>
        </div>
        <p className="mt-1 text-center text-xs text-ink-soft">step {Math.min(k, last) + 1} จาก {total}<span className="hidden sm:inline"> · ลูกศรซ้าย/ขวา, Home หรือ r เพื่อเริ่มใหม่</span></p>
      </div>

      {input && <div className="order-3 mt-4">{input}</div>}
    </section>
  );
}
