"use client";

import Link from "next/link";
import { topics, type TopicId } from "@/content/topics";
import { sectionHref } from "@/lib/chapter";
import { Asterisk } from "@/components/Decor";
import { useProgress } from "./useProgress";

/** เมนูหัวข้อซ้ายของหน้าบทเรียน (ภาพ 04) หัวข้อที่เปิดอยู่เป็นจุดชมพู จบแล้วเป็นดอกจัน */
export function SectionSidebar({ topic, current }: { topic: TopicId; current: string }) {
  const { ready, progress } = useProgress();
  const t = topics.find((x) => x.id === topic)!;
  const done = ready ? progress.done() : new Set<string>();
  const count = t.sections.filter((s) => done.has(s.id)).length;
  return (
    <nav aria-label={`หัวข้อในบท ${t.title}`} className="text-base lg:sticky lg:top-6 lg:self-start">
      <Link href={`/learn/${topic}`} className="font-display font-semibold text-green-text hover:underline">บทที่ {t.order} <span lang="en">{t.title}</span></Link>
      <p className="mt-1 text-ink-soft">จบแล้ว {count} จาก {t.sections.length} หัวข้อ</p>
      <ol className="relative mt-5">
        <span aria-hidden className="absolute bottom-3 left-[8.5px] top-3 w-px bg-hair" />
        {t.sections.map((s) => {
          const here = s.id === current;
          return (
            <li key={s.id}>
              <Link href={sectionHref(topic, s.id)} aria-current={here ? "page" : undefined} className={`relative flex gap-3 py-1.5 leading-snug hover:text-green-text ${here ? "font-semibold" : "text-ink-soft"}`}>
                <span aria-hidden className="mt-1 grid size-[18px] shrink-0 place-items-center rounded-full bg-paper">
                  {here ? <span className="size-[18px] rounded-full bg-pink" /> : done.has(s.id) ? <Asterisk className="size-[18px] text-green" /> : <span className="size-[18px] rounded-full border border-ink-soft" />}
                </span>
                <span lang="en" className={here ? "text-ink" : ""}>{s.no} {s.title}</span>
              </Link>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
