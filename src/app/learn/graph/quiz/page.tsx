import type { Metadata } from "next";
import Link from "next/link";
import { SectionNav } from "@/components/lesson/SectionNav";
import { GraphQuiz } from "@/components/quiz/GraphQuiz";
import { topics } from "@/content/topics";
import { sectionHref } from "@/lib/chapter";

export const metadata: Metadata = { title: "ควิซ | Graphs" };

export default function GraphQuizPage() {
  const last = topics.find((t) => t.id === "graph")!.sections.at(-1)!;
  return (
    <section id="graph-quiz" aria-labelledby="graph-quiz-h" className="col-read">
      <Link href="/learn/graph" className="flex min-h-11 items-center text-sm font-semibold text-accent-text decoration-accent decoration-2 underline-offset-4 hover:underline"><span aria-hidden>←&nbsp;</span>Graphs: แผนที่บท</Link>
      <h1 id="graph-quiz-h" className="mt-2 font-display text-3xl font-bold sm:text-4xl">ควิซท้ายบท Graphs</h1>
      <p className="mb-4 mt-2 text-lg">4 ระดับ ตอบผิดจะบอกว่าผิดตรงไหนเพราะอะไร สุ่มโจทย์ใหม่ได้ไม่จำกัด</p>
      <GraphQuiz />
      <SectionNav prev={{ href: sectionHref("graph", last.id), label: `${last.no} ${last.title}` }} next={null} />
    </section>
  );
}
