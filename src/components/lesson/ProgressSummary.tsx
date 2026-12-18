"use client";

import { accuracyPercent, learnedPercent } from "@/lib/progress";
import { heapSectionIds, useProgress } from "./useProgress";

export function ProgressSummary() {
  const { ready, progress } = useProgress();
  const learned = learnedPercent(progress.done(), heapSectionIds);
  const acc = accuracyPercent(progress.accuracy());
  const stat = (label: string, v: number | null, empty: string) => (
    <div className="rounded-xl border-[1.5px] border-line bg-card px-4 py-2">
      <dt className="text-sm text-ink-soft">{label}</dt>
      <dd className="font-mono text-2xl font-bold">{ready && v !== null ? `${v}%` : <span className="text-base font-sans font-normal text-ink-soft">{empty}</span>}</dd>
    </div>
  );
  return (
    <dl className="mt-6 grid max-w-md grid-cols-2 gap-3">
      {stat("ที่เรียน", learned, "ยังไม่เริ่ม")}
      {stat("ความแม่น", acc, "ยังไม่ได้ทำควิซ")}
    </dl>
  );
}
