# รีวิวบท Heap: เนื้อหามาจากไหน

ต้นฉบับ: `CN203-Lec01-Heaps-PriorityQueues.pdf` (52 หน้า) เลขหน้าในตารางคือหน้าของ PDF ไฟล์นี้
ตรวจโดยเทียบภาพหน้าสไลด์ทุกหน้า ไม่ใช่ข้อความที่ดึงออกมา (19 ธ.ค. 2569)

## แต่ละหัวข้อ

| หัวข้อ | หน้า URL | สไลด์หน้า | จากสไลด์ | เสริมเอง |
|---|---|---|---|---|
| 1.1 What is a heap? | `/learn/heap/1-1` | 3-5 | นิยาม complete binary tree + heap-order, max-heap/min-heap, รูปหน้า 4 (`[82,63,70,43,27,55]`, `[1,3,6,5,7,9]`), weakly ordered เทียบ BST | คำถาม InlineCheck เรื่องลูกซ้าย/ขวา |
| 1.2 Implementation of a heap | `/learn/heap/1-2` | 6-7 | เก็บใน array เริ่ม index 0, สูตร parent/leftChild/rightChild, ต้นไม้ 12 ตัวหน้า 6-7 | ⌊n/2⌋ ตัวแรกเป็น internal node ที่เหลือเป็น leaf (คำนวณจากสูตรลูก) |
| 1.3 Basic operations for a max-heap | `/learn/heap/1-3` | 8-17 | insert(10) หน้า 9-12, pseudocode insert หน้า 12, removeMax หน้า 13-14 และ 17, maxHeapify หน้า 15-16 | สอน maxHeapify ก่อน removeMax, กติกานับการเปรียบเทียบ (นับเฉพาะ key ที่เทียบจริง), preset จากการบ้านและกลางภาค 2/2565 ข้อ 2 |
| 1.4 Performance of a heap | `/learn/heap/1-4` | 18 | ความสูง ⌊log₂ n⌋, insert/removeMax เป็น O(log n) | ตัวเลื่อน n ให้เห็นเส้นทางขึ้นตอน insert และลงตอน removeMax ตามความสูง |
| 1.5 Heapsort | `/learn/heap/1-5` | 19-30 | แนวคิดแรกหน้า 20, แบบ in-place หน้า 21-25 (ตัวอย่าง `[1,2,7,14,8,16]`), heapSort หน้า 26/30, buildMaxHeap O(n) หน้า 27-29 | preset Hw02 ข้อ 1, เทสต์เทียบทุกรอบของหน้า 22-25 |
| 1.6 Priority queues | `/learn/heap/1-6` | 31-32 | นิยาม PQ, รูปหน้า 31 (อันดับ 1 ออกก่อน), total order relation หน้า 32 | ตัวจำลองรูปหน้า 31 ให้กด, อธิบายว่ารูปนี้เลขน้อยสำคัญกว่า |
| 1.7 Basic operations for a priority queue | `/learn/heap/1-7` | 33 | insert, removeMax, max, size, isEmpty | ปุ่มลองทั้ง 5 operation รวมกรณี PQ ว่าง |
| 1.8 Design a priority queue structure | `/learn/heap/1-8` | 34-37, 45 | แผนผัง PQItem/PQADT หน้า 34 และ 45, interface หน้า 35-36 | วาดแผนผังใหม่เป็น SVG |
| 1.9 Implementation of a priority queue | `/learn/heap/1-9` | 38-50 | sorted array หน้า 38-44 (insert หน้า 40/42, exception หน้า 41/44), heap หน้า 46-50 (private method หน้า 46, maxHeapify หน้า 48) | ตัวเล่นโค้ด insert หน้า 42 ด้วยตัวเลขของเราเอง (สไลด์ไม่มีตัวเลข), หมายเหตุว่าตรงนี้ priority เลขมากสำคัญกว่า |
| 1.10 Performance of a priority queue | `/learn/heap/1-10` | 51-52 | ตาราง big-O sorted array เทียบ heap | กรณีแย่สุดเขียนชัด, กราฟจำนวนงานตาม n (10 ถึง 10,000) |
| ควิซ | `/learn/heap/quiz` | ทั้งบท | แฟลชการ์ด 10 ใบสรุปจากเนื้อหาข้างบน, pseudocode ในโจทย์เรียงบรรทัดและเติมบรรทัดมาจาก listing ของสไลด์ | โจทย์สุ่มทุกแบบ เฉลยคำนวณจากเอนจิน, แนวกลางภาค 2/2565 ข้อ 1 (leaf/internal), แนว Hw01 ข้อ 6 (ถามย้อนว่าตัวไหน insert ล่าสุด) |

## ที่ตัดสินใจเอง

- ชื่อฟังก์ชันและ index ใช้ตามสไลด์ (เริ่ม 0, `leftChild(i) = 2i+1`) แม้ตำราอื่นเริ่ม 1
- Java ใช้การหารจำนวนเต็ม (ปัดลง) เว็บเขียนเป็น ⌊ ⌋ ผลเท่ากันเพราะค่าไม่ติดลบ
- สไลด์ 1.6 กับ 1.9 ใช้ทิศ priority ต่างกัน เว็บบอกไว้ทั้งสองที่ ไม่ได้แก้ให้เหมือนกัน
- จำนวนการเปรียบเทียบที่ข้อสอบชอบถามยังไม่มีเฉลยทางการ เว็บนับเฉพาะการเทียบ key ที่เกิดจริงและเขียนกติกาไว้ในหัวข้อ 1.3

## วิธีตรวจซ้ำ

1. เปิดหน้า PDF ตามคอลัมน์ "สไลด์หน้า" เทียบกับหน้า URL
2. pseudocode ทุกตัวอยู่ใน `src/lib/algorithms/heap.ts` และ `sortedPQ.ts` มี comment บอกหน้า
3. ตัวอย่างในสไลด์มีเทสต์ใน `tests/heap.test.ts` และ `tests/sorted-pq.test.ts`
