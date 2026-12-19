import Link from "next/link";
import { Asterisk, Flower } from "@/components/Decor";
import { topics } from "@/content/topics";

const Rule = () => (
  <span aria-hidden className="relative block h-4">
    <span className="absolute inset-x-0 top-1/2 h-px bg-ink" />
    <Asterisk className="absolute right-0 top-0 size-4 bg-paper text-ink" />
  </span>
);

export default function Home() {
  return (
    <>
      <section className="grid items-center gap-10 pt-10 md:grid-cols-[1fr_320px]">
        <div>
          <h1 className="font-display text-6xl font-bold leading-[1.2] sm:text-[80px]">
            โครงสร้างข้อมูล<br />
            <span className="text-green-text">และอัลกอริทึม 2</span>
          </h1>
          <p lang="en" className="mt-6 font-display text-2xl font-semibold text-pink-text">Data Structures and Algorithms II</p>
          <p className="col-read mt-4 text-xl">ดูทีละ step ว่าโค้ดแต่ละบรรทัดทำให้ภาพเปลี่ยนไปอย่างไร แล้วลองทำเองจนตอบข้อสอบได้</p>
          <span aria-hidden className="relative mt-8 block h-5 max-w-[620px]">
            <Asterisk className="absolute left-0 top-0 size-5 text-ink" />
            <span className="absolute inset-x-0 top-1/2 h-px bg-ink" />
          </span>
          <Link href="/learn" className="btn-primary mt-10 min-h-14 px-8 text-lg">ดูเส้นทางการเรียน</Link>
        </div>
        <Flower className="mx-auto hidden w-56 md:block" />
      </section>

      <section className="mt-28">
        <h2 className="text-4xl font-bold">เรียนอะไรบ้าง</h2>
        <ul className="mt-10 grid gap-x-9 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
          {topics.map((t) => (
            <li key={t.id}>
              <p className={`font-display text-3xl font-bold ${t.order % 2 ? "text-green-text" : "text-pink-text"}`}>{String(t.order).padStart(2, "0")}</p>
              <Rule />
              <h3 lang="en" className="mt-3 text-xl font-semibold">{t.title}</h3>
              <p className="text-base text-ink-soft">{t.blurb}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-24">
        <h2 className="text-4xl font-bold">เกณฑ์คะแนน</h2>
        <p className="col-read mt-3">รอประกาศของเทอม 2/2569 เมื่ออาจารย์แจ้งแล้ว สัดส่วนคะแนนและขอบเขตสอบจะขึ้นตรงนี้</p>
      </section>
    </>
  );
}
