// การ์ดทบทวนจากสไลด์ Lec04 และเอกสาร How to design ทุกข้อมีที่มา ยกเว้นข้อที่ระบุว่าเป็นของเรา
import type { Card } from "./cards";

export const hashCards: Card[] = [
  { id: "c-def", q: "hash table คืออะไร", a: "โครงสร้างข้อมูลที่ insert และ search เร็วมาก ในอุดมคติ O(1) โดยใช้ hash function h แปลง key k เป็น index i = h(k) ของ array ขนาด N (สไลด์หน้า 3)" },
  { id: "c-perf", q: "ประสิทธิภาพของ hash table ขึ้นกับอะไร", a: "(a) hash function กระจาย key ลง [0, N−1] สม่ำเสมอ (b) ขนาดตารางไม่น้อยกว่าจำนวน item (หน้า 4)" },
  { id: "c-coll", q: "collision คืออะไร", a: "key สองตัวที่ต่างกัน (k_i ≠ k_j) ได้ index เดียวกัน h(k_i) = h(k_j) ทำให้ insert/search ช้าลง (หน้า 5)" },
  { id: "c-hf", q: "hash function ที่นิยมและข้อแนะนำเรื่อง N", a: "h(k) = k mod N โดย N ควรเป็นจำนวนเฉพาะเพื่อกระจายค่า ถ้าไม่เป็นจำนวนเฉพาะ รูปแบบซ้ำของ key ทำให้ชนมากขึ้น (หน้า 6)" },
  { id: "c-use", q: "hash table เหมาะกับงานแบบไหน", a: "รู้จำนวน item ล่วงหน้า และหลังเก็บแล้วทำแต่ search การลบหรือขยายตารางแพง (หน้า 7)" },
  { id: "c-load", q: "load factor L คืออะไร", a: "L = จำนวน item ที่ต้องการเก็บ / ขนาดตาราง บอกระดับการชน (หน้า 11) ในตัวอย่าง 50,000 / 260 ≈ 192" },
  { id: "c-two", q: "วิธีแก้ collision มีกี่แบบ", a: "สองแบบ: separate chaining และ open addressing (หน้า 15, 17) ในทางปฏิบัติยอมให้ชนบ้างเพื่อให้ตารางเล็กลง (หน้า 14)" },
  { id: "c-chain", q: "separate chaining ทำอย่างไร", a: "แต่ละช่องเป็น linked list key ที่ได้ index เดียวกันต่อใน list เดียวกัน (หน้า 16) ตัวอย่างในสไลด์ใส่ที่หัวรายการ" },
  { id: "c-open", q: "open addressing ทำอย่างไร", a: "ถ้าช่อง h(k) ถูกใช้แล้ว หาช่องอื่นในตารางตามวิธี linear, quadratic หรือ double hashing (หน้า 17)" },
  { id: "c-probe", q: "probe และ probe length คืออะไร", a: "probe คือการเข้าถึงช่องของตารางหนึ่งครั้ง probe length ของ key คือจำนวนครั้งจนเจอช่องว่างตอน insert หรือจนเจอ key ตอน search (หน้า 18)" },
  { id: "c-lin", q: "linear probing และปัญหา", a: "h'(k, i) = (h(k) + i) mod N ปัญหา primary clustering: key ที่ชนกันจับกลุ่มต่อกัน ตารางเต็มแล้ว cluster ยาว probe length เพิ่ม (หน้า 21, 23)" },
  { id: "c-quad", q: "quadratic probing และปัญหา", a: "h'(k, i) = (h(k) + i²) mod N ลด primary clustering (Hw07 ข้อ 1ข: probe length เฉลี่ยน้อยกว่า linear) แต่ key ที่ h(k) เท่ากันเดินตามลำดับเดียวกัน เรียก secondary clustering (หน้า 24, 26)" },
  { id: "c-dbl", q: "double hashing", a: "h'(k, i) = (h1(k) + i·h2(k)) mod N, h1(k) = k mod N, h2(k) = ค่าคงที่ − (k mod ค่าคงที่) ค่าคงที่เป็นจำนวนเฉพาะที่น้อยกว่า N ลำดับขึ้นกับ key (หน้า 27)" },
  { id: "c-sum", q: "ข้อเสียของ hash table", a: "ใช้ array (ต้องรู้จำนวนล่วงหน้า), ขยายตารางต้อง rehash แพง, เดินผ่าน item ตามลำดับไม่สะดวก, การลบทำให้เกิดช่องว่างใน sequence (หน้า 29)" },
  { id: "c-avg", q: "ค่าเฉลี่ย probe ของ search แบบไม่เจอ", a: "chaining 1 + L, linear 1/2 + 1/(2(1−L)²), quadratic และ double 1/(1−L) (หน้า 30)" },
  { id: "c-avg2", q: "ค่าเฉลี่ย probe ของ search แบบเจอ", a: "chaining 1 + L/2, linear 1/2 + 1/(2(1−L)), quadratic และ double (1/L) ln(1/(1−L)) (หน้า 30)" },
  { id: "c-design", q: "ออกแบบขนาดตารางจากเงื่อนไข probe", a: "แก้สมการสูตรหา L (เลือก L < 1) แล้ว N ≥ n/L และเลือก N เป็นจำนวนเฉพาะ เช่น n = 8, L ≤ 0.5 ได้ N ≥ 16 เลือก 17 (เอกสาร How to design และ Hw08 ข้อ 2ก)" },
];
