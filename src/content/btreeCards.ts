// การ์ดทบทวนจากสไลด์ Lec03C และไฟล์ B-Tree Delete ทุกข้อมีที่มา ยกเว้นข้อที่ระบุว่าเป็นของเรา
import type { Card } from "./cards";

export const btreeCards: Card[] = [
  { id: "c-def", q: "B-tree คืออะไร", a: "search tree ที่ root มี key ≥ 1, node อื่นมี t − 1 ถึง 2t − 1 key (t คือ minimum degree, t ≥ 2) key แบ่งช่วงของ subtree และใบทุกใบลึกเท่ากัน (สไลด์หน้า 3-6)" },
  { id: "c-bounds", q: "ขอบเขตจำนวน key และลูกของ node ที่ไม่ใช่ root", a: "key: t − 1 ถึง 2t − 1 ลูก: t ถึง 2t node ที่มี 2t − 1 key เรียกว่า full (หน้า 6)" },
  { id: "c-234", q: "2-3-4 tree เกี่ยวกับ B-tree อย่างไร", a: "2-3-4 tree คือ B-tree ที่ t = 2 (หมายเหตุท้ายหน้า 6)" },
  { id: "c-why", q: "ทำไมต้องใช้ B-tree", a: "ออกแบบสำหรับเก็บบนดิสก์ ให้ node ใหญ่เท่า block เพื่อให้ต้นไม้เตี้ย การเข้าถึงดิสก์ซึ่งช้ากว่า CPU มากจึงเป็นสัดส่วนกับความสูง (หน้า 8-9)" },
  { id: "c-height", q: "ความสูงของ B-tree ที่เก็บ n key", a: "h ≤ log_t((n+1)/2) จึง O(log_t n) (หน้า 10-11)" },
  { id: "c-maxkeys", q: "B-tree minimum degree t สูง h เก็บ key ได้มากที่สุดเท่าไร", a: "ทุก node เต็ม: (2t)^(h+1) − 1 (เฉลย Hw05 ข้อ 1)" },
  { id: "c-assume", q: "ข้อสมมติของ operation ใน B-tree", a: "root อยู่ใน memory เสมอ และ node ที่ส่งเป็นพารามิเตอร์ต้อง disk-read มาแล้ว (หน้า 12)" },
  { id: "c-search", q: "ต้นทุนของ B-Tree-Search", a: "disk O(h) = O(log_t n) และ CPU O(th) = O(t log_t n) (หน้า 16)" },
  { id: "c-split", q: "B-Tree-Split-Child ทำอะไร", a: "แบ่ง child y ที่เต็ม (2t − 1 key) ที่ key_t[y] เป็นสอง node ละ t − 1 key key กลางขึ้นไปที่ parent x ซึ่งต้องไม่เต็ม (หน้า 18-20)" },
  { id: "c-splitcost", q: "ต้นทุนของ split", a: "CPU O(t) เพราะ loop คัดลอก disk O(1) คือ disk-write y, z, x (หน้า 22)" },
  { id: "c-ins", q: "insert ของ B-tree ทำอย่างไร", a: "ลงจาก root ถึงใบครั้งเดียว split ทุก node ที่เต็มระหว่างทาง (รวมใบ) แล้วใส่ key ที่ใบซึ่งไม่เต็ม (หน้า 23-25)" },
  { id: "c-rootsplit", q: "ถ้า root เต็มตอน insert", a: "สร้าง root ใหม่ว่าง ให้ root เดิมเป็นลูกตัวแรก แล้ว split ความสูงเพิ่ม 1 (หน้า 21, 24)" },
  { id: "c-del", q: "แนวคิดของ delete", a: "ไม่ให้ node ขาด: ทุก node ที่ลงไปถึง (ยกเว้น root) ต้องมี key ≥ t ก่อนลบ (หน้า 34-35)" },
  { id: "c-case3", q: "ลบ k ที่อยู่ใน internal node x (กรณี 3)", a: "y ที่นำหน้า k มี ≥ t key: แทนด้วย predecessor (3a) ไม่งั้น z ที่ตามหลังมี ≥ t key: แทนด้วย successor (3b) ไม่งั้นรวม y + k + z แล้วลบ k (3c) (หน้า 41-44)" },
  { id: "c-fill", q: "ลงไปลูกที่มีแค่ t − 1 key ตอน delete ต้องทำอะไร", a: "transfer จาก sibling ซ้ายถ้ามี ≥ t key, ไม่งั้น sibling ขวา, ไม่งั้น fusion กับ sibling ซ้าย (ถ้ามี) ไม่งั้นกับ sibling ขวา (หน้า 36-38 และบรรทัด 23-43 ของ DEL-NONMIN ในไฟล์ B-Tree Delete)" },
  { id: "c-rootdel", q: "หลัง delete แล้ว root ไม่เหลือ key", a: "ให้ root[T] ← c_1[root[T]] ความสูงลด 1 (B-TREE-DELETE บรรทัด 3-6 ในไฟล์ B-Tree Delete)" },
];
