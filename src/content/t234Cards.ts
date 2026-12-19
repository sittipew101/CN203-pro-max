// การ์ดทบทวนจากสไลด์ Lec03B และเอกสาร TopDownDeletion ทุกข้อมีที่มาในสไลด์ ยกเว้นข้อที่ระบุว่าเป็นของเรา
import type { Card } from "./cards";

export const t234Cards: Card[] = [
  { id: "c-def", q: "2-3-4 tree คืออะไร", a: "multi-way search tree order 4 ที่มี balance property (internal node ทุกตัวมีลิงก์ไป subtree ที่ไม่ว่างครบ) และ depth property (ใบทุกใบลึกเท่ากัน) (สไลด์หน้า 13)" },
  { id: "c-nodes", q: "node ของ 2-3-4 tree มีกี่แบบ", a: "2-node (1 key, 2 ลิงก์), 3-node (2 key, 3 ลิงก์), 4-node (3 key, 4 ลิงก์) (หน้า 13)" },
  { id: "c-multi", q: "node ที่มี d ลิงก์ในต้นไม้ order m เก็บกี่ key", a: "d − 1 key โดย 2 ≤ d ≤ m (หน้า 4) BST คือ order 2 (หน้า 7)" },
  { id: "c-h", q: "ความสูงของ 2-3-4 tree ที่เก็บ n key", a: "O(log n): n ≥ 2^(h+1) − 1 จึง h ≤ log₂(n+1) − 1 (หน้า 15)" },
  { id: "c-search", q: "ค้นหาใน 2-3-4 tree ใช้เวลาเท่าไร", a: "O(h·3) ถ้าไล่เทียบใน node หรือ O(h log 3) ถ้า binary search และเพราะ h = O(log n) ได้ O(log n) (หน้า 16)" },
  { id: "c-split", q: "insert แบบ bottom-up: node ล้นเป็น 5-node ทำอย่างไร", a: "split: v′ เป็น 3-node เก็บ k1 k2, v″ เป็น 2-node เก็บ k4 และ k3 ขึ้นไปใส่พ่อ (สร้าง root ใหม่ถ้า v เป็น root) overflow อาจลามขึ้นไป (หน้า 19)" },
  { id: "c-td-ins", q: "insert แบบ top-down ทำอย่างไร", a: "ลงตามเส้นทางค้นหา เจอ 4-node ตัวไหน split ทันที (key กลางขึ้นไปหาพ่อ ที่เหลือแยกเป็นสองลูก) จึงไม่เคยใส่ลงใน node ที่เต็ม (หน้า 24)" },
  { id: "c-ins-cost", q: "insert ใช้เวลาเท่าไร และ split ได้กี่ครั้ง", a: "O(log n) เพราะหาใบ O(log n) ใส่ key O(1) และ split ครั้งละ O(1) ได้สูงสุด O(log n) ครั้ง (หน้า 22)" },
  { id: "c-del-succ", q: "ลบ key ที่อยู่ใน internal node ทำอย่างไร", a: "เอา inorder successor (หรือ predecessor) มาแทน แล้วลบ successor ที่ใบ (หน้า 27)" },
  { id: "c-transfer", q: "transfer ใช้เมื่อไรและทำอย่างไร", a: "เมื่อ node ที่ underflow มี sibling ที่ติดกันเป็น 3-node หรือ 4-node: key ของพ่อลงมาที่ node ที่ขาด และ key ของ sibling ขึ้นไปที่พ่อ จบ ไม่ลามต่อ (หน้า 29)" },
  { id: "c-fusion", q: "fusion ใช้เมื่อไรและทำอย่างไร", a: "เมื่อ sibling ที่ติดกันเป็น 2-node หมด: รวม v กับ sibling และ key ของพ่อที่คั่นอยู่เป็น node เดียว พ่อเสีย key อาจ underflow ต่อ (หน้า 30-31)" },
  { id: "c-del-cost", q: "delete ใช้เวลาเท่าไร", a: "O(log n): หา node O(log n), ลบ O(1), fusion ต่อกันได้สูงสุด O(log n) ครั้งครั้งละ O(1) (หน้า 32)" },
  { id: "c-td-del", q: "delete แบบ top-down (เอกสาร TopDownDeletion) ต่างจาก bottom-up อย่างไร", a: "แก้ node ที่มี key เดียว (ที่ไม่ใช่ root) ด้วย transfer หรือ fusion ก่อนลงไปถึง ทำให้ใบที่ถึงมีอย่างน้อย 2 key แล้วลบได้เลย ใช้ผ่านต้นไม้รอบเดียว" },
  { id: "c-tie", q: "ถ้า transfer ได้ทั้งสองข้าง เลือกข้างไหน", a: "สไลด์ไม่ระบุ (ของเรา: เลือกซ้ายก่อน) โจทย์ในควิซเลี่ยงกรณีนี้" },
];
