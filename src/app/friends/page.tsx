import type { Metadata } from "next";
import { FriendsList } from "@/components/FriendsList";
import { PageTitle } from "@/components/PageTitle";

export const metadata: Metadata = { title: "เพื่อน" };

export default function FriendsPage() {
  return (
    <>
      <PageTitle th="เพื่อน" en="Friends"><p>ดูว่าเพื่อนเรียนจบกี่หัวข้อแล้ว เห็นแค่จำนวน ไม่เห็นผลควิซ คนที่ซ่อนความคืบหน้าจะไม่อยู่ในรายการ</p></PageTitle>
      <div className="mt-8"><FriendsList /></div>
    </>
  );
}
