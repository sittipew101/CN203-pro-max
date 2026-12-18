import type { Metadata } from "next";
import Link from "next/link";
import { SectionNav } from "@/components/lesson/SectionNav";
import { T234Quiz } from "@/components/quiz/T234Quiz";
import { topics } from "@/content/topics";
import { sectionHref } from "@/lib/chapter";

export const metadata: Metadata = { title: "ควิซ | 2-3-4 Tree" };

export default function Tree234QuizPage() {
  const last = topics.find((t) => t.id === "tree-234")!.sections.at(-1)!;
  return (
    <section id="tree-234-quiz" aria-labelledby="tree-234-quiz-h" className="max-w-3xl">
      <Link href="/learn/tree-234" className="inline-flex min-h-11 items-center text-sm font-semibold text-accent-text decoration-accent decoration-2 underline-offset-4 hover:underline"><span aria-hidden>←&nbsp;</span>2-3-4 Tree: แผนที่บท</Link>
      <h1 id="tree-234-quiz-h" className="mt-2 font-display text-3xl font-bold sm:text-4xl">ควิซท้ายบท 2-3-4 Tree</h1>
      <p className="mb-4 mt-2 text-lg">4 ระดับ ตอบผิดจะบอกว่าผิดตรงไหนเพราะอะไร สุ่มโจทย์ใหม่ได้ไม่จำกัด</p>
      <T234Quiz />
      <SectionNav prev={{ href: sectionHref("tree-234", last.id), label: `${last.no} ${last.title}` }} next={null} />
    </section>
  );
}
