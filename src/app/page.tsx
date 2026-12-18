import Link from "next/link";
import { Asterisk, Burst, Dots, TreeMesh, Wave } from "@/components/Decor";
import { topics } from "@/content/topics";

export default function Home() {
  return (
    <>
      <section className="relative grid items-center gap-10 py-10 md:grid-cols-[1.2fr_1fr]">
        <div>
          <h1 className="font-display text-5xl font-extrabold sm:text-6xl">
            โครงสร้างข้อมูล<br />
            <span className="title-outline">และอัลกอริทึม 2</span>
          </h1>
          <p lang="en" className="mt-3 font-display font-bold uppercase tracking-[0.16em] text-accent-text">Data Structures and Algorithms II</p>
          <p className="mt-6 max-w-lg text-lg">
            วิชานี้ว่าด้วยการจัดเก็บข้อมูลให้ค้นหาและแก้ไขได้เร็ว แล้วพิสูจน์ได้ว่าเร็วแค่ไหน
            ที่นี่จะพาดูทีละขั้นว่าโค้ดแต่ละบรรทัดทำให้ภาพเปลี่ยนไปอย่างไร
          </p>
          <Link href="/learn" className="mt-8 inline-block rounded-xl border-[1.5px] border-on-accent bg-accent px-6 py-3 font-display text-lg font-bold text-on-accent hover:brightness-105">ดูเส้นทางการเรียน</Link>
        </div>
        <div className="relative mx-auto aspect-square w-full max-w-sm">
          <Burst className="absolute inset-0 size-full text-faint" />
          <TreeMesh className="absolute inset-x-0 top-1/4 w-full text-ink" />
          <Asterisk className="absolute right-2 top-2 size-20 text-accent" />
          <Wave className="absolute bottom-6 left-0 w-40 text-accent" />
          <Dots className="absolute -right-2 bottom-4 h-36 text-ink" />
        </div>
      </section>

      <section className="mt-12">
        <h2 className="font-display text-3xl font-bold">เรียนอะไรบ้าง</h2>
        <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {topics.map((t) => (
            <li key={t.id} className="rounded-2xl border-[1.5px] border-line bg-card p-5">
              <h3 lang="en" className="font-display text-xl font-bold">{t.title}</h3>
              <p className="mt-1 text-ink-soft">{t.blurb}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-16 max-w-3xl">
        <h2 className="font-display text-3xl font-bold">เกณฑ์คะแนน</h2>
        <p className="mt-3">รอประกาศของเทอม 2/2569 เมื่ออาจารย์แจ้งแล้วจะอัปเดตสัดส่วนคะแนน ขอบเขตมิดเทอม และไฟนอลตรงนี้</p>
      </section>
    </>
  );
}
