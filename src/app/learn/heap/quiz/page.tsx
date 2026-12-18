import type { Metadata } from "next";
import Link from "next/link";
import { SectionNav } from "@/components/lesson/SectionNav";
import { HeapQuiz } from "@/components/quiz/HeapQuiz";
import { topics } from "@/content/topics";
import { sectionHref } from "@/lib/chapter";

export const metadata: Metadata = { title: "ควิซ | Heap" };

export default function HeapQuizPage() {
  const last = topics.find((t) => t.id === "heap")!.sections.at(-1)!;
  return (
    <section id="heap-quiz" aria-labelledby="heap-quiz-h" className="max-w-3xl">
      <Link href="/learn/heap" className="inline-flex min-h-11 items-center text-sm font-semibold text-accent-text decoration-accent decoration-2 underline-offset-4 hover:underline"><span aria-hidden>←&nbsp;</span>Heap: แผนที่บท</Link>
      <h1 id="heap-quiz-h" className="mt-2 font-display text-3xl font-bold sm:text-4xl">ควิซท้ายบท Heap</h1>
      <p className="mb-4 mt-2 text-lg">4 ระดับ ตอบผิดจะบอกว่าผิดตรงไหนเพราะอะไร สุ่มโจทย์ใหม่ได้ไม่จำกัด</p>
      <HeapQuiz />
      <SectionNav prev={{ href: sectionHref("heap", last.id), label: `${last.no} ${last.title}` }} next={null} />
    </section>
  );
}
