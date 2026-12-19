"use client";

import { sortCards } from "@/content/sortCards";
import { makeQuestion, SKILL_KINDS, SKILL_LABEL, type SKind } from "@/lib/quiz/sortQuiz";
import { Flashcards } from "./Flashcards";
import { SortQuestionView } from "./SortQuestions";
import { Quiz, type QuizConfig } from "./Quiz";

const config: QuizConfig = {
  levels: [
    { id: "warm", label: "อุ่นเครื่อง", modes: ["cards", "stable", "pivot-index"] },
    { id: "understand", label: "เข้าใจ", modes: ["partition-result", "cmp-count", "count-array", "order-lines"] },
    { id: "do", label: "ลงมือทำ", modes: ["do-it", "radix-pass"] },
    { id: "exam", label: "ระดับสอบ", modes: ["exam-merge", "exam-lower", "exam-quick"] },
  ],
  modeLabel: {
    cards: "แฟลชการ์ด", stable: "stable หรือไม่", "pivot-index": "partition คืนค่า q เท่าไร", "partition-result": "array หลัง partition", "cmp-count": "นับการเทียบตอน merge", "count-array": "ค่าใน C ของ counting sort",
    "order-lines": "เรียงบรรทัดโค้ด", "do-it": "ไล่ quicksort เอง", "radix-pass": "radix sort ทีละรอบ", "exam-merge": "แนว Hw09: จำนวนครั้งที่เทียบ", "exam-lower": "ขอบล่างของ comparison sort", "exam-quick": "worst case ของ quicksort",
  },
  skillPrefix: "sort",
  skillKinds: SKILL_KINDS,
  skillLabel: SKILL_LABEL,
  Cards: () => <Flashcards cards={sortCards} skill="sort-concepts" />,
  Question: ({ kind, seed, onAnswered }) => <SortQuestionView q={makeQuestion(kind as SKind, seed)} onAnswered={onAnswered} />,
};

export const SortQuiz = () => <Quiz config={config} />;
