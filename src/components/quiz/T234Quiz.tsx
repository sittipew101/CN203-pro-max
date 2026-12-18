"use client";

import { t234Cards } from "@/content/t234Cards";
import { makeQuestion, SKILL_KINDS, SKILL_LABEL, type T234Kind } from "@/lib/quiz/t234Quiz";
import { Flashcards } from "./Flashcards";
import { Quiz, type QuizConfig } from "./Quiz";
import { T234QuestionView } from "./T234Questions";

const config: QuizConfig = {
  levels: [
    { id: "warm", label: "อุ่นเครื่อง", modes: ["cards", "is-valid", "split-key"] },
    { id: "understand", label: "เข้าใจ", modes: ["which-op", "spot-error", "order-lines"] },
    { id: "do", label: "ลงมือทำ", modes: ["do-it", "build-table"] },
    { id: "exam", label: "ระดับสอบ", modes: ["exam-final", "exam-count", "exam-nh"] },
  ],
  modeLabel: {
    cards: "แฟลชการ์ด", "is-valid": "ใช่ 2-3-4 tree ไหม", "split-key": "key ไหนขึ้นตอน split", "which-op": "transfer หรือ fusion", "spot-error": "จับผิดผลลัพธ์", "order-lines": "เรียงขั้นตอน",
    "do-it": "ทำ insert/delete เอง", "build-table": "เติมตารางทีละ insert", "exam-final": "แนว Hw04: วาดผลลัพธ์ (preorder)", "exam-count": "แนวข้อสอบ: นับ split/transfer/fusion", "exam-nh": "แนว Hw04-05: ความสูงและจำนวน key",
  },
  skillPrefix: "t234",
  skillKinds: SKILL_KINDS,
  skillLabel: SKILL_LABEL,
  Cards: () => <Flashcards cards={t234Cards} skill="t234-concepts" />,
  Question: ({ kind, seed, onAnswered }) => <T234QuestionView q={makeQuestion(kind as T234Kind, seed)} onAnswered={onAnswered} />,
};

export const T234Quiz = () => <Quiz config={config} />;
