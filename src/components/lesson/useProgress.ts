"use client";

import { useSyncExternalStore } from "react";
import { topics } from "@/content/topics";
import { createProgress, type Progress } from "@/lib/progress";

const sectionIds = topics.flatMap((t) => t.sections.map((s) => s.id));
export const heapSectionIds = topics.find((t) => t.id === "heap")!.sections.map((s) => s.id);

const empty = createProgress(undefined, sectionIds);
let store: Progress | undefined;
const subs = new Set<() => void>();
const get = () => (store ??= createProgress(window.localStorage, sectionIds));

const bump = () => { version++; subs.forEach((f) => f()); };

export const progressActions = {
  markDone(id: string) { get().markDone(id); bump(); },
  record(qid: string, skill: string, ok: boolean) { get().record(qid, skill, ok); bump(); },
};

let version = 0;
const subscribe = (f: () => void) => { subs.add(f); return () => void subs.delete(f); };

/** server snapshot = -1 จึงยังไม่อ่าน localStorage ตอน hydrate หน้าจากเซิร์ฟเวอร์กับ render แรกตรงกัน */
export function useProgress(): { ready: boolean; progress: Progress } {
  const v = useSyncExternalStore(subscribe, () => version, () => -1);
  return { ready: v >= 0, progress: v >= 0 ? get() : empty };
}
