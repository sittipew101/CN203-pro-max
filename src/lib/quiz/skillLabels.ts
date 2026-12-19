import { skillPrefix, topics } from "@/content/topics";
import { SKILL_LABEL as avl } from "./avlQuiz";
import { SKILL_LABEL as btree } from "./btreeQuiz";
import { SKILL_LABEL as graph } from "./graphQuiz";
import { SKILL_LABEL as hash } from "./hashQuiz";
import { SKILL_LABEL as heap } from "./heapQuiz";
import { SKILL_LABEL as sort } from "./sortQuiz";
import { SKILL_LABEL as t234 } from "./t234Quiz";

const labels: Record<string, string> = { ...heap, ...sort, ...avl, ...t234, ...btree, ...hash, ...graph };

/** ชื่อทักษะที่คนอ่านเข้าใจ เช่น "AVL Tree: เลือก case ของการหมุน" ไม่รู้จักก็คืน id เดิม */
export function skillName(skill: string, withTopic = false): string {
  const label = labels[skill] ?? skill;
  const t = withTopic ? topics.find((x) => skill.startsWith(`${skillPrefix[x.id]}-`)) : undefined;
  return t ? `${t.titleTh}: ${label}` : label;
}
