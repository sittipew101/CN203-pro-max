"use client";

import { useState } from "react";
import { makeQuestion, SKILL_KINDS, SKILL_LABEL, type QuizKind } from "@/lib/quiz/heapQuiz";
import { useProgress } from "@/components/lesson/useProgress";
import { Flashcards } from "./Flashcards";
import { QuestionView } from "./Questions";

type Mode = QuizKind | "cards";
const MODE_LABEL: Record<Mode, string> = {
  cards: "แฟลชการ์ด",
  "match-bigo": "เชื่อมเส้น big-O",
  "predict-next": "ทายบรรทัดถัดไป",
  "spot-error": "จับผิดภาพ",
  "order-lines": "เรียงบรรทัดโค้ด",
  "missing-line": "เติมบรรทัดที่หาย",
  "do-it": "ลงมือสลับเอง",
  "build-table": "เติมตาราง buildMaxHeap",
  "exam-calc": "นับและผลลัพธ์",
  "exam-leaf": "แนวกลางภาค 2/2565 ข้อ 1",
  "reverse-insert": "ถามย้อนจากผลลัพธ์",
};
const levels: { id: string; label: string; modes: Mode[] }[] = [
  { id: "warm", label: "อุ่นเครื่อง", modes: ["cards", "match-bigo"] },
  { id: "understand", label: "เข้าใจ", modes: ["predict-next", "spot-error", "order-lines", "missing-line"] },
  { id: "do", label: "ลงมือทำ", modes: ["do-it", "build-table"] },
  { id: "exam", label: "ระดับสอบ", modes: ["exam-calc", "exam-leaf", "reverse-insert"] },
];
const fresh = () => Math.floor(Math.random() * 1_000_000) + 1;

export function Quiz() {
  const [level, setLevel] = useState("warm");
  const [mode, setMode] = useState<Mode>("cards");
  // seed สุ่มเฉพาะฝั่ง client (หลัง ready) server จึง render แค่ช่องว่าง ไม่เกิด hydration mismatch
  const [seed, setSeed] = useState<number | null>(null);
  const [answered, setAnswered] = useState(false);
  const { ready, progress } = useProgress();
  const weak = progress.weakest(3).filter((s) => SKILL_KINDS[s]);

  const L = levels.find((l) => l.id === level)!;
  const go = (m: Mode) => { setMode(m); setSeed(fresh()); setAnswered(false); };
  const pickLevel = (id: string) => { setLevel(id); go(levels.find((l) => l.id === id)!.modes[0]); };
  const repair = () => {
    const kinds = SKILL_KINDS[weak[0]];
    if (kinds.length === 0) { setLevel("warm"); return go("cards"); }
    const k = kinds[Math.floor(Math.random() * kinds.length)];
    setLevel(levels.find((l) => l.modes.includes(k))!.id);
    go(k);
  };
  const s = seed ?? (ready ? fresh() : null);
  if (seed === null && s !== null) setSeed(s); // ครั้งแรกบน client: จำ seed ที่สุ่มได้ (setState ระหว่าง render ได้ตามแนวทางของ React)

  return (
    <div>
      <div role="tablist" aria-label="ระดับควิซ" className="flex flex-wrap gap-2">
        {levels.map((l) => (
          <button key={l.id} role="tab" aria-selected={l.id === level} onClick={() => pickLevel(l.id)} className={`min-h-11 rounded-xl border-[1.5px] px-4 font-semibold ${l.id === level ? "border-on-accent bg-accent text-on-accent" : "border-line bg-card"}`}>{l.label}</button>
        ))}
      </div>
      <div className="mt-4 rounded-2xl border-[1.5px] border-line bg-card p-4">
        <div className="mb-4 flex flex-wrap gap-2 text-sm">
          {L.modes.map((m) => <button key={m} onClick={() => go(m)} aria-pressed={m === mode} className={`min-h-11 rounded-lg border-[1.5px] px-3 ${m === mode ? "border-line bg-accent-soft font-bold" : "border-faint"}`}>{MODE_LABEL[m]}</button>)}
        </div>
        {mode === "cards" ? <Flashcards /> : s === null ? <p className="text-ink-soft">กำลังสุ่มโจทย์</p> : (
          <>
            <QuestionView q={makeQuestion(mode, s)} onAnswered={() => setAnswered(true)} />
            <button onClick={() => go(mode)} className={`mt-4 min-h-11 rounded-xl border-[1.5px] px-4 font-semibold ${answered ? "border-on-accent bg-accent text-on-accent" : "border-line"}`}>{answered ? "ข้อต่อไป" : "ข้ามไปข้อใหม่"}</button>
          </>
        )}
      </div>
      <div className="mt-4 rounded-2xl border-[1.5px] border-line p-4">
        <p className="font-semibold">ซ่อมจุดที่พลาด</p>
        {weak.length === 0 ? <p className="mt-1 text-ink-soft">ยังไม่มีจุดที่ต้องซ่อม ตอบผิดข้อไหน ทักษะนั้นจะขึ้นตรงนี้ และหายไปเมื่อตอบถูกติดกันสองข้อ</p> : (
          <>
            <p className="mt-1">พลาดบ่อยที่สุด: {weak.map((x) => SKILL_LABEL[x] ?? x).join(", ")}</p>
            <button onClick={repair} className="mt-2 min-h-11 rounded-xl border-[1.5px] border-on-accent bg-accent px-4 font-semibold text-on-accent">ทำโจทย์ใหม่ของเรื่องนี้</button>
          </>
        )}
      </div>
    </div>
  );
}
