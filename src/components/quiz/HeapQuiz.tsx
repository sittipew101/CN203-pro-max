"use client";

import { heapCards } from "@/content/heapCards";
import { makeQuestion, SKILL_KINDS, SKILL_LABEL, type QuizKind } from "@/lib/quiz/heapQuiz";
import { Flashcards } from "./Flashcards";
import { Quiz, type QuizConfig } from "./Quiz";
import { QuestionView } from "./Questions";

const config: QuizConfig = {
  levels: [
    { id: "warm", label: "อุ่นเครื่อง", modes: ["cards", "match-bigo"] },
    { id: "understand", label: "เข้าใจ", modes: ["predict-next", "spot-error", "order-lines", "missing-line"] },
    { id: "do", label: "ลงมือทำ", modes: ["do-it", "build-table"] },
    { id: "exam", label: "ระดับสอบ", modes: ["exam-calc", "exam-leaf", "reverse-insert"] },
  ],
  modeLabel: {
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
  },
  skillPrefix: "heap",
  skillKinds: SKILL_KINDS,
  skillLabel: SKILL_LABEL,
  Cards: () => <Flashcards cards={heapCards} skill="heap-concepts" />,
  Question: ({ kind, seed, onAnswered }) => <QuestionView q={makeQuestion(kind as QuizKind, seed)} onAnswered={onAnswered} />,
};

export const HeapQuiz = () => <Quiz config={config} />;
