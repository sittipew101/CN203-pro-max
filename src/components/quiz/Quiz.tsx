"use client";

import { useState } from "react";
import { makeQuestion, SKILL_KINDS, SKILL_LABEL, type QuizKind } from "@/lib/quiz/heapQuiz";
import { useProgress } from "@/components/lesson/useProgress";
import { Flashcards } from "./Flashcards";
import { QuestionView } from "./Questions";

const levels = [
  { id: "warm", label: "อุ่นเครื่อง", kinds: [] as QuizKind[] },
  { id: "understand", label: "เข้าใจ", kinds: ["predict-next", "spot-error"] as QuizKind[] },
  { id: "do", label: "ลงมือทำ", kinds: ["do-it"] as QuizKind[] },
  { id: "exam", label: "ระดับสอบ", kinds: ["exam-calc"] as QuizKind[] },
];
const fresh = () => Math.floor(Math.random() * 1_000_000) + 1;

export function Quiz() {
  const [level, setLevel] = useState("warm");
  const [seed, setSeed] = useState(1); // ข้อแรกใช้ seed คงที่ ให้ SSR กับ client ตรงกัน ข้อต่อไปสุ่มใหม่
  const [kind, setKind] = useState<QuizKind | null>(null);
  const [answered, setAnswered] = useState(false);
  const { progress } = useProgress();
  const weak = progress.weakest(3).filter((s) => SKILL_KINDS[s]);

  const L = levels.find((l) => l.id === level)!;
  const active = L.kinds.length ? (kind && L.kinds.includes(kind) ? kind : L.kinds[0]) : null;

  const go = (k: QuizKind | null, s = fresh()) => { setKind(k); setSeed(s); setAnswered(false); };
  const repair = () => {
    const skill = weak[0];
    const kinds = SKILL_KINDS[skill];
    if (kinds.length === 0) { setLevel("warm"); return go(null, 1); }
    const k = kinds[Math.floor(Math.random() * kinds.length)];
    setLevel(levels.find((l) => l.kinds.includes(k))!.id);
    go(k);
  };

  return (
    <div>
      <div role="tablist" aria-label="ระดับควิซ" className="flex flex-wrap gap-2">
        {levels.map((l) => (
          <button key={l.id} role="tab" aria-selected={l.id === level} onClick={() => { setLevel(l.id); go(null, 1); }} className={`min-h-11 rounded-xl border-[1.5px] px-4 font-semibold ${l.id === level ? "border-on-accent bg-accent text-on-accent" : "border-line bg-card"}`}>{l.label}</button>
        ))}
      </div>
      <div className="mt-4 rounded-2xl border-[1.5px] border-line bg-card p-4">
        {active === null ? <Flashcards /> : (
          <>
            {L.kinds.length > 1 && (
              <div className="mb-3 flex gap-2 text-sm">
                {L.kinds.map((k) => <button key={k} onClick={() => go(k, 1)} aria-pressed={k === active} className={`min-h-11 rounded-lg border-[1.5px] px-3 ${k === active ? "border-line bg-accent-soft font-bold" : "border-faint"}`}>{k === "predict-next" ? "ทายบรรทัดถัดไป" : "จับผิดภาพ"}</button>)}
              </div>
            )}
            <QuestionView q={makeQuestion(active, seed)} onAnswered={() => setAnswered(true)} />
            <button onClick={() => go(active)} className={`mt-4 min-h-11 rounded-xl border-[1.5px] px-4 font-semibold ${answered ? "border-on-accent bg-accent text-on-accent" : "border-line"}`}>{answered ? "ข้อต่อไป" : "ข้ามไปข้อใหม่"}</button>
          </>
        )}
      </div>
      <div className="mt-4 rounded-2xl border-[1.5px] border-line p-4">
        <p className="font-semibold">ซ่อมจุดที่พลาด</p>
        {weak.length === 0 ? <p className="mt-1 text-ink-soft">ยังไม่มีจุดที่พลาด ทำควิซไปก่อน ถ้าตอบผิดข้อไหน ทักษะนั้นจะขึ้นตรงนี้</p> : (
          <>
            <p className="mt-1">พลาดบ่อยที่สุด: {weak.map((s) => SKILL_LABEL[s] ?? s).join(", ")}</p>
            <button onClick={repair} className="mt-2 min-h-11 rounded-xl border-[1.5px] border-on-accent bg-accent px-4 font-semibold text-on-accent">ทำโจทย์ใหม่ของเรื่องนี้</button>
          </>
        )}
      </div>
    </div>
  );
}
