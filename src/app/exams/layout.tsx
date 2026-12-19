import { RequireLogin } from "@/components/account/RequireLogin";

export default function ExamsLayout({ children }: { children: React.ReactNode }) {
  return <RequireLogin>{children}</RequireLogin>;
}
