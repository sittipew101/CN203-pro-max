import type { Metadata } from "next";
import Link from "next/link";
import { SectionNav } from "@/components/lesson/SectionNav";
import { BTreeQuiz } from "@/components/quiz/BTreeQuiz";
import { topics } from "@/content/topics";
import { sectionHref } from "@/lib/chapter";

export const metadata: Metadata = { title: "ควิซ | B-Trees" };

export default function BTreeQuizPage() {
  const last = topics.find((t) => t.id === "btree")!.sections.at(-1)!;
  return (
    <section id="btree-quiz" aria-labelledby="btree-quiz-h" className="col-read">
      <Link href="/learn/btree" className="flex min-h-11 items-center text-sm font-semibold text-accent-text decoration-accent decoration-2 underline-offset-4 hover:underline"><span aria-hidden>←&nbsp;</span>B-Trees: แผนที่บท</Link>
      <h1 id="btree-quiz-h" className="mt-2 font-display text-3xl font-bold sm:text-4xl">ควิซท้ายบท B-Trees</h1>
      <p className="mb-4 mt-2 text-lg">4 ระดับ ตอบผิดจะบอกว่าผิดตรงไหนเพราะอะไร สุ่มโจทย์ใหม่ได้ไม่จำกัด</p>
      <BTreeQuiz />
      <SectionNav prev={{ href: sectionHref("btree", last.id), label: `${last.no} ${last.title}` }} next={null} />
    </section>
  );
}
