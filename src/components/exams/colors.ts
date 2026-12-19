import type { Style } from "@/lib/examStats";

/** สีเรื่องตาม README ของ mockup: Graph ใช้สีเดียวกับ Heap, Hash ใช้สีเดียวกับ Sorting (ไม่ออกในชุดเดียวกัน) */
export const topicBg: Record<string, string> = {
  heap: "bg-t-heap", graph: "bg-t-heap", sorting: "bg-t-sort", hash: "bg-t-sort",
  avl: "bg-t-avl", "tree-234": "bg-t-234", btree: "bg-t-btree", "red-black": "bg-t-rb",
};
export const topicLabel: Record<string, string> = {
  heap: "Heap", graph: "Graph", sorting: "Sorting", hash: "Hash", avl: "AVL", "tree-234": "2-3-4", btree: "B-Tree", "red-black": "Red-Black",
};
export const styleBg: Record<Style, string> = { trace: "bg-t-heap", calc: "bg-t-btree", why: "bg-t-234", code: "bg-t-sort" };
