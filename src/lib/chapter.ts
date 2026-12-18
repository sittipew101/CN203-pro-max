import { topics, type TopicId } from "@/content/topics";

// URL ของแต่ละหัวข้อ: /learn/<topic>/<slug> โดย slug = id ที่ตัด "<topic>-" ออก (heap-1-3 → 1-3)
// id เดิมยังเป็นกุญแจของความคืบหน้า จึงห้ามเปลี่ยน id

const topic = (t: TopicId) => topics.find((x) => x.id === t)!;

export const sectionSlug = (id: string) => id.slice((topics.find((t) => id.startsWith(`${t.id}-`))?.id.length ?? id.indexOf("-")) + 1);
export const sectionHref = (t: TopicId, id: string) => `/learn/${t}/${sectionSlug(id)}`;
export const quizHref = (t: TopicId) => `/learn/${t}/quiz`;

export const sectionFromSlug = (t: TopicId, slug: string) => topic(t).sections.find((s) => sectionSlug(s.id) === slug);

export function neighbors(t: TopicId, slug: string) {
  const list = topic(t).sections;
  const k = list.findIndex((s) => sectionSlug(s.id) === slug);
  const link = (i: number) => ({ href: sectionHref(t, list[i].id), label: `${list[i].no} ${list[i].title}` });
  return {
    prev: k > 0 ? link(k - 1) : null,
    next: k < list.length - 1 ? link(k + 1) : { href: quizHref(t), label: "ควิซท้ายบท" },
  };
}

/** หัวข้อแรกที่ยังไม่ได้กด "จบหัวข้อนี้" ถ้าจบหมดแล้วไปควิซ */
export function nextUnfinished(t: TopicId, ids: string[], done: Set<string>) {
  const id = ids.find((i) => !done.has(i));
  return id ? sectionHref(t, id) : quizHref(t);
}
