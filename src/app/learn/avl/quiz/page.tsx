import type { Metadata } from "next";
import Link from "next/link";
import { SectionNav } from "@/components/lesson/SectionNav";
import { AvlQuiz } from "@/components/quiz/AvlQuiz";
import { topics } from "@/content/topics";
import { sectionHref } from "@/lib/chapter";

export const metadata: Metadata = { title: "ควิซ | AVL" };

export default function AvlQuizPage() {
  const last = topics.find((t) => t.id === "avl")!.sections.at(-1)!;
  return (
    <section id="avl-quiz" aria-labelledby="avl-quiz-h" className="max-w-3xl">
      <Link href="/learn/avl" className="inline-flex min-h-11 items-center text-sm font-semibold text-accent-text decoration-accent decoration-2 underline-offset-4 hover:underline"><span aria-hidden>←&nbsp;</span>AVL: แผนที่บท</Link>
      <h1 id="avl-quiz-h" className="mt-2 font-display text-3xl font-bold sm:text-4xl">ควิซท้ายบท AVL</h1>
      <p className="mb-4 mt-2 text-lg">4 ระดับ ตอบผิดจะบอกว่าผิดตรงไหนเพราะอะไร สุ่มโจทย์ใหม่ได้ไม่จำกัด</p>
      <AvlQuiz />
      <SectionNav prev={{ href: sectionHref("avl", last.id), label: `${last.no} ${last.title}` }} next={null} />
    </section>
  );
}
