import type { Step } from "./step";

// a[0..n) คือ heap ส่วน a[n..] คือส่วนที่เรียงเสร็จแล้วใน heapSort
export interface HeapState {
  a: number[];
  n: number;
  // ระหว่าง insert: item ใหม่ยังไม่ได้เขียนลง A แค่ถือไว้ว่าจะลงที่ index p
  // ช่องใหม่ที่ยังไม่มีค่าเก็บเป็น NaN
  held?: { key: number; at: number };
}

export type HeapFn = "maxHeapify" | "buildMaxHeap" | "insert" | "removeMax" | "heapSort";

// คัดจากภาพสไลด์ Lec01 บรรทัดต่อบรรทัด
export const heapCode: Record<HeapFn, string[]> = {
  // หน้า 16
  maxHeapify: [
    "Algorithm maxHeapify(A, i)",
    "l = leftChild(i);",
    "r = rightChild(i);",
    "// find the item that has the greater",
    "// key value among nodes at index i, r and l",
    "if ( (l < n) && (key(A[l]) > key(A[i])) )",
    "    largest = l;",
    "else",
    "    largest = i;",
    "if ( (r < n) && (key(A[r]) > key(A[largest])) )",
    "    largest = r;",
    "if (largest != i)",
    "{",
    "    swap(A[i], A[largest]);",
    "    maxHeapify(A, largest);",
    "}",
  ],
  // หน้า 22
  buildMaxHeap: ["Algorithm buildMaxHeap(A)", "for (i=(n/2)-1; i >=0; i--)", "    maxHeapify(A, i)"],
  // หน้า 12
  insert: [
    "Algorithm insert(A, i)",
    "p = n++;",
    "while ( (p != 0) && (key(A[parent(p)]) < key(i)) )",
    "{",
    "    A[p] = A[parent(p)];",
    "    p = parent(p);",
    "}",
    "A[p] = i;",
  ],
  // หน้า 17
  removeMax: [
    "Algorithm removeMax(A)",
    "if (n < 1)",
    '    error("heap is empty");',
    "max = A[0];",
    "A[0] = A[--n];",
    "maxHeapify(A, 0);",
    "return max;",
  ],
  // หน้า 26
  heapSort: [
    "Algorithm heapSort(A)",
    "buildMaxHeap(A)",
    "for (i=n-1; i>=1; i--)",
    "    swap(A[0], A[i]);",
    "    n--;",
    "    maxHeapify(A, 0);",
  ],
};

type Vars = Record<string, string | number>;

// เก็บ step ระหว่างที่อัลกอริทึมซ้อนกันเรียก ตัวนับจึงต่อเนื่องข้ามการเรียก
class Trace {
  steps: Step<HeapState>[] = [];
  comparisons = 0;
  calls = 0;
  held?: { key: number; at: number };
  depth = -1; // ฟังก์ชันแต่ละตัว +1 ตอนเข้า -1 ตอนออก ตัวนอกสุดจึงเป็น 0
  constructor(
    public a: number[],
    public n: number,
  ) {}

  emit(code: HeapFn, line: number, vars: Vars, focus: number[], explain: string) {
    this.steps.push({
      code,
      line,
      depth: this.depth,
      state: { a: [...this.a], n: this.n, ...(this.held && { held: { ...this.held } }) },
      vars: { ...vars, n: this.n, comparisons: this.comparisons, calls: this.calls },
      focus: focus.filter((f) => f < this.n), // ลูกที่อยู่นอก heap ไม่ต้องไฮไลต์
      explain,
    });
  }

  // key(A[x]) > key(A[y]) นับเป็นการเปรียบเทียบหนึ่งครั้ง
  greater(x: number, y: number) {
    this.comparisons++;
    return this.a[x] > this.a[y];
  }

  swap(x: number, y: number) {
    [this.a[x], this.a[y]] = [this.a[y], this.a[x]];
  }
}

function heapify(t: Trace, i: number) {
  t.depth++;
  heapifyBody(t, i);
  t.depth--;
}

function heapifyBody(t: Trace, i: number) {
  const { a } = t;
  t.calls++;
  t.emit(
    "maxHeapify",
    0,
    { i },
    [i],
    i < t.n
      ? `เรียก maxHeapify(A, ${i}) จะดัน ${a[i]} ที่ index ${i} ลงไปจนกว่าจะไม่เล็กกว่าลูก`
      : `เรียก maxHeapify(A, ${i}) แต่ heap ไม่มี node ที่ index ${i} แล้ว`,
  );
  const l = 2 * i + 1;
  t.emit("maxHeapify", 1, { i, l }, [i, l], `ลูกซ้ายของ index ${i} อยู่ที่ 2*${i}+1 = ${l}`);
  const r = 2 * i + 2;
  t.emit("maxHeapify", 2, { i, l, r }, [i, r], `ลูกขวาอยู่ที่ 2*${i}+2 = ${r}`);

  let largest: number;
  if (l < t.n && t.greater(l, i)) {
    t.emit("maxHeapify", 5, { i, l, r }, [l, i], `ลูกซ้าย ${a[l]} มากกว่า ${a[i]}`);
    largest = l;
    t.emit("maxHeapify", 6, { i, l, r, largest }, [largest], `ตอนนี้ตัวที่ใหญ่สุดคือลูกซ้าย index ${l}`);
  } else {
    t.emit(
      "maxHeapify",
      5,
      { i, l, r },
      l < t.n ? [l, i] : [i],
      l < t.n ? `ลูกซ้าย ${a[l]} ไม่มากกว่า ${a[i]}` : `ไม่มีลูกซ้าย เพราะ l = ${l} ≥ n (${t.n}) ไม่มีลูกฝั่งนี้ จึงไม่ได้เทียบ`,
    );
    largest = i;
    t.emit("maxHeapify", 8, { i, l, r, largest }, [largest], `ตอนนี้ตัวที่ใหญ่สุดยังเป็นตัวเองที่ index ${i}`);
  }

  if (r < t.n && t.greater(r, largest)) {
    t.emit("maxHeapify", 9, { i, l, r, largest }, [r, largest], `ลูกขวา ${a[r]} มากกว่า ${a[largest]}`);
    largest = r;
    t.emit("maxHeapify", 10, { i, l, r, largest }, [largest], `ตัวที่ใหญ่สุดเปลี่ยนเป็นลูกขวา index ${r}`);
  } else {
    t.emit(
      "maxHeapify",
      9,
      { i, l, r, largest },
      r < t.n ? [r, largest] : [largest],
      r < t.n ? `ลูกขวา ${a[r]} ไม่มากกว่า ${a[largest]}` : `ไม่มีลูกขวา เพราะ r = ${r} ≥ n (${t.n}) ไม่มีลูกฝั่งนี้ จึงไม่ได้เทียบ`,
    );
  }

  if (largest !== i) {
    t.emit("maxHeapify", 11, { i, l, r, largest }, [i, largest], `largest (${largest}) ไม่ใช่ i (${i}) ต้องสลับ`);
    t.swap(i, largest);
    t.emit("maxHeapify", 13, { i, l, r, largest }, [i, largest], `สลับ ${a[largest]} กับ ${a[i]} ตัวที่ใหญ่กว่าขึ้นไปเป็นพ่อ`);
    t.emit(
      "maxHeapify",
      14,
      { i, l, r, largest },
      [largest],
      `${a[largest]} ลงมาอยู่ index ${largest} แล้ว อาจยังเล็กกว่าลูกใหม่ เลยเรียกซ้ำที่ index นี้`,
    );
    heapify(t, largest);
  } else {
    t.emit(
      "maxHeapify",
      11,
      { i, l, r, largest },
      [i],
      i >= t.n
        ? `largest == i (${i}) ไม่มีอะไรต้องทำ จบการเรียกนี้`
        : l >= t.n
          ? `index ${i} ไม่มีลูก largest จึงยังเป็น i (largest == i) จบการเรียกนี้`
          : `largest == i (${i}) เพราะ ${a[i]} ไม่เล็กกว่าลูก จึงหยุด subtree นี้เป็น max-heap จบการเรียกนี้`,
    );
  }
}

export function maxHeapify(a: number[], i: number, n = a.length): Step<HeapState>[] {
  if (n > a.length) throw new RangeError(`n (${n}) เกินความยาว array (${a.length})`);
  const t = new Trace([...a], n);
  heapify(t, i);
  return t.steps;
}

function build(t: Trace) {
  t.depth++;
  buildBody(t);
  t.depth--;
}

function buildBody(t: Trace) {
  t.emit("buildMaxHeap", 0, {}, [], `มอง A เป็น complete binary tree แล้วไล่ maxHeapify จาก internal node ตัวท้ายสุดขึ้นไปถึง root`);
  for (let i = Math.floor(t.n / 2) - 1; ; i--) {
    if (i < 0) {
      t.emit("buildMaxHeap", 1, { i }, [], `i = ${i} น้อยกว่า 0 จบ loop ตอนนี้ A เป็น max-heap แล้ว`);
      return;
    }
    t.emit("buildMaxHeap", 1, { i }, [i], `i = ${i} ยัง ≥ 0 ทำ node ที่ index ${i} (ตั้งแต่ index ${Math.floor(t.n / 2)} ไปเป็น leaf ทั้งหมด)`);
    t.emit("buildMaxHeap", 2, { i }, [i], `เรียก maxHeapify(A, ${i})`);
    heapify(t, i);
  }
}

export function buildMaxHeap(a: number[]): Step<HeapState>[] {
  const t = new Trace([...a], a.length);
  build(t);
  return t.steps;
}

export function insert(a: number[], key: number): Step<HeapState>[] {
  const t = new Trace([...a], a.length);
  t.depth = 0;
  t.emit("insert", 0, { i: key }, [], `จะใส่ ${key} ลงใน heap ที่มี ${t.n} ตัว`);
  let p = t.n++;
  t.a.push(NaN);
  t.held = { key, at: p };
  t.emit("insert", 1, { i: key, p }, [p], `เปิดช่องใหม่ท้าย array ที่ index ${p} (node สุดท้ายของ tree) แล้วเพิ่ม n เป็น ${t.n}`);
  for (;;) {
    const parent = (p - 1) >> 1;
    if (p === 0) {
      t.emit("insert", 2, { i: key, p }, [p], `p = 0 คือถึง root แล้ว หยุด`);
      break;
    }
    t.comparisons++;
    if (!(t.a[parent] < key)) {
      t.emit("insert", 2, { i: key, p }, [parent, p], `พ่อ ${t.a[parent]} ไม่น้อยกว่า ${key} heap-order ไม่เสียแล้ว หยุด`);
      break;
    }
    t.emit("insert", 2, { i: key, p }, [parent, p], `พ่อ ${t.a[parent]} น้อยกว่า ${key} ต้องขยับขึ้นต่อ`);
    t.a[p] = t.a[parent];
    t.emit("insert", 4, { i: key, p }, [parent, p], `เลื่อน ${t.a[p]} ลงมาที่ index ${p} ยังไม่ต้องเขียน ${key} เพราะอาจต้องขึ้นไปอีก`);
    p = parent;
    t.held = { key, at: p };
    t.emit("insert", 5, { i: key, p }, [p], `p ขยับขึ้นไปที่พ่อ index ${p}`);
  }
  t.a[p] = key;
  t.held = undefined;
  t.emit("insert", 7, { i: key, p }, [p], `เขียน ${key} ลงที่ index ${p} ครั้งเดียวตอนจบ`);
  return t.steps;
}

export function removeMax(a: number[]): Step<HeapState>[] {
  const t = new Trace([...a], a.length);
  t.depth = 0;
  t.emit("removeMax", 0, {}, [], `ดึงตัวที่ใหญ่สุดออก ซึ่งอยู่ที่ root (index 0) เสมอ`);
  if (t.n < 1) {
    t.emit("removeMax", 1, {}, [], `n = 0 heap ว่าง`);
    t.emit("removeMax", 2, {}, [], `ไม่มีอะไรให้ดึง แจ้ง error`);
    return t.steps;
  }
  t.emit("removeMax", 1, {}, [], `n = ${t.n} ไม่ว่าง ทำต่อได้`);
  const max = t.a[0];
  t.emit("removeMax", 3, { max }, [0], `จำ ${max} ไว้ก่อน เดี๋ยวคืนค่าตัวนี้`);
  t.n--;
  const last = t.a[t.n];
  t.a[0] = last;
  t.a.length = t.n;
  if (t.n === 0) {
    t.emit("removeMax", 4, { max }, [], `ลด n เหลือ 0 heap ว่างแล้ว ไม่มี node สุดท้ายให้ขึ้นมาแทน`);
    t.emit("removeMax", 5, { max }, [], `heap ว่าง maxHeapify(A, 0) จะไม่มีอะไรต้องทำ`);
  } else {
    t.emit("removeMax", 4, { max }, [0], `ลด n เหลือ ${t.n} แล้วย้าย ${last} จาก node สุดท้ายขึ้นมาไว้ที่ root`);
    t.emit("removeMax", 5, { max }, [0], `root อาจเล็กกว่าลูก เรียก maxHeapify(A, 0) ให้มันจมลงไป`);
  }
  heapify(t, 0);
  t.emit("removeMax", 6, { max }, [], `heap กลับมาถูกต้องแล้ว คืนค่า ${max}`);
  return t.steps;
}

export function heapSort(a: number[]): Step<HeapState>[] {
  const t = new Trace([...a], a.length);
  t.depth = 0;
  t.emit("heapSort", 0, {}, [], `เรียงจากน้อยไปมากใน array เดิม ไม่ต้องใช้ที่เพิ่ม (in-place)`);
  t.emit("heapSort", 1, {}, [], `ขั้นแรก เรียก buildMaxHeap(A) ให้ทั้ง array เป็น max-heap`);
  build(t);
  for (let i = t.n - 1; ; i--) {
    if (i < 1) {
      t.emit(
        "heapSort",
        2,
        { i },
        [],
        t.n === 0
          ? `i = ${i} น้อยกว่า 1 จบ array ว่างจึงไม่มีอะไรให้เรียง`
          : `i = ${i} น้อยกว่า 1 จบ ตัวที่เหลือตัวเดียวคือตัวเล็กสุด อยู่ถูกที่แล้ว`,
      );
      return t.steps;
    }
    t.emit("heapSort", 2, { i }, [0, i], `i = ${i} ยัง ≥ 1 ทำรอบต่อ`);
    t.swap(0, i);
    t.emit("heapSort", 3, { i }, [0, i], `สลับ root ${t.a[i]} (ตัวใหญ่สุดใน heap) ไปไว้ท้ายที่ index ${i} ซึ่งเป็นที่ของมันพอดี`);
    t.n--;
    t.emit("heapSort", 4, { i }, [i], `ลด n เหลือ ${t.n} ตั้งแต่ index ${t.n} ไปเรียงเสร็จแล้ว heap ไม่แตะอีก`);
    t.emit("heapSort", 5, { i }, [0], `${t.a[0]} ที่ขึ้นมาเป็น root อาจเล็กกว่าลูก เรียก maxHeapify(A, 0)`);
    heapify(t, 0);
  }
}

export function finalState(steps: Step<HeapState>[]): HeapState {
  return steps[steps.length - 1].state;
}

export function isMaxHeap(a: number[], n = a.length): boolean {
  for (let i = 0; i < n; i++) if (Number.isNaN(a[i]) || (i > 0 && a[(i - 1) >> 1] < a[i])) return false;
  return true;
}
