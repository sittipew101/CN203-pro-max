import type { Metadata } from "next";
import { PageTitle } from "@/components/PageTitle";

export const metadata: Metadata = { title: "เข้าสู่ระบบ" };

export default function LoginPage() {
  return (
    <PageTitle th="เข้าสู่ระบบ" en="Sign in">
      <p>ยังไม่เปิดใช้งาน เมื่อเปิดแล้วจะล็อกอินด้วย Google ได้ ผู้ดูแลเว็บจะเห็นว่าคุณเรียนถึงไหนและผลควิซของคุณ ส่วนเพื่อนเห็นแค่ความคืบหน้า ซึ่งคุณเลือกซ่อนได้</p>
    </PageTitle>
  );
}
