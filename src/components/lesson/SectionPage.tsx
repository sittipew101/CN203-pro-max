import { Suspense } from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { SectionDone } from "@/components/lesson/SectionDone";
import { SectionNav } from "@/components/lesson/SectionNav";
import { SectionSidebar } from "@/components/lesson/SectionSidebar";
import { topics, type TopicId } from "@/content/topics";
import { neighbors, sectionFromSlug, sectionSlug } from "@/lib/chapter";
import { HEAP_CHECK_SECTIONS } from "@/lib/quiz/heapStages";
import Link from "next/link";

const topic = (t: TopicId) => topics.find((x) => x.id === t)!;

export const sectionParams = (t: TopicId) => topic(t).sections.map((s) => ({ section: sectionSlug(s.id) }));

export async function sectionMetadata(t: TopicId, params: Promise<{ section: string }>): Promise<Metadata> {
  "use cache"; // ทุกหัวข้อมาจาก generateStaticParams ให้ metadata prerender ได้ ไม่งั้น Next 16.3 บล็อก prefetch
  const s = sectionFromSlug(t, (await params).section);
  return { title: s ? `${s.no} ${s.title} | ${topic(t).title}` : topic(t).title };
}

/** หน้าหัวข้อเดียวของบท อ่าน params ใน Suspense ทุกหัวข้อจึงใช้ App Shell เดียวกัน (Instant Navigations ของ Next 16.3) */
export function SectionPage({ topic: t, params, Body }: { topic: TopicId; params: Promise<{ section: string }>; Body: React.ComponentType<{ k: number }> }) {
  return (
    <Suspense fallback={<p className="mt-4 text-ink-soft">กำลังเปิดหัวข้อ</p>}>
      <SectionView topic={t} params={params} Body={Body} />
    </Suspense>
  );
}

/** ภาพ 04: เมนูหัวข้อซ้าย 236px เนื้อหาขวา ทุกกล่องฝั่งขวากว้างเท่ากัน */
async function SectionView({ topic: t, params, Body }: { topic: TopicId; params: Promise<{ section: string }>; Body: React.ComponentType<{ k: number }> }) {
  const { section: slug } = await params;
  const s = sectionFromSlug(t, slug);
  if (!s) notFound();
  const k = topic(t).sections.indexOf(s);
  const { prev, next } = neighbors(t, slug);
  return (
    <div className="grid gap-12 lg:grid-cols-[236px_minmax(0,1fr)]">
      <SectionSidebar topic={t} current={s.id} />
      <article id={s.id} aria-labelledby={`${s.id}-h`} className="min-w-0">
        <p className="font-display text-2xl font-semibold text-pink-text">{s.no}</p>
        <h1 id={`${s.id}-h`} lang="en" className="mb-6 text-5xl font-semibold">{s.title}</h1>
        <Body k={k} />
        {t === "heap" && HEAP_CHECK_SECTIONS.includes(s.no) && (
          <section aria-labelledby={`${s.id}-check`} className="mt-10 flex items-center justify-between gap-6 rounded-[var(--card-radius)] bg-green-soft px-6 py-7">
            <div>
              <h2 id={`${s.id}-check`} className="text-2xl font-semibold">เช็คก่อนไปต่อ 3 ด่าน</h2>
              <p className="mt-1">สุ่มจากหัวข้อนี้เป็นหลัก ปนกับหัวข้อก่อนหน้า</p>
            </div>
            <Link href={`/learn/heap/quiz?check=${s.no}`} className="btn-primary shrink-0">เริ่มด่านแรก</Link>
          </section>
        )}
        <SectionNav prev={prev} next={next} done={<SectionDone id={s.id} />} />
      </article>
    </div>
  );
}
