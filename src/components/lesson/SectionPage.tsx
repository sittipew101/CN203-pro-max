import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { SectionDone } from "@/components/lesson/SectionDone";
import { SectionNav } from "@/components/lesson/SectionNav";
import { topics, type TopicId } from "@/content/topics";
import { neighbors, sectionFromSlug, sectionSlug } from "@/lib/chapter";

const topic = (t: TopicId) => topics.find((x) => x.id === t)!;

export const sectionParams = (t: TopicId) => topic(t).sections.map((s) => ({ section: sectionSlug(s.id) }));

export async function sectionMetadata(t: TopicId, params: Promise<{ section: string }>): Promise<Metadata> {
  const s = sectionFromSlug(t, (await params).section);
  return { title: s ? `${s.no} ${s.title} | ${topic(t).title}` : topic(t).title };
}

/** หน้าหัวข้อเดียวของบท อ่าน params ใน Suspense ทุกหัวข้อจึงใช้ App Shell เดียวกัน (Instant Navigations ของ Next 16.3) */
export function SectionPage({ topic: t, params, Body }: { topic: TopicId; params: Promise<{ section: string }>; Body: React.ComponentType<{ k: number }> }) {
  return (
    <>
      <Link href={`/learn/${t}`} className="col-read flex min-h-11 items-center text-sm font-semibold text-accent-text decoration-accent decoration-2 underline-offset-4 hover:underline"><span aria-hidden>←&nbsp;</span>{topic(t).title}: แผนที่บท</Link>
      <Suspense fallback={<p className="mt-4 text-ink-soft">กำลังเปิดหัวข้อ</p>}>
        <SectionView topic={t} params={params} Body={Body} />
      </Suspense>
    </>
  );
}

async function SectionView({ topic: t, params, Body }: { topic: TopicId; params: Promise<{ section: string }>; Body: React.ComponentType<{ k: number }> }) {
  const { section: slug } = await params;
  const s = sectionFromSlug(t, slug);
  if (!s) notFound();
  const k = topic(t).sections.indexOf(s);
  const { prev, next } = neighbors(t, slug);
  return (
    <article id={s.id} aria-labelledby={`${s.id}-h`}>
      <h1 id={`${s.id}-h`} lang="en" className="col-read mb-6 mt-2 font-display text-3xl font-bold sm:text-4xl"><span className="mr-3 font-mono text-2xl text-accent-text">{s.no}</span>{s.title}</h1>
      <Body k={k} />
      <SectionDone id={s.id} />
      <SectionNav prev={prev} next={next} />
    </article>
  );
}
