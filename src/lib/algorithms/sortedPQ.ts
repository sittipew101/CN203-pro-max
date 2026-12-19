import type { Step } from "./step";

// PQ แบบ sorted array (สไลด์หน้า 42) ตัว priority มากสุดอยู่ท้าย array เทียบ priority ด้วยตัวเลขตรง ๆ แทน compareTo
export interface SortedState {
  a: number[]; // ช่องที่ยังไม่มีค่า = NaN
  n: number; // nItems
  held: number; // newItem ที่ยังไม่ได้วาง
  j?: number;
}

// คัดจากภาพสไลด์หน้า 42 บรรทัดต่อบรรทัด (หัว method เป็นบรรทัด 0)
export const sortedCode = [
  "public void insert(PQItem newItem) throws PQFullException",
  "{ if (nItems == item.length)",
  '      throw new PQFullException("PQ is full.");',
  "  if (isEmpty())",
  "      item[nItems++] = newItem; // insert at index 0 for the first item",
  "  else",
  "  {   int j;",
  "      for (j=nItems-1; j>=0; j--)",
  "        if (item[j].compareTo(newItem) > 0)",
  "            item[j+1] = item[j]; //priority(item[j]) > priority(newItem)",
  "        else",
  "            break; // find where to insert",
  "      item[j+1] = newItem;",
  "      nItems++;",
  "  }",
  "}",
];

/** items ต้องเรียงจากน้อยไปมากอยู่แล้ว ความจุ = items.length + 1 จึงไม่เต็ม */
export function sortedInsert(items: number[], x: number): Step<SortedState>[] {
  const a = [...items, NaN];
  let n = items.length;
  let comparisons = 0;
  let shifts = 0;
  const steps: Step<SortedState>[] = [];
  const emit = (line: number, focus: number[], explain: string, j?: number) =>
    steps.push({
      code: "sortedInsert", line, depth: 0,
      state: { a: [...a], n, held: x, ...(j !== undefined && { j }) },
      vars: { nItems: n, comparisons, shifts, ...(j !== undefined && { j }) },
      focus, explain,
    });

  emit(0, [], `จะใส่ ${x} ลง PQ ที่เรียงไว้แล้ว ตัวมากสุดอยู่ท้าย`);
  emit(1, [], `nItems (${n}) ยังไม่เท่าความจุ (${a.length}) ไม่เต็ม ไม่ต้องโยน exception`);
  emit(3, [], n === 0 ? "PQ ว่างอยู่" : `PQ ไม่ว่าง มี ${n} ตัว`);
  if (n === 0) {
    a[0] = x;
    n = 1;
    emit(4, [0], `ตัวแรก วางที่ index 0 เลย แล้ว nItems เป็น 1`);
    return steps;
  }
  let j = n - 1;
  for (;;) {
    if (j < 0) {
      emit(7, [], `j = ${j} น้อยกว่า 0 ทุกตัวมากกว่า ${x} หมด ออกจาก loop`, j);
      break;
    }
    emit(7, [j], `j = ${j} ยัง ≥ 0 ดู item[${j}]`, j);
    comparisons++;
    if (a[j] > x) {
      emit(8, [j], `${a[j]} มากกว่า ${x} ต้องอยู่ทางขวาของ ${x}`, j);
      a[j + 1] = a[j];
      shifts++;
      emit(9, [j, j + 1], `เลื่อน ${a[j]} จาก index ${j} ไป ${j + 1}`, j);
      j--;
    } else {
      emit(8, [j], `${a[j]} ไม่มากกว่า ${x}`, j);
      emit(11, [j], `เจอที่แล้ว ${x} ต้องอยู่ถัดจาก index ${j} break`, j);
      break;
    }
  }
  a[j + 1] = x;
  emit(12, [j + 1], `วาง ${x} ที่ index ${j + 1}`, j);
  n++;
  emit(13, [j + 1], `nItems เพิ่มเป็น ${n} เลื่อนไป ${shifts} ตัว เทียบ ${comparisons} ครั้ง`, j);
  return steps;
}
