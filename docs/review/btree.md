# รีวิวบท B-Trees: เนื้อหามาจากไหน

ต้นฉบับ: `CN203-Lec03C-B-Trees.pdf` (45 หน้า) และ `CN203-Lec03C-Pseudocode-B-Tree-Delete.pdf` (3 หน้า ฉบับปรับปรุง 24 ก.พ. 2023) เลขหน้าในตารางคือหน้าของ PDF
ตรวจเทียบภาพหน้าสไลด์ที่ render ด้วย Ghostscript (ไม่ใช้ข้อความที่ดึงออกมา) พร้อม Hw05 ข้อ 1-2 และ Hw06 ข้อ 1-4 (โจทย์และเฉลย)

## แต่ละหัวข้อ

| หัวข้อ | หน้า URL | สไลด์หน้า | จากสไลด์ | เสริมเอง |
|---|---|---|---|---|
| 3c.1 Definition | `/learn/btree/3c-1` | 3-6 | field ของ node, กฎ 4 ข้อ, t, full node, 2-3-4 = B-tree ที่ t = 2 | ตัวตรวจกฎจากต้นไม้ตัวอย่างหน้า 5 (`bWhyInvalid`) |
| 3c.2 Application of B-trees | `/learn/btree/3c-2` | 8-9 | main-memory vs disk, block, ทำไม node ใหญ่ | ตัวเทียบจำนวนครั้งที่เข้าดิสก์ |
| 3c.3 The height of a B-tree | `/learn/btree/3c-3` | 7, 10-11 | ทฤษฎีบท h ≤ log_t((n+1)/2) | เครื่องคิดเลข h จาก n กับ t (เฉลย Hw05) |
| 3c.4 Operations on B-trees | `/learn/btree/3c-4` | 12 | ข้อสมมติ root อยู่ใน memory, disk-read ก่อนใช้ node | InlineCheck |
| 3c.5 Searching for a key | `/learn/btree/3c-5` | 13-15 | B-Tree-Search และตัวอย่างหน้า 13, 14 | ตัวเล่น search นับ disk-read |
| 3c.6 Performance of the search | `/learn/btree/3c-6` | 16 | disk O(h), CPU O(th) | ตารางต้นทุนต่อ operation |
| 3c.7 Creating an empty B-tree | `/learn/btree/3c-7` | 17 | B-Tree-Create | preset ต้นไม้ว่าง insert M |
| 3c.8 Splitting a node | `/learn/btree/3c-8` | 18-21 | B-Tree-Split-Child, ตัวอย่างหน้า 21 (t = 4) | preset หน้า 27 (t = 3) เติมใบข้างเคียงเอง, ตัวเล่น split |
| 3c.9 Performance of the node split | `/learn/btree/3c-9` | 22 | CPU O(t), disk-write 3 ครั้ง | |
| 3c.10 Inserting a new key | `/learn/btree/3c-10` | 23-31 | single pass, split ทุก node เต็มบนทาง, ตัวอย่าง B Q L F | ตัวเทียบลำดับ insert (Hw06 ข้อ 1) |
| 3c.11 Performance of the insertion | `/learn/btree/3c-11` | 32 | disk O(h) = O(log_t n), CPU O(th) | |
| 3c.12 Deleting a key | `/learn/btree/3c-12` | 33-44 + ไฟล์ B-Tree Delete | แนวคิด, กรณี 1a/1b (หน้า 36), 3a/3b/3c, ลบที่ใบหลัง 1a/1b (หน้า 39-40), แผนภาพ predecessor/successor (หน้า 33, 42), ตัวอย่างหน้า 37-44 | ตัวเล่น delete ตาม pseudocode, preset Hw06 ข้อ 2-4 |
| 3c.13 Performance of the deletion | `/learn/btree/3c-13` | 45 | disk O(h), CPU O(th) | |
| ควิซ | `/learn/btree/quiz` | ทั้งบท | แฟลชการ์ด 16 ใบ | โจทย์สุ่ม 11 แบบ เฉลยคำนวณจากเอนจิน |

## ที่สไลด์กำกวมหรือผิด

- **delete ใช้เฉพาะ pseudocode ในไฟล์ B-Tree Delete** (ตามโจทย์ Hw06) listing ถอดตามบรรทัดของ PDF ทุกตัว: ลองซ้ายก่อนขวา, predecessor ก่อน successor, fusion กับซ้ายก่อนถ้ามี ต่างจาก TopDownDeletion ของ 2-3-4 ที่หา successor ก่อน
- **typo ใน PDF ที่คงไว้ พร้อม comment ใน listing**: DEL-PRED/DEL-SUCC บรรทัด 14 เขียน `B-TREE-KEY-DEL-PRED/SUCC`; DEL-SUCC บรรทัด 13 ขาดจุลภาค (คงไว้ตาม PDF); KEY-FROM-RIGHT บรรทัด 4 เขียน `c_{n[y]+1}[y] ← c_1[z]` ก่อนเพิ่ม `n[y]` เอนจินต่อลูกตัวแรกของ z ท้ายลูกของ y ซึ่งเป็นความตั้งใจของ pseudocode (ตรวจด้วยการซูมภาพ PDF 200 dpi)
- **สไลด์หน้า 40** ตัว key ซ้ายของ fusion พิมพ์เป็น `Q R T U V` ควรเป็น `R S T U V` ตามหน้า 38 ใช้ตามหน้า 38
- **สไลด์หน้า 38** วาด fusion ทั้งสองข้างให้ดู แต่ pseudocode กำหนดลำดับไว้แล้ว เราเดินตาม pseudocode
- **key ซ้ำ**: สไลด์ไม่พูดถึง ตัวเล่น insert key ที่มีอยู่แล้วจะหยุดทันทีที่ขั้นแรก (กติกาของเรา)
- **insert ตอน root เต็ม** สไลด์หน้า 21, 24 แสดง แต่ pseudocode B-Tree-Insert ไม่ได้ครอบคลุมต้นไม้ว่าง เราเรียก B-Tree-Create ก่อน (หน้า 17)
- **ตัวอย่างหน้า 27** มีภาพ y เต็ม (M N Q T U) ที่ t = 3 และบอกว่า P ลง y, R ลง z preset ของเราเติมใบข้างเคียง (H J, W X) เอง และมีเฉพาะกรณี P
- **preset หน้า 21** ใส่ key A เอง (สไลด์แสดงเฉพาะ root แตกและ S ขึ้น)

## การทดสอบ

- `tests/btree.test.ts` ตัวอย่างสไลด์หน้า 5, 13, 14, 18-31, 37-44, เฉลย Hw06 ข้อ 1-4, คณิตศาสตร์ Hw05, random 220 seed ต่อค่า t = 2, 3, 4 ตรวจ invariant และ t = 2 เท่ากับ `insertTD` ของ 2-3-4 ทุก seed
- `tests/btree-quiz.test.ts` สร้างโจทย์ 200 seed ต่อแบบ ตัวเลือกผิดทุกข้อมีเหตุผล เฉลยตรงกับเอนจิน
