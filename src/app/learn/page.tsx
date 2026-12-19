import type { Metadata } from "next";
import { PageTitle } from "@/components/PageTitle";
import { Roadmap } from "@/components/lesson/Roadmap";

export const metadata: Metadata = { title: "บทเรียน" };

export default function LearnPage() {
  return (
    <>
      <PageTitle th="เส้นทางการเรียน">
        <p>เรียงตามสไลด์ของอาจารย์ จะแบ่งเป็นมิดเทอมและไฟนอลเมื่อประกาศขอบเขตสอบแล้ว</p>
      </PageTitle>
      <Roadmap />
    </>
  );
}
