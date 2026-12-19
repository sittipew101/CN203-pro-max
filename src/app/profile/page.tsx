import type { Metadata } from "next";
import { PageTitle } from "@/components/PageTitle";
import { ProfileView } from "@/components/ProfileView";

export const metadata: Metadata = { title: "โปรไฟล์" };

export default function ProfilePage() {
  return (
    <>
      <PageTitle th="โปรไฟล์" en="Profile"><p>ข้อมูลของคุณและความคืบหน้าคร่าว ๆ ของทุกบท</p></PageTitle>
      <div className="mt-8"><ProfileView /></div>
    </>
  );
}
