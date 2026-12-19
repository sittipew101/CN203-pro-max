"use client";

import { useRef, useState, type PointerEvent } from "react";
import { progressActions } from "@/components/lesson/useProgress";
import { checkFill, type FillQuestion } from "@/lib/quiz/session";
import { motionReduced } from "@/lib/theme";
import { SubmitRow } from "./StageQuiz";

type From = { slot: number } | { bank: true };
type Drag = { chip: number; from: From; x: number; y: number; offX: number; offY: number; moved: boolean; over: number | null };
type Flying = { chip: number; dx: number; dy: number; left: number; top: number; key: number };

const chipCls = "grid h-[54px] w-[104px] place-items-center rounded-xl border border-hair bg-card font-mono text-xl font-bold";

/**
 * เติมคำ (ภาพ 05.2): ลากคำจากแถวล่างไปวางในช่อง คำลอยตามเมาส์ ช่องที่วางได้ไฮไลต์
 * วางผิดที่เด้งกลับ .28s, วางบนช่องที่มีคำแล้วสลับกัน, ลากคำในช่องกลับลงแถวล่างเพื่อเอาออก
 * ใช้คีย์บอร์ดได้: กดคำในแถวล่างเพื่อใส่ช่องว่างแรก กดคำในช่องเพื่อเอาออก
 */
export function FillStage({ q, onDone }: { q: FillQuestion; onDone: (ok: boolean) => void }) {
  const [placed, setPlaced] = useState<(number | null)[]>(() => q.answers.map(() => null));
  const [drag, setDrag] = useState<Drag | null>(null);
  const [flying, setFlying] = useState<Flying | null>(null);
  const [popped, setPopped] = useState<{ slot: number; n: number } | null>(null);
  const [result, setResult] = useState<{ ok: boolean; why: string } | null>(null);
  const clickGuard = useRef(false);
  const homes = useRef(new Map<string, HTMLElement>());

  const homeKey = (f: From, chip: number) => ("slot" in f ? `slot:${f.slot}` : `bank:${chip}`);
  const slotAt = (e: PointerEvent) => {
    const el = document.elementFromPoint(e.clientX, e.clientY);
    const slot = el?.closest<HTMLElement>("[data-slot]");
    return { slot: slot ? Number(slot.dataset.slot) : null, bank: !!el?.closest("[data-bank]") };
  };
  const inSlot = (chip: number) => placed.indexOf(chip);

  const down = (e: PointerEvent<HTMLElement>, chip: number, from: From) => {
    if (result || e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const r = e.currentTarget.getBoundingClientRect();
    setFlying(null);
    setDrag({ chip, from, x: e.clientX, y: e.clientY, offX: e.clientX - r.left, offY: e.clientY - r.top, moved: false, over: null });
  };
  const move = (e: PointerEvent) => {
    if (!drag) return;
    const moved = drag.moved || Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 5;
    setDrag({ ...drag, x: e.clientX, y: e.clientY, moved, over: moved ? slotAt(e).slot : null });
  };
  const flyHome = (d: Drag, home: From) => {
    if (motionReduced()) return;
    const el = homes.current.get(homeKey(home, d.chip));
    if (!el) return;
    const r = el.getBoundingClientRect();
    setFlying((x) => ({ chip: d.chip, left: r.left, top: r.top, dx: d.x - d.offX - r.left, dy: d.y - d.offY - r.top, key: (x?.key ?? 0) + 1 }));
  };
  const up = (e: PointerEvent, cancelled = false) => {
    if (!drag) return;
    setDrag(null);
    if (!drag.moved) return;
    clickGuard.current = true;
    const { slot, bank } = cancelled ? { slot: null, bank: false } : slotAt(e);
    const f = drag.from;
    if (slot !== null) {
      setPlaced((p) => {
        const next = [...p];
        if ("slot" in f) { next[f.slot] = p[slot]; next[slot] = drag.chip; }
        else next[slot] = drag.chip; // คำเดิมในช่องนั้น (ถ้ามี) กลับลงแถวล่าง
        return next;
      });
      setPopped((x) => ({ slot, n: (x?.n ?? 0) + 1 }));
    } else if ("slot" in f && bank) {
      setPlaced((p) => p.map((c, k) => (k === f.slot ? null : c)));
    } else {
      flyHome(drag, f); // วางผิดที่ เด้งกลับที่เดิม
    }
  };
  const click = (chip: number) => {
    if (clickGuard.current) { clickGuard.current = false; return; }
    if (result) return;
    const at = inSlot(chip);
    if (at >= 0) return setPlaced((p) => p.map((c, k) => (k === at ? null : c)));
    const empty = placed.indexOf(null);
    if (empty >= 0) { setPlaced((p) => p.map((c, k) => (k === empty ? chip : c))); setPopped((x) => ({ slot: empty, n: (x?.n ?? 0) + 1 })); }
  };
  const submit = () => {
    const res = checkFill(q, placed.map((c) => (c === null ? null : q.bank[c])));
    progressActions.record(q.id, q.skill, res.ok);
    setResult(res);
  };

  const hidden = (chip: number) => (drag?.moved && drag.chip === chip) || flying?.chip === chip;
  const chip = (c: number, from: From) => (
    <button
      type="button"
      ref={(el) => { if (el) homes.current.set(homeKey(from, c), el); }}
      onPointerDown={(e) => down(e, c, from)} onPointerMove={move} onPointerUp={(e) => up(e)} onPointerCancel={(e) => up(e, true)} onClick={() => click(c)}
      aria-label={"slot" in from ? `${q.bank[c]} ในช่องที่ ${from.slot + 1} (กดเพื่อเอาออก)` : `${q.bank[c]} (กดเพื่อใส่ช่องว่าง)`}
      className={`${chipCls} touch-none ${result ? "cursor-default" : "cursor-grab"} ${hidden(c) ? "invisible" : ""} ${"slot" in from ? "border-transparent bg-green-soft" : ""}`}
    >
      {q.bank[c]}
    </button>
  );

  return (
    <div className="select-none">
      <div className={`rounded-[20px] border border-hair bg-card px-8 py-7 ${result && !result.ok ? "anim-shake" : ""}`}>
        <pre lang="en" className="font-mono text-[19px] leading-[56px]">
          {q.lines.map((segs, li) => (
            <div key={li} className="whitespace-pre">
              {segs.map((x, k) => {
                if (typeof x === "string") return <span key={k}>{x}</span>;
                const c = placed[x.blank];
                const over = drag?.moved && drag.over === x.blank;
                const ok = result && q.bank[c ?? -1] === q.answers[x.blank];
                return (
                  <span
                    key={popped?.slot === x.blank ? `${k}:${popped.n}` : k} data-slot={x.blank}
                    className={`mx-0.5 inline-grid h-[54px] min-w-[104px] place-items-center rounded-xl border-2 border-dashed align-middle leading-none ${over ? "border-green-text bg-green-soft" : drag?.moved ? "border-green-text/70 bg-green-soft/50" : result ? (ok ? "border-ok" : "border-bad") : "border-green-text/60"} ${popped?.slot === x.blank ? "anim-drop" : ""}`}
                  >
                    {c !== null ? chip(c, { slot: x.blank }) : <span className="sr-only">ช่องที่ {x.blank + 1} ว่าง</span>}
                  </span>
                );
              })}
            </div>
          ))}
        </pre>
      </div>
      <div data-bank className="mt-6 flex justify-center gap-4 py-1">
        {q.bank.map((_, c) => (
          <span key={c} className="grid h-[54px] w-[104px] place-items-center rounded-xl bg-hair/50">
            {inSlot(c) < 0 && chip(c, { bank: true })}
          </span>
        ))}
      </div>
      {drag?.moved && (
        <div aria-hidden className={`${chipCls} pointer-events-none fixed z-50 -rotate-3 shadow-[0_14px_30px_-12px_var(--ink)]`} style={{ left: drag.x - drag.offX, top: drag.y - drag.offY }}>
          {q.bank[drag.chip]}
        </div>
      )}
      {flying && (
        <div
          key={flying.key} aria-hidden
          className={`${chipCls} pointer-events-none fixed z-50`}
          style={{ left: flying.left, top: flying.top }}
          ref={(el) => {
            if (!el || el.dataset.run) return;
            el.dataset.run = "1";
            el.animate([{ transform: `translate(${flying.dx}px, ${flying.dy}px) rotate(-3deg)` }, { transform: "none" }], { duration: 280, easing: "cubic-bezier(.2,1.3,.4,1)" }).onfinish = () => setFlying(null);
          }}
        >
          {q.bank[flying.chip]}
        </div>
      )}
      <SubmitRow ready={placed.every((c) => c !== null)} result={result} onSubmit={submit} onNext={() => onDone(result!.ok)} />
    </div>
  );
}
