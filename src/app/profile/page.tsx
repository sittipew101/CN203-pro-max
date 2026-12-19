import type { Metadata } from "next";
import { Suspense } from "react";
import { AccountTabs } from "@/components/account/AccountTabs";
import { ProfilePage } from "@/components/account/ProfilePage";
import { RequireLogin } from "@/components/account/RequireLogin";

export const metadata: Metadata = { title: "โปรไฟล์" };

export default function Profile() {
  return (
    <RequireLogin>
      <h1 className="sr-only">โปรไฟล์</h1>
      <AccountTabs current="profile" />
      <Suspense><ProfilePage /></Suspense>
    </RequireLogin>
  );
}
