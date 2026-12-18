import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { SectionDone } from "@/components/lesson/SectionDone";
import { SectionNav } from "@/components/lesson/SectionNav";
import { topics } from "@/content/topics";
import { neighbors, sectionFromSlug, sectionSlug } from "@/lib/chapter";
import { SectionBody } from "../sections";

const sections = topics.find((t) => t.id === "heap")!.sections;

export function generateStaticParams() {
  return sections.map((s) => ({ section: sectionSlug(s.id) }));
}

export async function generateMetadata({ params }: PageProps<"/learn/heap/[section]">): Promise<Metadata> {
  const s = sectionFromSlug("heap", (await params).section);
  return { title: s ? `${s.no} ${s.title} | Heap` : "Heap" };
}

// อ่าน params ใน Suspense ทุกหัวข้อจึงใช้ App Shell เดียวกันตอนกดลิงก์ (Instant Navigations ของ Next 16.3)
export default function HeapSectionPage({ params }: PageProps<"/learn/heap/[section]">) {
  return (
    <>
      <Link href="/learn/heap" className="inline-flex min-h-11 items-center text-sm font-semibold text-accent-text decoration-accent decoration-2 underline-offset-4 hover:underline"><span aria-hidden>←&nbsp;</span>Heap: แผนที่บท</Link>
      <Suspense fallback={<p className="mt-4 text-ink-soft">กำลังเปิดหัวข้อ</p>}>
        <SectionView params={params} />
      </Suspense>
    </>
  );
}

async function SectionView({ params }: { params: Promise<{ section: string }> }) {
  const { section: slug } = await params;
  const s = sectionFromSlug("heap", slug);
  if (!s) notFound();
  const k = sections.indexOf(s);
  const { prev, next } = neighbors("heap", slug);
  return (
    <article id={s.id} aria-labelledby={`${s.id}-h`}>
      <h1 id={`${s.id}-h`} lang="en" className="mb-6 mt-2 max-w-3xl font-display text-3xl font-bold sm:text-4xl"><span className="mr-3 font-mono text-2xl text-accent-text">{s.no}</span>{s.title}</h1>
      <SectionBody k={k} />
      <SectionDone id={s.id} />
      <SectionNav prev={prev} next={next} />
    </article>
  );
}
