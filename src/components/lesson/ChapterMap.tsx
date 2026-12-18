"use client";

import Link from "next/link";
import { topics, type TopicId } from "@/content/topics";
import { nextUnfinished, quizHref, sectionHref } from "@/lib/chapter";
import { useProgress } from "./useProgress";

/** แผนที่บท: หัวข้อไหนจบแล้ว ปุ่มเรียนต่อไปหัวข้อแรกที่ค้าง แต่ละแถวมี id ของหัวข้อ ลิงก์ #heap-1-x เดิมจึงยังลงตรงแถว */
export function ChapterMap({ topic }: { topic: TopicId }) {
  const { ready, progress } = useProgress();
  const list = topics.find((t) => t.id === topic)!.sections;
  const done = progress.done();
  const all = list.every((s) => done.has(s.id));
  const resume = nextUnfinished(topic, list.map((s) => s.id), done);
  const started = list.some((s) => done.has(s.id));
  return (
    <div className="mt-8 max-w-3xl">
      <Link href={ready ? resume : sectionHref(topic, list[0].id)} className="inline-flex min-h-12 items-center rounded-xl border-[1.5px] border-on-accent bg-accent px-6 text-lg font-bold text-on-accent hover:brightness-105">
        {!ready || !started ? "เริ่มเรียน" : all ? "ไปทำควิซ" : "เรียนต่อ"}<span aria-hidden>&nbsp;→</span>
      </Link>
      <ol className="mt-6 divide-y divide-faint rounded-2xl border-[1.5px] border-line bg-card">
        {list.map((s) => {
          const ok = ready && done.has(s.id);
          const here = ready && started && !all && sectionHref(topic, s.id) === resume;
          return (
            <li key={s.id} id={s.id} className="scroll-mt-4">
              <Link href={sectionHref(topic, s.id)} aria-current={here ? "step" : undefined} className={`flex min-h-14 items-center gap-3 px-4 py-2 hover:bg-accent-soft ${here ? "bg-accent-soft" : ""}`}>
                <span className="w-11 shrink-0 font-mono text-ink-soft">{s.no}</span>
                <span lang="en" className="flex-1 font-medium">{s.title}</span>
                {ok ? <span className="shrink-0 text-sm font-semibold text-ok"><span aria-hidden>✓ </span>จบแล้ว</span> : here ? <span className="shrink-0 text-sm font-semibold text-accent-text">ค้างอยู่ตรงนี้</span> : null}
              </Link>
            </li>
          );
        })}
        <li id={`${topic}-quiz`}>
          <Link href={quizHref(topic)} className="flex min-h-14 items-center gap-3 px-4 py-2 font-semibold hover:bg-accent-soft"><span className="w-11 shrink-0" aria-hidden>✎</span>ควิซท้ายบท</Link>
        </li>
      </ol>
    </div>
  );
}
