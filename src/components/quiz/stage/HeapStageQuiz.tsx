"use client";

import { useSearchParams } from "next/navigation";
import { heapCards } from "@/content/heapCards";
import { topics } from "@/content/topics";
import { useProgress } from "@/components/lesson/useProgress";
import { sectionHref } from "@/lib/chapter";
import { makeQuestion, type MatchBigO, type QuizKind } from "@/lib/quiz/heapQuiz";
import { HEAP_CHECK_SECTIONS, heapPlan } from "@/lib/quiz/heapStages";
import { makeFill } from "@/lib/quiz/session";
import { QuestionView } from "../Questions";
import { FillStage } from "./FillStage";
import { MatchStage } from "./MatchStage";
import { QuestionStage } from "./QuestionStage";
import { StageQuiz, type StageConfig } from "./StageQuiz";

const TITLE: Record<string, string> = {
  "predict-next": "ทายบรรทัดถัดไปของ maxHeapify",
  "spot-error": "ผลลัพธ์นี้ถูกไหม",
  "do-it": "ลงมือสลับเอง",
  "exam-calc": "นับแล้วตอบ",
  "order-lines": "เรียงบรรทัดโค้ดให้ตรงสไลด์",
  "missing-line": "เติมบรรทัดที่หายไป",
  "build-table": "เติมตาราง buildMaxHeap",
  "reverse-insert": "ถามย้อนจากผลลัพธ์",
  "exam-leaf": "หา leaf ใน heap",
};

/** ควิซแบบด่านของบท Heap: /learn/heap/quiz = ท้ายบท 5 ด่าน, ?check=1.3 = เช็คระหว่างบท 3 ด่าน */
export function HeapStageQuiz() {
  const check = useSearchParams().get("check");
  const scope = check && HEAP_CHECK_SECTIONS.includes(check) ? check : "final";
  const { ready, progress } = useProgress();
  if (!ready) return <p className="mt-16 text-center text-ink-soft">กำลังสุ่มด่าน</p>;
  const section = topics.find((t) => t.id === "heap")!.sections.find((s) => s.no === scope);
  const config: StageConfig = {
    storageKey: `cn203-quiz:heap:${scope}`,
    exitHref: section ? sectionHref("heap", section.id) : "/learn/heap",
    exitLabel: section ? `กลับไปหัวข้อ ${section.no}` : "กลับแผนที่บท",
    plan: (seed) => heapPlan(scope, seed, progress.weakest(3, "heap")),
    cards: heapCards,
    cardSkill: "heap-concepts",
    renderStage: (spec, finish) => {
      if (spec.kind === "match-bigo") return { title: "ลากเส้นจับคู่กับเวลากรณีแย่สุด", body: <MatchStage q={makeQuestion("match-bigo", spec.seed) as MatchBigO} onDone={finish} /> };
      if (spec.kind === "fill") return { title: "ลากคำไปวางในช่องว่าง", body: <FillStage q={makeFill(spec.seed)} onDone={finish} /> };
      const q = makeQuestion(spec.kind as QuizKind, spec.seed);
      return { title: TITLE[spec.kind] ?? "ตอบด่านนี้", body: <QuestionStage render={(onResult) => <QuestionView q={q} onResult={onResult} />} onDone={finish} /> };
    },
  };
  return <StageQuiz key={scope} config={config} />;
}
