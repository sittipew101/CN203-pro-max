import type { Metadata } from "next";
import { AccountTabs } from "@/components/account/AccountTabs";
import { RequireLogin } from "@/components/account/RequireLogin";
import { FriendsList } from "@/components/FriendsList";

export const metadata: Metadata = { title: "เพื่อน" };

export default function FriendsPage() {
  return (
    <RequireLogin>
      <AccountTabs current="friends" />
      <h1 className="mt-10 text-6xl">เพื่อน</h1>
      <p className="mt-3 text-lg text-ink-soft">เห็นแค่ว่าเรียนจบกี่หัวข้อ ไม่เห็นผลควิซ คนที่ซ่อนความคืบหน้าจะไม่อยู่ในรายการ</p>
      <FriendsList />
    </RequireLogin>
  );
}
