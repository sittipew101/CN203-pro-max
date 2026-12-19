import type { Metadata } from "next";
import Link from "next/link";
import { AuthPanel } from "@/components/AuthPanel";
import { PageTitle } from "@/components/PageTitle";

export const metadata: Metadata = { title: "เข้าสู่ระบบ" };

export default function LoginPage() {
  return (
    <>
      <PageTitle th="เข้าสู่ระบบ" en="Sign in">
        <p>ล็อกอินด้วย Google เพื่อเก็บความคืบหน้าไว้ข้ามเครื่อง ผู้ดูแลเว็บเห็นว่าคุณเรียนถึงไหนและผลควิซ ส่วนเพื่อนเห็นแค่จำนวนหัวข้อที่เรียนจบ</p>
      </PageTitle>
      <div className="mt-8 max-w-2xl"><AuthPanel /></div>
      <p className="mt-6 text-ink-soft"><Link href="/friends" className="font-semibold underline">ความคืบหน้าของเพื่อน</Link> · <Link href="/admin" className="font-semibold underline">หน้า admin</Link></p>
    </>
  );
}
