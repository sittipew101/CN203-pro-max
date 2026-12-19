import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthPanel } from "@/components/AuthPanel";
import { Flower } from "@/components/Decor";

export const metadata: Metadata = { title: "เข้าสู่ระบบ" };

export default function LoginPage() {
  return (
    <section className="mx-auto flex max-w-xl flex-col items-center pt-6 text-center">
      <Flower className="w-32" />
      <h1 className="mt-14 text-5xl font-bold">เข้าสู่ระบบ</h1>
      <p className="mt-3 text-ink-soft">เข้าแล้วเริ่มเรียนได้เลย ความคืบหน้าจะตามไปทุกเครื่องที่ใช้</p>
      <div className="mt-9 flex w-full justify-center"><Suspense fallback={<p className="text-ink-soft" role="status">กำลังเช็คการเข้าสู่ระบบ</p>}><AuthPanel /></Suspense></div>
    </section>
  );
}
