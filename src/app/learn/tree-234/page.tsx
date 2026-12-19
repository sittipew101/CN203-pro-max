import type { Metadata } from "next";
import { PageTitle } from "@/components/PageTitle";
import { ChapterMap } from "@/components/lesson/ChapterMap";
import { ProgressSummary } from "@/components/lesson/ProgressSummary";

export const metadata: Metadata = { title: "2-3-4 Tree" };

export default function Tree234Page() {
  return (
    <>
      <PageTitle th="ต้นไม้ 2-3-4" en="2-3-4 Trees">
        <p>ตาม Lec03B ของอาจารย์ 12 หัวข้อ มีตัวเล่น insert และ delete ทั้งแบบ bottom-up และ top-down จบแล้วกด &quot;จบหัวข้อนี้&quot; ท้ายบทมีควิซ</p>
      </PageTitle>
      <ProgressSummary topic="tree-234" />
      <ChapterMap topic="tree-234" />
    </>
  );
}
