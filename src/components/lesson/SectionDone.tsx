"use client";

import { progressActions, useProgress } from "./useProgress";

export function SectionDone({ id }: { id: string }) {
  const { ready, progress } = useProgress();
  if (progress.done().has(id)) return <p className="btn cursor-default border-green text-green-text">จบหัวข้อนี้แล้ว</p>;
  return <button onClick={() => progressActions.markDone(id)} disabled={!ready} className="btn border-ink">จบหัวข้อนี้</button>;
}
