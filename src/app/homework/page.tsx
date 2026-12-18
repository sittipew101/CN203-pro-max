import type { Metadata } from "next";
import { PageTitle } from "@/components/PageTitle";
import { homework } from "@/content/homework";

export const metadata: Metadata = { title: "การบ้าน" };

export default function HomeworkPage() {
  return (
    <>
      <PageTitle th="การบ้านเก่า" en="Homework"><p>โจทย์ให้โหลดไปลองทำเอง ปุ่มดาวน์โหลดจะเปิดหลังต่อระบบเก็บไฟล์</p></PageTitle>
      <ul className="mt-10 grid gap-4 sm:grid-cols-2">
        {homework.map((h) => (
          <li key={h.id} className="flex items-center justify-between gap-4 rounded-2xl border-[1.5px] border-line bg-card p-5">
            <div>
              <h2 className="font-display text-lg font-bold">{h.title}</h2>
              <p className="text-ink-soft">{h.topic}</p>
            </div>
            <button type="button" disabled className="rounded-xl border-[1.5px] border-line px-4 py-2 font-semibold text-ink-soft">ยังโหลดไม่ได้</button>
          </li>
        ))}
      </ul>
    </>
  );
}
