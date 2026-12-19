"use client";

import { progressActions, useProgress } from "./useProgress";

export function SectionDone({ id }: { id: string }) {
  const { ready, progress } = useProgress();
  const done = progress.done().has(id);
  return <div className="col-read">{done ? (
    <p className="mt-6 inline-flex items-center gap-2 rounded-full border-[1.5px] border-ok px-4 py-1.5 font-semibold text-ok"><span aria-hidden>✓</span>จบหัวข้อนี้แล้ว</p>
  ) : (
    <button onClick={() => progressActions.markDone(id)} disabled={!ready} className="mt-6 min-h-12 rounded-xl border-[1.5px] border-on-accent bg-accent px-6 font-semibold text-on-accent hover:brightness-105 disabled:opacity-50">จบหัวข้อนี้</button>
  )}</div>;
}
