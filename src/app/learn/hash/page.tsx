import type { Metadata } from "next";
import { PageTitle } from "@/components/PageTitle";
import { ChapterMap } from "@/components/lesson/ChapterMap";
import { ProgressSummary } from "@/components/lesson/ProgressSummary";

export const metadata: Metadata = { title: "Hash Tables" };

export default function HashPage() {
  return (
    <>
      <PageTitle th="ตารางแฮช" en="Hash Tables">
        <p>ตาม Lec04 ของอาจารย์ 8 หัวข้อ มีตัวเล่น insert/search ของ chaining, linear, quadratic และ double hashing นับ probe length ให้ทุกครั้ง ท้ายบทมีควิซ</p>
      </PageTitle>
      <ProgressSummary topic="hash" />
      <ChapterMap topic="hash" />
    </>
  );
}
