"use client";

import { accuracyPercent, learnedPercent } from "@/lib/progress";
import { skillPrefix, topics, type TopicId } from "@/content/topics";
import { useProgress } from "./useProgress";

export function ProgressSummary({ topic }: { topic: TopicId }) {
  const ids = topics.find((t) => t.id === topic)!.sections.map((s) => s.id);
  const { ready, progress } = useProgress();
  const learned = learnedPercent(progress.done(), ids);
  const acc = accuracyPercent(progress.accuracy(skillPrefix[topic]));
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
