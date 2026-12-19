"use client";

import { useState } from "react";
import type { Card } from "@/content/cards";
import { progressActions } from "@/components/lesson/useProgress";
import { answerCard, currentCard, deckDone, newDeck, type Deck, type StageSpec } from "@/lib/quiz/session";

/**
 * ด่านแฟลชการ์ด (ภาพ 05): พลิกดูแล้วกด "จำได้แล้ว" หรือ "ยังจำไม่ได้" ใบที่ยังจำไม่ได้วนกลับมาใหม่จนจำได้ครบ
 * ผ่านด่านเมื่อจำได้ทุกใบตั้งแต่เห็นครั้งแรก ไม่แสดงเลขรอบ
 */
export function FlashDeck({ spec, deck, cards, skill, onDeck, onDone }: {
  spec: StageSpec; deck: Deck | null; cards: Card[]; skill: string; onDeck: (d: Deck) => void; onDone: (ok: boolean) => void;
}) {
  const d = deck ?? newDeck(spec.cards ?? [], spec.seed);
  const id = currentCard(d);
  const card = cards.find((c) => c.id === id);
  if (!card) return null;
  const answer = (remembered: boolean) => {
    if (d.pass === 0) progressActions.record(`card:${card.id}`, skill, remembered);
    const next = answerCard(d, remembered);
    if (deckDone(next)) onDone(next.pass === 0);
    else onDeck(next);
  };
  return (
    <div>
      <FlipCard key={`${d.pass}:${d.pos}`} card={card} onAnswer={answer} />
      <p className="mt-4 text-center text-base text-ink-soft">จำได้แล้ว {d.known.length} จาก {spec.cards?.length ?? 0} ใบ</p>
    </div>
  );
}

const face = "absolute inset-0 flex items-center justify-center rounded-[20px] border border-hair bg-card px-12 text-center [backface-visibility:hidden]";

/** พลิก 3D รอบแกน Y .6s คลิกอีกครั้งพลิกกลับ ใบใหม่เลื่อนเข้า .34s (ลดการเคลื่อนไหว: เปลี่ยนหน้าทันที) */
function FlipCard({ card, onAnswer }: { card: Card; onAnswer: (remembered: boolean) => void }) {
  const [flipped, setFlipped] = useState(false);
  return (
    <div className="anim-card-in">
      <div className="mx-auto w-[640px] [perspective:1800px]">
        <button
          type="button"
          onClick={() => setFlipped((f) => !f)}
          aria-label={flipped ? `คำตอบ: ${card.a} (คลิกเพื่อพลิกกลับ)` : `คำถาม: ${card.q} (คลิกเพื่อพลิกดูคำตอบ)`}
          className="relative block h-[300px] w-full cursor-pointer rounded-[20px] transition-transform duration-[600ms] ease-[cubic-bezier(.3,.9,.3,1)] [transform-style:preserve-3d] focus-visible:outline-offset-4"
          style={{ transform: flipped ? "rotateY(180deg)" : "rotateY(0deg)" }}
        >
          <span aria-hidden className={`${face} font-display text-[26px] font-semibold leading-snug`}>{card.q}</span>
          <span aria-hidden className={`${face} text-lg leading-relaxed [transform:rotateY(180deg)]`}>{card.a}</span>
        </button>
      </div>
      <div className="mt-6 flex h-12 justify-center gap-3">
        {flipped ? (
          <>
            <button onClick={() => onAnswer(false)} className="btn">ยังจำไม่ได้</button>
            <button onClick={() => onAnswer(true)} className="btn-primary">จำได้แล้ว</button>
          </>
        ) : (
          <p className="self-center text-base text-ink-soft">คลิกการ์ดเพื่อพลิกดูคำตอบ</p>
        )}
      </div>
    </div>
  );
}
