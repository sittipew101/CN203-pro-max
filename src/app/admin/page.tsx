import type { Metadata } from "next";
import { AdminTable } from "@/components/AdminTable";
import { PageTitle } from "@/components/PageTitle";

export const metadata: Metadata = { title: "Admin" };

export default function AdminPage() {
  return (
    <>
      <PageTitle th="Admin" en="Admin"><p>ความคืบหน้าและความแม่นของทุกคน เฉพาะผู้ดูแลเว็บ</p></PageTitle>
      <div className="mt-8"><AdminTable /></div>
    </>
  );
}
