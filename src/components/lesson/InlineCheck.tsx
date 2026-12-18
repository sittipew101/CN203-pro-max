"use client";

import { useState } from "react";
import { progressActions } from "./useProgress";

interface Option { text: string; ok: boolean; why: string }

/** คำถามแทรกระหว่างบท ตอบแล้วบอกเหตุผลทุกตัวเลือก และนับเป็นความแม่นของทักษะ `skill` (ค่าตั้งต้น heap-concepts) */
export function InlineCheck({ id, q, options, skill = "heap-concepts" }: { id: string; q: string; options: Option[]; skill?: string }) {
  const [picked, setPicked] = useState<number | null>(null);
  const chosen = picked === null ? null : options[picked];
  return (
    <div className="my-6 rounded-2xl border-[1.5px] border-line bg-card p-4">
      <p className="font-semibold">ลองตอบดู: {q}</p>
      <div className="mt-3 flex flex-col gap-2">
        {options.map((o, k) => (
          <button key={k} disabled={picked !== null} onClick={() => { setPicked(k); progressActions.record(`inline:${id}`, skill, o.ok); }} className={`min-h-11 rounded-xl border-[1.5px] px-3 text-left ${picked === k ? (o.ok ? "border-ok" : "border-bad") : "border-line"} enabled:hover:bg-accent-soft`}>
            {picked === k && <span aria-hidden>{o.ok ? "✓ " : "✗ "}</span>}{o.text}
          </button>
        ))}
      </div>
      {chosen && <p role="status" className={`mt-3 ${chosen.ok ? "text-ok" : "text-bad"}`}><b>{chosen.ok ? "ถูก" : "ยังไม่ใช่"}</b> {chosen.why}</p>}
    </div>
  );
}
