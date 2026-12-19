"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import { progressActions } from "@/components/lesson/useProgress";
import { check, type MatchBigO, type Result } from "@/lib/quiz/heapQuiz";
import { motionReduced } from "@/lib/theme";
import { SubmitRow } from "./StageQuiz";

// ขนาดตายตัวตามภาพ 05.1 (เว็บใช้บนคอมเท่านั้น) ปลายเส้นจึงคำนวณจากตำแหน่งแถวได้เลย ไม่ต้องวัด DOM
const W = 880, BOX = 372, ROW = 80, GAP = 24;
const LX = BOX, RX = W - BOX;
const cy = (k: number) => k * (ROW + GAP) + ROW / 2;
const curve = (x1: number, y1: number, x2: number, y2: number) => `M${x1} ${y1}C${x1 + 70} ${y1} ${x2 - 70} ${y2} ${x2} ${y2}`;

type Drag = { from: number; x: number; y: number; moved: boolean; before: number | null };

/**
 * จับคู่ (ภาพ 05.1): กดค้างที่กล่องซ้ายแล้วลาก เส้นตามเมาส์ ปล่อยบนกล่องขวาแล้วดูดติด ปล่อยที่ว่างแล้วหดกลับ .24s
 * ลากเส้นเดิมไปที่อื่นหรือทิ้งที่ว่างเพื่อลบได้ ใช้คีย์บอร์ดได้ด้วย: เลือกกล่องซ้าย แล้วเลือกกล่องขวา
 */
export function MatchStage({ q, onDone }: { q: MatchBigO; onDone: (ok: boolean) => void }) {
  const [pairs, setPairs] = useState<(number | null)[]>(() => q.left.map(() => null));
  const [drag, setDrag] = useState<Drag | null>(null);
  const [hover, setHover] = useState<number | null>(null);
  const [shrink, setShrink] = useState<{ from: number; x: number; y: number } | null>(null);
  const [selected, setSelected] = useState<number | null>(null);
  const [result, setResult] = useState<Result | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const raf = useRef(0);
  const clickGuard = useRef(false);
  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  const H = Math.max(q.left.length, q.right.length) * (ROW + GAP) - GAP;
  const local = (e: PointerEvent) => { const r = box.current!.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  const rightAt = (e: PointerEvent) => {
    const el = document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>("[data-right]");
    return el ? Number(el.dataset.right) : null;
  };

  const shrinkBack = (from: number, x: number, y: number) => {
    if (motionReduced()) return;
    const t0 = performance.now();
    const step = (t: number) => {
      const p = Math.min(1, (t - t0) / 240);
      const e = 1 - (1 - p) ** 3; // ease-out
      if (p >= 1) return setShrink(null);
      setShrink({ from, x: x + (LX - x) * e, y: y + (cy(from) - y) * e });
      raf.current = requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
  };

  const down = (e: PointerEvent<HTMLButtonElement>, k: number) => {
    if (result || e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    cancelAnimationFrame(raf.current);
    setShrink(null);
    setDrag({ from: k, ...local(e), moved: false, before: pairs[k] });
  };
  const move = (e: PointerEvent) => {
    if (!drag) return;
    const p = local(e);
    const moved = drag.moved || Math.hypot(p.x - LX, p.y - cy(drag.from)) > 6;
    if (moved && !drag.moved) setPairs((ps) => ps.map((v, k) => (k === drag.from ? null : v)));
    setDrag({ ...drag, ...p, moved });
    setHover(moved ? rightAt(e) : null);
  };
  const up = (e: PointerEvent, cancelled = false) => {
    if (!drag) return;
    setDrag(null);
    setHover(null);
    if (!drag.moved) return; // แค่คลิก ให้ onClick จัดการ
    clickGuard.current = true;
    const r = cancelled ? null : rightAt(e);
    if (r !== null) setPairs((ps) => ps.map((v, k) => (k === drag.from ? r : v)));
    else if (cancelled) setPairs((ps) => ps.map((v, k) => (k === drag.from ? drag.before : v)));
    else shrinkBack(drag.from, drag.x, drag.y);
  };
  const clickLeft = (k: number) => {
    if (clickGuard.current) { clickGuard.current = false; return; }
    if (result) return;
    if (pairs[k] !== null) setPairs((ps) => ps.map((v, x) => (x === k ? null : v)));
    setSelected((s) => (s === k ? null : k));
  };
  const clickRight = (r: number) => {
    if (result || selected === null) return;
    setPairs((ps) => ps.map((v, k) => (k === selected ? r : v)));
    setSelected(null);
  };
  const submit = () => {
    const res = check(q, { pairs: pairs.map((v) => v ?? -1) });
    progressActions.record(q.id, q.skill, res.ok);
    setResult(res);
  };

  const lineColor = (k: number) => (!result ? "var(--ink)" : pairs[k] === q.answer[k] ? "var(--green-text)" : "var(--pink-text)");
  const used = new Set(pairs.filter((v) => v !== null));

  return (
    <div>
      <div ref={box} onPointerMove={move} className={`relative mx-auto select-none ${result && !result.ok ? "anim-shake" : ""}`} style={{ width: W, height: H }}>
        <svg aria-hidden className="pointer-events-none absolute inset-0 overflow-visible" width={W} height={H}>
          {pairs.map((r, k) => r !== null && <path key={k} d={curve(LX, cy(k), RX, cy(r))} fill="none" stroke={lineColor(k)} strokeWidth="3" strokeLinecap="round" />)}
          {drag?.moved && <path d={curve(LX, cy(drag.from), drag.x, drag.y)} fill="none" stroke="var(--green-text)" strokeWidth="3" strokeLinecap="round" />}
          {shrink && <path d={curve(LX, cy(shrink.from), shrink.x, shrink.y)} fill="none" stroke="var(--green-text)" strokeWidth="3" strokeLinecap="round" />}
        </svg>
        {q.left.map((text, k) => {
          const on = pairs[k] !== null || drag?.from === k || selected === k;
          return (
            <button
              key={k} type="button"
              onPointerDown={(e) => down(e, k)} onPointerUp={(e) => up(e)} onPointerCancel={(e) => up(e, true)} onClick={() => clickLeft(k)}
              aria-pressed={selected === k}
              aria-label={`${text}${pairs[k] !== null ? ` จับคู่กับ ${q.right[pairs[k]!]}` : ""}`}
              className={`absolute left-0 flex touch-none items-center rounded-[20px] border bg-card px-6 text-left font-display text-[19px] font-semibold ${selected === k ? "border-green-text" : "border-hair"} ${result ? "cursor-default" : "cursor-grab active:cursor-grabbing"}`}
              style={{ top: cy(k) - ROW / 2, width: BOX, height: ROW }}
            >
              <span lang="en">{text}</span>
              <span aria-hidden className={`absolute -right-[11px] top-1/2 size-[22px] -translate-y-1/2 rounded-full border-[2.5px] border-green-text ${on ? "bg-green-text" : "bg-paper"}`} />
            </button>
          );
        })}
        {q.right.map((text, r) => (
          <button
            key={r} type="button" data-right={r} onClick={() => clickRight(r)}
            aria-label={selected !== null ? `จับคู่ ${q.left[selected]} กับ ${text}` : text}
            className={`absolute flex items-center rounded-[20px] border bg-card pl-10 font-mono text-xl font-bold ${hover === r ? "border-green-text bg-green-soft" : "border-hair"}`}
            style={{ left: RX, top: cy(r) - ROW / 2, width: BOX, height: ROW }}
          >
            {text}
            <span aria-hidden className={`absolute -left-[11px] top-1/2 size-[22px] -translate-y-1/2 rounded-full border-[2.5px] border-green-text ${used.has(r) || hover === r ? "bg-green-text" : "bg-paper"}`} />
          </button>
        ))}
      </div>
      <SubmitRow ready={pairs.every((v) => v !== null)} result={result} onSubmit={submit} onNext={() => onDone(result!.ok)} />
    </div>
  );
}
