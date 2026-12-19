import { RequireLogin } from "@/components/account/RequireLogin";

export default function LearnLayout({ children }: { children: React.ReactNode }) {
  return <RequireLogin>{children}</RequireLogin>;
}
