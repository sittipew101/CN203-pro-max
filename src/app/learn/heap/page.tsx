import type { Metadata } from "next";
import { PageTitle } from "@/components/PageTitle";
import { ChapterMap } from "@/components/lesson/ChapterMap";
import { ProgressSummary } from "@/components/lesson/ProgressSummary";

export const metadata: Metadata = { title: "Heap" };

export default function HeapPage() {
  return (
    <>
      <PageTitle th="ฮีป" en="Heap">
        <p>ตาม Lec01 ของอาจารย์ 10 หัวข้อ แต่ละหัวข้อมีตัวเล่นหรือภาพให้ลองกด จบแล้วกด &quot;จบหัวข้อนี้&quot; ท้ายบทมีควิซ</p>
      </PageTitle>
      <ProgressSummary topic="heap" />
      <ChapterMap topic="heap" />
    </>
  );
}
