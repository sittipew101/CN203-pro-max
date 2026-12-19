import type { Metadata } from "next";
import Link from "next/link";
import { SectionNav } from "@/components/lesson/SectionNav";
import { HashQuiz } from "@/components/quiz/HashQuiz";
import { topics } from "@/content/topics";
import { sectionHref } from "@/lib/chapter";

export const metadata: Metadata = { title: "ควิซ | Hash Tables" };

export default function HashQuizPage() {
  const last = topics.find((t) => t.id === "hash")!.sections.at(-1)!;
  return (
    <section id="hash-quiz" aria-labelledby="hash-quiz-h" className="col-read">
      <Link href="/learn/hash" className="flex min-h-11 items-center text-sm font-semibold text-accent-text decoration-accent decoration-2 underline-offset-4 hover:underline"><span aria-hidden>←&nbsp;</span>Hash Tables: แผนที่บท</Link>
      <h1 id="hash-quiz-h" className="mt-2 font-display text-3xl font-bold sm:text-4xl">ควิซท้ายบท Hash Tables</h1>
      <p className="mb-4 mt-2 text-lg">4 ระดับ ตอบผิดจะบอกว่าผิดตรงไหนเพราะอะไร สุ่มโจทย์ใหม่ได้ไม่จำกัด</p>
      <HashQuiz />
      <SectionNav prev={{ href: sectionHref("hash", last.id), label: `${last.no} ${last.title}` }} next={null} />
    </section>
  );
}
