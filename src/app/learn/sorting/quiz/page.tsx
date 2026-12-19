import type { Metadata } from "next";
import Link from "next/link";
import { SectionNav } from "@/components/lesson/SectionNav";
import { SortQuiz } from "@/components/quiz/SortQuiz";
import { topics } from "@/content/topics";
import { sectionHref } from "@/lib/chapter";

export const metadata: Metadata = { title: "ควิซ | Sorting Algorithms II" };

export default function SortQuizPage() {
  const last = topics.find((t) => t.id === "sorting")!.sections.at(-1)!;
  return (
    <section id="sorting-quiz" aria-labelledby="sorting-quiz-h" className="col-read">
      <Link href="/learn/sorting" className="flex min-h-11 items-center text-sm font-semibold text-accent-text decoration-accent decoration-2 underline-offset-4 hover:underline"><span aria-hidden>←&nbsp;</span>Sorting Algorithms II: แผนที่บท</Link>
      <h1 id="sorting-quiz-h" className="mt-2 font-display text-3xl font-bold sm:text-4xl">ควิซท้ายบท Sorting Algorithms II</h1>
      <p className="mb-4 mt-2 text-lg">4 ระดับ ตอบผิดจะบอกว่าผิดตรงไหนเพราะอะไร สุ่มโจทย์ใหม่ได้ไม่จำกัด</p>
      <SortQuiz />
      <SectionNav prev={{ href: sectionHref("sorting", last.id), label: `${last.no} ${last.title}` }} next={null} />
    </section>
  );
}
