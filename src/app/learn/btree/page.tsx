import type { Metadata } from "next";
import { PageTitle } from "@/components/PageTitle";
import { ChapterMap } from "@/components/lesson/ChapterMap";
import { ProgressSummary } from "@/components/lesson/ProgressSummary";

export const metadata: Metadata = { title: "B-Trees" };

export default function BTreePage() {
  return (
    <>
      <PageTitle th="บีทรี" en="B-Trees">
        <p>ตาม Lec03C ของอาจารย์ 13 หัวข้อ มีตัวเล่น search, insert และ delete (ตาม pseudocode ในไฟล์ B-Tree Delete) นับ disk-read/disk-write ให้ทุกครั้ง ท้ายบทมีควิซ</p>
      </PageTitle>
      <ProgressSummary topic="btree" />
      <ChapterMap topic="btree" />
    </>
  );
}
