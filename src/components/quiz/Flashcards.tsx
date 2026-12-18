"use client";

import { useState } from "react";
import type { Card } from "@/content/cards";
import { progressActions } from "@/components/lesson/useProgress";

export function Flashcards({ cards, skill }: { cards: Card[]; skill: string }) {
  const [k, setK] = useState(0);
  const [show, setShow] = useState(false);
  const [marked, setMarked] = useState<Record<string, boolean>>({});
  const card = cards[k % cards.length];
  const mark = (ok: boolean) => {
    setMarked((m) => ({ ...m, [card.id]: ok }));
    progressActions.record(`card:${card.id}`, skill, ok);
    setShow(false);
    setK((x) => x + 1);
  };
  return (
    <div>
      <p className="text-sm text-ink-soft">การ์ด {(k % cards.length) + 1} จาก {cards.length} · ตอบในใจก่อน แล้วค่อยเปิดดู</p>
      <div className="mt-2 min-h-40 rounded-2xl border-[1.5px] border-line bg-card p-5">
        <p className="text-lg font-semibold">{card.q}</p>
        {show && <p className="mt-3 border-t border-faint pt-3">{card.a}</p>}
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        {!show ? (
          <button onClick={() => setShow(true)} className="min-h-12 rounded-xl border-[1.5px] border-on-accent bg-accent px-6 font-semibold text-on-accent">ดูคำตอบ</button>
        ) : (
          <>
            <button onClick={() => mark(true)} className="min-h-12 rounded-xl border-[1.5px] border-ok px-5 font-semibold text-ok"><span aria-hidden>✓ </span>ตอบได้</button>
            <button onClick={() => mark(false)} className="min-h-12 rounded-xl border-[1.5px] border-bad px-5 font-semibold text-bad"><span aria-hidden>✗ </span>ยังไม่ได้</button>
          </>
        )}
      </div>
      {Object.keys(marked).length > 0 && <p className="mt-2 text-sm text-ink-soft">รอบนี้ตอบได้ {Object.values(marked).filter(Boolean).length} จาก {Object.keys(marked).length} ใบ</p>}
    </div>
  );
}
