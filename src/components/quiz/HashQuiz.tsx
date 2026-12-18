"use client";

import { hashCards } from "@/content/hashCards";
import { makeQuestion, SKILL_KINDS, SKILL_LABEL, type HKind } from "@/lib/quiz/hashQuiz";
import { Flashcards } from "./Flashcards";
import { HashQuestionView } from "./HashQuestions";
import { Quiz, type QuizConfig } from "./Quiz";

const config: QuizConfig = {
  levels: [
    { id: "warm", label: "อุ่นเครื่อง", modes: ["cards", "index", "cluster"] },
    { id: "understand", label: "เข้าใจ", modes: ["next-cell", "order-lines", "exam-formula"] },
    { id: "do", label: "ลงมือทำ", modes: ["do-it", "build-table"] },
    { id: "exam", label: "ระดับสอบ", modes: ["exam-sum", "exam-design", "exam-gcd", "exam-cluster"] },
  ],
  modeLabel: {
    cards: "แฟลชการ์ด", index: "คำนวณ h(k)", cluster: "ลำดับช่องของ key ที่ชนกัน", "next-cell": "key ไปลงช่องไหน", "order-lines": "เรียงบรรทัดโค้ด", "exam-formula": "ค่าเฉลี่ย probe ตามสูตร",
    "do-it": "ทำ insert เอง", "build-table": "เติมตารางทีละ key", "exam-sum": "แนว Hw08: probe length รวม", "exam-design": "แนว Hw08: ออกแบบขนาดตาราง", "exam-gcd": "แนว Hw07 ข้อ 1: hash function ที่ไม่กระจาย", "exam-cluster": "แนว Hw07 ข้อ 2: key ชนกันหมด",
  },
  skillPrefix: "hash",
  skillKinds: SKILL_KINDS,
  skillLabel: SKILL_LABEL,
  Cards: () => <Flashcards cards={hashCards} skill="hash-concepts" />,
  Question: ({ kind, seed, onAnswered }) => <HashQuestionView q={makeQuestion(kind as HKind, seed)} onAnswered={onAnswered} />,
};

export const HashQuiz = () => <Quiz config={config} />;
