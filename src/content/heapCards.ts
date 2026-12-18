// การ์ดทบทวนจากสไลด์ Lec01 ทุกข้อมีที่มาในสไลด์ ตอบแบบจำได้/ยังไม่ได้ (ตัดสินเอง)
export interface Card { id: string; q: string; a: string }

export const heapCards: Card[] = [
  { id: "c-def", q: "heap ต้องมีคุณสมบัติอะไรบ้าง", a: "เป็น complete binary tree และมี heap-order property (max-heap: พ่อ ≥ ลูก, min-heap: พ่อ ≤ ลูก)" },
  { id: "c-root", q: "max-heap เก็บตัวที่ใหญ่สุดไว้ที่ไหน และอยู่ index อะไรใน array", a: "ที่ root ซึ่งอยู่ index 0 เสมอ" },
  { id: "c-weak", q: "ใน heap ลูกซ้ายต้องน้อยกว่าลูกขวาไหม", a: "ไม่ต้อง heap กำหนดแค่พ่อกับลูก (weakly ordered) ตามแต่ละเส้นทางจาก root ลง leaf ค่าเรียงจากมากไปน้อย แต่ไม่ได้กำหนดว่าซ้ายหรือขวาใหญ่กว่า" },
  { id: "c-index", q: "node ที่ index i มีพ่อกับลูกอยู่ที่ index อะไร", a: "parent(i) = (i − 1) / 2 (หารจำนวนเต็ม), leftChild(i) = 2i + 1, rightChild(i) = 2i + 2" },
  { id: "c-leaf", q: "heap ที่มี n ตัว node ไหนเป็น leaf และ buildMaxHeap เริ่มทำที่ index ไหน", a: "A[⌊n/2⌋] ถึง A[n−1] เป็น leaf ทั้งหมด buildMaxHeap เริ่มที่ i = ⌊n/2⌋ − 1 แล้วลดลงถึง 0" },
  { id: "c-cost", q: "insert กับ removeMax ใช้เวลาเท่าไรในกรณีแย่สุด เพราะอะไร", a: "O(log n) เพราะ heap เป็น complete binary tree ความสูงจึง O(log n) และทั้งสองดัน item ไปตามทางเดียวจาก root ถึง leaf" },
  { id: "c-pre", q: "ก่อนเรียก maxHeapify(A, i) ต้องรู้อะไรเกี่ยวกับ tree", a: "subtree ที่ root เป็น leftChild(i) และ rightChild(i) ต้องเป็น max-heap อยู่แล้ว มีแค่ A[i] ที่อาจเล็กกว่าลูก" },
  { id: "c-sort", q: "heapSort แบบเวอร์ชันที่สอง (buildMaxHeap แล้วสลับ root ไปท้าย) เป็น in-place ไหม และใช้เวลาเท่าไร", a: "เป็น in-place ใช้ array เดิม ไม่ต้องมีที่เพิ่ม เวลา O(n log n) ในกรณีแย่สุด (buildMaxHeap O(n) + maxHeapify (n−1) ครั้ง ครั้งละ O(log n))" },
  { id: "c-pq", q: "priority queue แบบ sorted array กับแบบ heap: insert และ removeMax ใช้เวลาเท่าไร", a: "sorted array: removeMax O(1), insert O(n) ในกรณีแย่สุด  heap: insert และ removeMax เป็น O(log n) ทั้งคู่" },
];
