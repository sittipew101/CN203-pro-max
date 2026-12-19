import { RequireLogin } from "@/components/account/RequireLogin";

export default function HomeworkLayout({ children }: { children: React.ReactNode }) {
  return <RequireLogin>{children}</RequireLogin>;
}
