# รีวิวบท Sorting Algorithms II: เนื้อหามาจากไหน

ต้นฉบับ: `CN203-Lec02A-Sorting2.pdf` (59 หน้า) และ `CN203-Lec02B-Sorting2.pdf` (30 หน้า) เลขหน้าในตารางคือหน้าของ PDF
ตรวจเทียบภาพหน้าสไลด์ที่ render ด้วย Ghostscript พร้อม Hw09 (โจทย์และเฉลย) และ Hw10 (โจทย์เท่านั้น)
หมายเหตุ: ใน `topics.ts` บทนี้ยังติดป้าย "ยังไม่ยืนยันว่าอยู่ในช่วงสอบไหน" ตามเดิม เราไม่ได้เปลี่ยนป้ายนั้น

## ข้อจำกัดเรื่องเฉลย

**Hw10 ไม่มีไฟล์เฉลย** (โฟลเดอร์เฉลยมีแค่ Hw01 ถึง Hw09) ข้อควิซแนว Hw10 จึงใช้ตัวเลขที่เอนจินของเราคำนวณ ทดสอบเทียบกับ (1) ตัวอย่างและ trace ในสไลด์ (2) การลองทุก permutation ของ input ขนาดเล็ก ไม่ได้อ้างว่าตรงกับเฉลยของอาจารย์ ส่วน Hw09 เทียบกับเฉลยโดยตรง (12 และ 17 ครั้ง, k และ 2k − 1)

## แต่ละหัวข้อ

| หัวข้อ | หน้า URL | สไลด์หน้า | จากสไลด์ | เสริมเอง |
|---|---|---|---|---|
| 2a.1.1 Mergesort | `/learn/sorting/2a-1-1` | A 3-27 | divide-and-conquer, mergeSort (7), merge (11), trace (8-10), วิเคราะห์ (12-15), external sort (16-27), Hw09 | ตัวเล่น, ตัวอย่าง key เท่ากัน, InlineCheck |
| 2a.1.2 Quicksort | `/learn/sorting/2a-1-2` | A 28-58 | quickSort (31), partition (32-37), วิเคราะห์ worst/best/average (38-56), in-place (57), stable (58) | ตัวเล่น, ตัวเทียบจำนวนครั้ง mergesort กับ quicksort |
| 2a.2 Summary | `/learn/sorting/2a-2` | A 59 | ตารางสรุป | ตัวกรองตาราง, ข้อสรุปการเลือกใช้ (ของเรา) |
| 2b.1 Lower bounds | `/learn/sorting/2b-1` | B 3-8 (หน้า 9 อยู่ในบท counting) | decision tree (4-6), ทฤษฎีบทและพิสูจน์ (7-8) | ตัวเดินตาม tree, ตาราง n, n!, ขอบล่าง |
| 2b.2.1 Counting sort | `/learn/sorting/2b-2-1` | B 10-17 | แนวคิด, อัลกอริทึม (15), วิเคราะห์ (16-17) | ตัวเล่น |
| 2b.2.2 Radix sort | `/learn/sorting/2b-2-2` | B 18-20 | ตัวอย่าง 329 657 457 ... (หน้า 19 เรียง 657 ก่อน 457 หน้า 18 เรียง 457 ก่อน), radixSort, วิเคราะห์ | ตัวเล่น ใช้ counting sort เป็น stable sort |
| 2b.2.3 Bucket sort | `/learn/sorting/2b-2-3` | B 21-30 | ตัวอย่าง 7,d 1,c ..., bucketSort, วิเคราะห์ | ตัวเล่น |
| ควิซ | `/learn/sorting/quiz` | ทั้งบท | แฟลชการ์ด 18 ใบ | โจทย์สุ่ม 11 แบบ เฉลยคำนวณจากเอนจิน |

## convention ที่ยึด และจุดที่สไลด์ไม่ตรงกันเอง

- **index เริ่ม 0** สำหรับ mergesort และ quicksort (`mergeSort(A, 0, n-1)`) ส่วน counting sort สไลด์ใช้ A[1..n] และ B[1..n] เราแสดง index เริ่ม 1 ตามสไลด์
- **merge ใช้ `A[p] < A[r]` แบบ strict** ตามหน้า 11 ถ้า key เท่ากันจะหยิบฝั่งขวาก่อน ซึ่งทำให้ไม่ stable ขัดกับหน้า 58 ที่บอกว่า mergesort stable เราแสดงตามโค้ดและบอกความต่างนี้ในบท (มีเทสต์ล็อกพฤติกรรมนี้)
- **partition ใช้ pivot = A[r] และเงื่อนไข `A[j] <= x`** ตามหน้า 34-35 ตัวอย่างต้นไม้ในหน้า 29 และ 40 วาดด้วย pivot ตัวแรก/ตัวท้ายคนละแบบ เราแยกบอกใน preset ว่าตัวไหนเป็น "ของเรา"
- **radix sort ในตัวเล่นใช้ stable sort ตามหลัก** (ผลเท่ากับ counting sort) ไม่ได้เรียก counting sort จริง ๆ ข้างใน
- Hw10 ข้อ 2-8 (partition แบบ Hoare, quickselect, threeWayPartition ฯลฯ) ยังไม่มีบทเรียน มีแต่ worst case ข้อ 1 ในควิซ
- **นับการเทียบ**: mergesort นับทุกครั้งที่เทียบ A[p] กับ A[r] ใน merge, quicksort นับทุกครั้งที่เทียบ A[j] กับ pivot ใน partition
- **จำนวนครั้งน้อยสุด/มากสุด** ของ mergesort และ quicksort ตรวจโดยลองทุก permutation ของ n ≤ 8 (merge) และ n ≤ 7 (quick) เทียบกับสูตรเรียกซ้ำ
- หน้า 29 และ 40 ของ Lec02A เป็นภาพ tree ไม่ใช่โค้ด ตัวเล่นของเราไม่ได้เล่นซ้ำภาพนั้นตรง ๆ

## ทดสอบ

- `tests/sorting.test.ts`: ตัวอย่างสไลด์ (merge หน้า 8-11, partition หน้า 36-37, counting หน้า 11-14, radix หน้า 19, bucket หน้า 22-29), Hw09 ข้อ 1-2, random 200 seed ต่อวิธี (เรียงถูก, permutation, stable ของ counting), ลองทุก permutation
- `tests/sorting-quiz.test.ts`: 200 seed ต่อโจทย์ทุกแบบ ตัวเลือกไม่ซ้ำ ข้อผิดมีเหตุผลที่ขึ้นต้น "ไม่ใช่" เฉลยตรงกับเอนจิน order-lines ไม่มีบรรทัดซ้ำหลัง trim
