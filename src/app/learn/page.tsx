import type { Metadata } from "next";
import Link from "next/link";
import { PageTitle } from "@/components/PageTitle";
import { topics } from "@/content/topics";
import { TopicProgress } from "@/components/lesson/TopicProgress";

export const metadata: Metadata = { title: "บทเรียน" };

export default function LearnPage() {
  return (
    <>
      <PageTitle th="เส้นทางการเรียน" en="Roadmap">
        <p>เรียงตามสไลด์ของอาจารย์ จะแบ่งเป็นมิดเทอมและไฟนอลเมื่อประกาศขอบเขตสอบแล้ว</p>
      </PageTitle>
      <ol className="mt-12 max-w-3xl">
        {topics.map((t) => (
          <li key={t.id} className="relative border-l-[3px] border-line pb-10 pl-10 last:border-transparent">
            <span aria-hidden className="absolute -left-[1.45rem] top-0 grid size-11 place-items-center rounded-full border-[1.5px] border-on-accent bg-accent font-display text-lg font-bold text-on-accent">{t.order}</span>
            <details className="rounded-2xl border-[1.5px] border-line bg-card p-5">
              <summary className="cursor-pointer">
                <h2 lang="en" className="inline font-display text-xl font-bold">{t.title}</h2>
                <p className="mt-1 text-ink-soft">{t.blurb}</p>
                <p className="mt-2 text-sm font-semibold text-accent-text">{t.sections.length} หัวข้อ, {t.ready ? "พร้อมเรียน" : "กำลังทำบทเรียน"}</p>
                {t.ready && <TopicProgress ids={t.sections.map((x) => x.id)} />}
              </summary>
              {t.ready && <Link href={`/learn/${t.id}`} className="mt-4 inline-flex min-h-11 items-center rounded-xl border-[1.5px] border-on-accent bg-accent px-5 font-semibold text-on-accent hover:brightness-105">เข้าไปเรียน</Link>}
              <ul lang="en" className="mt-4 space-y-1 border-t border-faint pt-4">
                {t.sections.map((s) => (
                  <li key={s.id} className="flex gap-3"><span className="w-14 shrink-0 font-mono text-sm leading-7 text-ink-soft">{s.no}</span>{s.title}</li>
                ))}
              </ul>
            </details>
          </li>
        ))}
      </ol>
    </>
  );
}
