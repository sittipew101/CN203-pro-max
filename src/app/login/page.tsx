import type { Metadata } from "next";
import Link from "next/link";
import { AuthPanel } from "@/components/AuthPanel";
import { Flower } from "@/components/Decor";

export const metadata: Metadata = { title: "เข้าสู่ระบบ" };

export default function LoginPage() {
  return (
    <section className="mx-auto flex max-w-xl flex-col items-center pt-6 text-center">
      <Flower className="w-32" />
      <h1 className="mt-6 text-5xl font-bold">เข้าสู่ระบบ</h1>
      <p className="mt-3 text-ink-soft">เข้าแล้วเริ่มเรียนได้เลย ความคืบหน้าจะตามไปทุกเครื่องที่ใช้ ผู้ดูแลเว็บเห็นว่าคุณเรียนถึงไหนและผลควิซ ส่วนเพื่อนเห็นแค่จำนวนหัวข้อที่เรียนจบ</p>
      <div className="mt-8 w-full text-left"><AuthPanel /></div>
      <p className="mt-6 text-ink-soft"><Link href="/friends" className="font-semibold underline">ความคืบหน้าของเพื่อน</Link> · <Link href="/admin" className="font-semibold underline">หน้า admin</Link></p>
    </section>
  );
}
