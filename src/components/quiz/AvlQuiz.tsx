"use client";

import { avlCards } from "@/content/avlCards";
import { AVL_KINDS, makeQuestion, SKILL_KINDS, SKILL_LABEL, type AvlKind } from "@/lib/quiz/avlQuiz";
import { AvlQuestionView } from "./AvlQuestions";
import { Flashcards } from "./Flashcards";
import { Quiz, type QuizConfig } from "./Quiz";

const config: QuizConfig = {
  levels: [
    { id: "warm", label: "อุ่นเครื่อง", modes: ["cards", "bf-of"] },
    { id: "understand", label: "เข้าใจ", modes: ["find-case", "spot-error", "order-lines"] },
    { id: "do", label: "ลงมือทำ", modes: ["do-it", "build-table"] },
    { id: "exam", label: "ระดับสอบ", modes: ["exam-result", "exam-fill", "exam-min"] },
  ],
  modeLabel: {
    cards: "แฟลชการ์ด", "bf-of": "คำนวณ BF", "find-case": "เลือก case การหมุน", "spot-error": "จับผิดภาพ", "order-lines": "เรียงขั้นตอน",
    "do-it": "ทำ insert/remove เอง", "build-table": "เติมตารางทีละ insert", "exam-result": "แนวข้อสอบ: ผลของ insert/remove", "exam-fill": "แนวกลางภาค 2/2565: ใส่ key", "exam-min": "แนว Hw03 และกลางภาค: node น้อยสุด",
  },
  skillPrefix: "avl",
  skillKinds: SKILL_KINDS,
  skillLabel: SKILL_LABEL,
  Cards: () => <Flashcards cards={avlCards} skill="avl-concepts" />,
  Question: ({ kind, seed, onAnswered }) => <AvlQuestionView q={makeQuestion(kind as AvlKind, seed)} onAnswered={onAnswered} />,
};
void AVL_KINDS;

export const AvlQuiz = () => <Quiz config={config} />;
