"use client";

import { useSearchParams } from "next/navigation";
import { parseExamQuery, type Kind, type Tab } from "@/lib/examStats";
import { ExamsFrame } from "./ExamsFrame";

export function ExamsShell({ panels }: { panels: Record<Kind, Record<Tab, React.ReactNode>> }) {
  const { kind, tab } = parseExamQuery(useSearchParams());
  return <ExamsFrame kind={kind} tab={tab} panels={panels} />;
}
