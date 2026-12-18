import type { Metadata } from "next";
import { PageTitle } from "@/components/PageTitle";
import { ChapterMap } from "@/components/lesson/ChapterMap";
import { ProgressSummary } from "@/components/lesson/ProgressSummary";

export const metadata: Metadata = { title: "AVL Tree" };

export default function AvlPage() {
  return (
    <>
      <PageTitle th="ต้นไม้ AVL" en="AVL Trees">
        <p>ตาม Lec03A ของอาจารย์ 6 หัวข้อ แต่ละหัวข้อมีตัวเล่นหรือภาพให้ลองกด จบแล้วกด &quot;จบหัวข้อนี้&quot; ท้ายบทมีควิซ</p>
      </PageTitle>
      <ProgressSummary topic="avl" />
      <ChapterMap topic="avl" />
    </>
  );
}
