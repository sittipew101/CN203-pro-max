import type { Metadata } from "next";
import { AccountTabs } from "@/components/account/AccountTabs";
import { RequireLogin } from "@/components/account/RequireLogin";
import { AdminTable } from "@/components/AdminTable";

export const metadata: Metadata = { title: "ผู้ดูแล" };

export default function AdminPage() {
  return (
    <RequireLogin>
      <AccountTabs current="admin" />
      <AdminTable />
    </RequireLogin>
  );
}
