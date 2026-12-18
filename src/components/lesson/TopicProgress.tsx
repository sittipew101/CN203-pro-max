"use client";

import { learnedPercent } from "@/lib/progress";
import { useProgress } from "./useProgress";

/** % ที่เรียนของบทหนึ่ง ใช้ในหน้า /learn (ก่อนอ่าน localStorage ได้จะไม่แสดงอะไร) */
export function TopicProgress({ ids }: { ids: string[] }) {
  const { ready, progress } = useProgress();
  if (!ready) return null;
  const v = learnedPercent(progress.done(), ids) ?? 0;
  return (
    <span className="mt-2 flex items-center gap-2 text-sm">
      <span aria-hidden className="h-2 w-28 overflow-hidden rounded-full border border-line bg-paper"><span className="block h-full bg-accent" style={{ width: `${v}%` }} /></span>
      <span>เรียนแล้ว <b className="font-mono">{v}%</b></span>
    </span>
  );
}
