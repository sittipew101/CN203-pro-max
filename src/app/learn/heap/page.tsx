import type { Metadata } from "next";
import { PageTitle } from "@/components/PageTitle";
import { ProgressSummary } from "@/components/lesson/ProgressSummary";
import { Quiz } from "@/components/quiz/Quiz";
import { Sections, toc } from "./sections";

export const metadata: Metadata = { title: "Heap" };

export default function HeapPage() {
  return (
    <>
      <PageTitle th="ฮีป" en="Heap">
        <p className="hidden sm:block">ตาม Lec01 ของอาจารย์ ลองกดตัวเล่นทีละ step ได้ทุกหัวข้อ และมีควิซท้ายบท</p>
      </PageTitle>
      <ProgressSummary />
      <nav aria-label="หัวข้อในบท" className="mt-6 max-w-3xl">
        <ol lang="en" className="grid gap-x-6 sm:grid-cols-2">
          {toc.map((t) => (
            <li key={t.id}><a href={`#${t.id}`} className="flex gap-3 py-1.5 decoration-accent decoration-4 underline-offset-4 hover:underline"><span className="w-10 shrink-0 font-mono text-ink-soft">{t.no}</span>{t.title}</a></li>
          ))}
          <li><a href="#heap-quiz" className="flex gap-3 py-1.5 font-semibold decoration-accent decoration-4 underline-offset-4 hover:underline"><span className="w-10 shrink-0" />Quiz</a></li>
        </ol>
      </nav>
      <Sections />
      <section id="heap-quiz" aria-labelledby="heap-quiz-h" className="mt-16 scroll-mt-4 max-w-3xl">
        <h2 id="heap-quiz-h" className="font-display text-2xl font-bold">ควิซ</h2>
        <p className="mb-4 mt-2 text-lg">4 ระดับ ตอบผิดจะบอกว่าผิดตรงไหนเพราะอะไร ข้อลงมือทำและข้อสอบสุ่มใหม่ได้ไม่จำกัด</p>
        <Quiz />
      </section>
    </>
  );
}
