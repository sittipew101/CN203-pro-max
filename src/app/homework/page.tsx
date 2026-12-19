import type { Metadata } from "next";
import { PageTitle } from "@/components/PageTitle";
import { homework } from "@/content/homework";
import { DownloadButton } from "@/components/exams/DownloadButton";

export const metadata: Metadata = { title: "การบ้าน" };

export default function HomeworkPage() {
  return (
    <>
      <PageTitle th="การบ้านเก่า">
        <p>ดาวน์โหลดโจทย์ไปลองทำเอง ไม่มีเฉลยให้</p>
      </PageTitle>
      <ul className="mt-10 divide-y divide-hair border-y border-hair">
        {homework.map((h, i) => (
          <li key={h.id} className="grid grid-cols-[64px_minmax(0,1fr)_auto] items-center gap-x-5 gap-y-1 py-4 md:grid-cols-[64px_minmax(0,1.1fr)_80px_minmax(0,2fr)_auto]">
            <span className={`font-display text-3xl font-bold ${i % 2 ? "text-pink-text" : "text-green-text"}`}>{h.id.slice(2)}</span>
            <h2 className="text-xl font-semibold">{h.topic}</h2>
            <span className="col-start-2 text-ink-soft md:col-start-auto md:text-ink">{h.count} ข้อ</span>
            <span className="col-start-2 text-base text-ink-soft md:col-start-auto">มาจาก{h.from}</span>
            <DownloadButton label={h.title} path={`homework/${h.id}.pdf`} name={`CN203 ${h.title}.pdf`} />
          </li>
        ))}
      </ul>
    </>
  );
}
