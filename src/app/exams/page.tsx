import type { Metadata } from "next";
import { Suspense } from "react";
import { ExamsFrame } from "@/components/exams/ExamsFrame";
import { ExamsShell } from "@/components/exams/ExamsShell";
import { examPanels } from "@/components/exams/panels";

export const metadata: Metadata = { title: "ข้อสอบเก่า" };

export default function ExamsPage() {
  // ทุกแท็บ render ฝั่ง server ตอน build ฝั่ง browser แค่เลือกว่าจะแสดงอันไหนตาม ?kind=&tab=
  return (
    <Suspense fallback={<ExamsFrame kind="midterm" tab="overview" panels={examPanels} />}>
      <ExamsShell panels={examPanels} />
    </Suspense>
  );
}
