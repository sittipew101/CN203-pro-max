import type { Metadata } from "next";
import { PageTitle } from "@/components/PageTitle";
import { Roadmap } from "@/components/lesson/Roadmap";

export const metadata: Metadata = { title: "บทเรียน" };

export default function LearnPage() {
  return (
    <>
      <PageTitle th="เส้นทางการเรียน">
        <p>เรียงตามสไลด์ของอาจารย์ แบ่งมิดเทอมกับไฟนอลตามข้อสอบปีล่าสุด</p>
      </PageTitle>
      <Roadmap />
    </>
  );
}
