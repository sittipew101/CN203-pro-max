import { Suspense } from "react";
import type { Metadata } from "next";
import { HeapStageQuiz } from "@/components/quiz/stage/HeapStageQuiz";

export const metadata: Metadata = { title: "ควิซ | Heap" };

export default function HeapQuizPage() {
  return (
    <Suspense fallback={<p className="mt-16 text-center text-ink-soft">กำลังสุ่มด่าน</p>}>
      <HeapStageQuiz />
    </Suspense>
  );
}
