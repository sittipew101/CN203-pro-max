# รีวิวบท 2-3-4 Tree: เนื้อหามาจากไหน

ต้นฉบับ: `CN203-Lec03B-234-Trees.pdf` (34 หน้า) และ `CN203-Lec03B-234-Trees-TopDownDeletion.pdf` (2 หน้า ข้อความสแกนของโน้ตวิชาอื่น ใช้เฉพาะส่วนอธิบาย delete แบบ top-down) เลขหน้าในตารางคือหน้าของ PDF แรก
ตรวจโดยเทียบภาพหน้าสไลด์ (render ด้วย Ghostscript ไม่ใช่ข้อความที่ดึงออกมา) 19 ธ.ค. 2569
ภาพหน้าสไลด์ที่ใช้ตรวจ: ทุกหน้า 1-34, เอกสาร TopDownDeletion ทั้ง 2 หน้า, Hw04 โจทย์และเฉลยทุกข้อ, Hw05 ข้อ 1-2

## แต่ละหัวข้อ

| หัวข้อ | หน้า URL | สไลด์หน้า | จากสไลด์ | เสริมเอง |
|---|---|---|---|---|
| 3b.1 Multi-way search trees | `/learn/tree-234/3b-1` | 3-7 | นิยาม order m, d ลิงก์ d−1 key, BST = order 2 | InlineCheck |
| 3b.2 Searching in a multi-way search tree | `/learn/tree-234/3b-2` | 8-11 | ขั้นตอนค้นหา, ตัวอย่างค้นหา 62 (สำเร็จ) และ 51 (ไม่สำเร็จ) | ภาพต้นไม้หน้า 10-11 เดินทีละขั้น (`multiway.ts`) |
| 3b.3 Performance of a search | `/learn/tree-234/3b-3` | 12 (และ 16) | O(m)/O(log m) ต่อ node, O(hm)/O(h log m) | หมายเหตุว่า h ไม่มีขอบบนใน multi-way ธรรมดา |
| 3b.4 2-3-4 trees | `/learn/tree-234/3b-4` | 13-14 | นิยาม, balance/depth property, 2/3/4-node, ตัวอย่างหน้า 14 | แกลเลอรีต้นไม้ที่ถูก/ผิด ตัดสินด้วย `is234` จริง |
| 3b.5 Height of a 2-3-4 tree | `/learn/tree-234/3b-5` | 15 | ทฤษฎีบท h = O(log n), พิสูจน์ n ≥ 2^(h+1)−1 | ตัวเลื่อน h แสดง key น้อยสุด/มากสุด (4^(h+1)−1 จาก Hw04 ข้อ 1-2) |
| 3b.6 Searching in a 2-3-4 tree | `/learn/tree-234/3b-6` | 16 | O(h·3) หรือ O(h log 3), O(log n) | ตัวเล่น search (listing ของเรา) |
| 3b.7 Inserting a new key | `/learn/tree-234/3b-7` | 17-21 | insert ที่ใบ, overflow เป็น 5-node, split (k1k2 / k3 ขึ้น / k4), ตัวอย่าง 27, 30, Ex1, Ex2 | ตัวเล่น bottom-up พร้อม preset หน้า 17, 19, 20 (Ex1), 21 และ Hw04 ข้อ 3 |
| 3b.8 Analysis of the insertion | `/learn/tree-234/3b-8` | 22 | (ก) O(log n) (ข) O(1) (ค) split ได้ O(log n) ครั้ง | InlineCheck |
| 3b.9 Bottom-up and top-down insertion | `/learn/tree-234/3b-9` | 23-26 | อธิบายสองแบบ, top-down: split ทุก 4-node บนทาง key กลางขึ้น, ตัวอย่าง insert 30 | ตัวเทียบสองแบบข้างกัน, ตัวเล่น top-down, Hw04 ข้อ 4ก-ข |
| 3b.10 Deleting a key | `/learn/tree-234/3b-10` | 27-31 + เอกสาร TopDownDeletion | แทนด้วย successor, underflow, transfer (case 1), fusion (case 2), ลามขึ้น, ตัวอย่างหน้า 27, 29, 30, 31 | ตัวเล่น bottom-up กับ top-down, Hw04 ข้อ 5-6, ตัวอย่าง delete 40 ของเอกสาร TopDownDeletion |
| 3b.11 Analysis of the deletion | `/learn/tree-234/3b-11` | 32 | (ก) O(log n) (ข) O(1) (ค) fusion ต่อกัน O(log n) ครั้ง | InlineCheck |
| 3b.12 Summary | `/learn/tree-234/3b-12` | 33-34 | เตี้ยกว่า AVL/BST, top-down ผ่านรอบเดียว, ข้อเสียของ node 3 ชนิด | |
| ควิซ | `/learn/tree-234/quiz` | ทั้งบท | แฟลชการ์ด 14 ใบ | โจทย์สุ่ม 10 แบบ เฉลยคำนวณจากเอนจิน |

## ที่สไลด์กำกวมหรือไม่มี

- **ไม่มี pseudocode ในสไลด์** listing ทั้ง 5 ตัว (`insertBU`, `insertTD`, `removeBU`, `removeTD`, `search`) เป็นของเราเรียบเรียงจากหน้า 17-31 และเอกสาร TopDownDeletion
- **เลือก sibling** เมื่อ transfer ได้ทั้งซ้ายและขวา หรือต้อง fusion ได้ทั้งสองข้าง สไลด์ไม่บอก เอนจินเลือกซ้ายก่อน (แล้วจึงขวา) เทสต์ที่อิง Hw04 และเอกสารไม่ชนกรณีนี้ โจทย์ควิซเลี่ยงด้วย `vars.tie`
- **split ต่างกันสองแบบ**: bottom-up split 5-node (k3 ขึ้น), top-down split 4-node (key กลางขึ้น) ตรงตามหน้า 19 และ 24-25 และเฉลย Hw04 ข้อ 3-4
- **ข้อสอบ**: ไม่ได้ยืนยันว่าข้อสอบกำหนดแบบไหน ตัวเล่นและควิซรองรับทั้งสองแบบ ตามโจทย์ Hw04 ที่ระบุ Bottom-Up (ข้อ 3, 5, 6) และ Top-Down (ข้อ 4)
- **TopDownDeletion**: เป็นโน้ต CS 61B (วิชาอื่น) ที่อยู่คู่กับสไลด์ ใช้เฉพาะขั้นตอน delete (transfer/fusion/ยุบ root) ตัวอย่าง 40 → ผลเป็น root `20 42 62` เขียนเป็นเทสต์
- **Hw05** อยู่ในบท B-Tree (ข้อ 2ก ใช้สูตรความสูงของ 2-3-4 tree จึงอ้างในควิซ `exam-nh` ด้วย)

- **ข้อความของเราที่ไม่อยู่ในสไลด์** (ระบุในบทเรียนแล้ว): h ของ multi-way ธรรมดาไม่มีขอบบน, ช่วงของ h จาก n, ช่วงจำนวนใบ 2^h-4^h (มาจาก TopDownDeletion), ตัวอย่าง search 35/17 บนต้นไม้หน้า 14, นับ 3(h+1) ครั้ง
- **เนื้อหาสไลด์ที่ไม่ได้ทำภาพ**: ตัวอย่างต้นไม้ order 4 และ BST หน้า 5, 7 กับรูปจำนวน key ต่อชั้นหน้า 15

## เทสต์

- `tests/tree234.test.ts`: ตัวอย่างสไลด์ (insert 27/30, Ex1, Ex2, top-down insert 30, delete 24/10/15/14), Hw04 ข้อ 3, 4ก, 4ข, 5, 6, เอกสาร TopDownDeletion (delete 40), multi-way search หน้า 10-11, สุ่ม 440 ชุด (BU และ TD อย่างละ 220 ชุด ปน insert/delete) เช็คว่าเป็น 2-3-4 tree ถูกนิยามและ inorder = เซตที่ถูกต้องทุกครั้ง, top-down ไม่เคยมี node 4 key ระหว่างทาง, top-down delete ไม่เคยมี node ว่างระหว่างทาง
- `tests/t234-quiz.test.ts`: 200 seed ต่อแบบโจทย์, เฉลยตรงกับเอนจิน, ตัวเลือกไม่ซ้ำ, ตอบผิดมีเหตุผล, ผลของวิธีอื่นและผลก่อนแก้ถูกอธิบายว่าเป็นอะไร

## ที่ตัดสินใจเอง

- ไม่ทำโจทย์ "ทายบรรทัดถัดไป" และ "เติมบรรทัดที่หาย" เพราะสไลด์ไม่มี listing ต้นฉบับ
- ต้นไม้ที่ผู้ใช้ใส่เองสร้างด้วย insert แบบ bottom-up จำกัด 16 key
- แนวข้อสอบเก่าในควิซ: Hw04 ข้อ 1-6 (ข้อสอบกลางภาค/ปลายภาค 2547-2557) และ Hw05 ข้อ 2ก (ปลายภาค 2555) ยังไม่ได้อ่านข้อสอบเก่าฉบับเต็มของ 2-3-4 tree นอกเหนือจากที่อยู่ใน Hw04
