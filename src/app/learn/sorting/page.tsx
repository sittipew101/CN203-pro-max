import type { Metadata } from "next";
import { PageTitle } from "@/components/PageTitle";
import { ChapterMap } from "@/components/lesson/ChapterMap";
import { ProgressSummary } from "@/components/lesson/ProgressSummary";

export const metadata: Metadata = { title: "Sorting Algorithms II" };

export default function SortingPage() {
  return (
    <>
      <PageTitle th="การเรียงข้อมูล" en="Sorting Algorithms II">
        <p>ตาม Lec02A และ Lec02B ของอาจารย์ 7 หัวข้อ มีตัวเล่น mergesort, quicksort, counting, radix และ bucket sort นับจำนวนการเทียบให้ ท้ายบทมีควิซ</p>
      </PageTitle>
      <ProgressSummary topic="sorting" />
      <ChapterMap topic="sorting" />
    </>
  );
}
