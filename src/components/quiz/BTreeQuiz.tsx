"use client";

import { btreeCards } from "@/content/btreeCards";
import { makeQuestion, SKILL_KINDS, SKILL_LABEL, type BKind } from "@/lib/quiz/btreeQuiz";
import { BTreeQuestionView } from "./BTreeQuestions";
import { Flashcards } from "./Flashcards";
import { Quiz, type QuizConfig } from "./Quiz";

const config: QuizConfig = {
  levels: [
    { id: "warm", label: "อุ่นเครื่อง", modes: ["cards", "is-valid", "split-key"] },
    { id: "understand", label: "เข้าใจ", modes: ["which-case", "spot-error", "order-lines"] },
    { id: "do", label: "ลงมือทำ", modes: ["do-it", "build-table"] },
    { id: "exam", label: "ระดับสอบ", modes: ["exam-final", "exam-count", "exam-nh", "exam-order"] },
  ],
  modeLabel: {
    cards: "แฟลชการ์ด", "is-valid": "ใช่ B-tree ไหม", "split-key": "key ไหนขึ้นตอน split", "which-case": "กรณีของ delete", "spot-error": "จับผิดผลลัพธ์", "order-lines": "เรียงบรรทัดโค้ด",
    "do-it": "ทำ insert/delete เอง", "build-table": "เติมตารางทีละ insert", "exam-final": "แนว Hw06: วาดผลลัพธ์ (preorder)", "exam-count": "แนวข้อสอบ: นับ split/transfer/fusion", "exam-nh": "แนว Hw05: ความสูงและจำนวน key", "exam-order": "แนว Hw06 ข้อ 1: ลำดับ insert",
  },
  skillPrefix: "btree",
  skillKinds: SKILL_KINDS,
  skillLabel: SKILL_LABEL,
  Cards: () => <Flashcards cards={btreeCards} skill="btree-concepts" />,
  Question: ({ kind, seed, onAnswered }) => <BTreeQuestionView q={makeQuestion(kind as BKind, seed)} onAnswered={onAnswered} />,
};

export const BTreeQuiz = () => <Quiz config={config} />;
