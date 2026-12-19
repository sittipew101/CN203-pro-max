# งานที่ต้องทำ

ทำทีละเฟส จบแต่ละเฟสให้เจ้าของโปรเจกต์ลองก่อนไปต่อ

## เฟส 0 โครงโปรเจกต์ (เสร็จแล้ว)
- [x] โครง Next.js, ธีมพีช, โหมดมืด/สว่าง
- [x] หน้าแรก Roadmap การบ้าน ข้อสอบเก่า
- [x] ข้อมูลคะแนนข้อสอบรายข้อ และสถิติเบื้องต้น
- [x] ตารางฐานข้อมูลและสิทธิ์ พร้อมเทสต์

## เฟส 1 บท Heap ให้สุด (เริ่มตรงนี้)
- [x] อ่าน `docs/source/CN203-Lec01-Heaps-PriorityQueues.pdf` ทุกหน้า โดยดูภาพประกอบด้วย
- [x] `src/lib/algorithms/heap.ts`: maxHeapify, buildMaxHeap, insert, removeMax, heapsort คืนค่าเป็น step ใช้ชื่อและบรรทัดตามสไลด์
- [x] เทสต์กับ Hw01, Hw02 (เฉลยใน `docs/source/homework/Sol/`) และข้อสอบ Midterm 2/2560 ข้อ 1
- [x] ตัวเล่นโค้ดคู่ภาพ แสดงทั้งต้นไม้และ array พร้อมกัน ใช้คีย์บอร์ดได้ (ครบ maxHeapify, buildMaxHeap, insert, removeMax, heapSort)
- [x] บทเรียนหัวข้อ 1.1 ถึง 1.10 ที่ `/learn/heap` (เขียนจากสไลด์ Lec01 ยังรอเจ้าของโปรเจกต์อ่านตรวจ)
- [x] ควิซ 4 ระดับ (แฟลชการ์ด, ทายบรรทัดถัดไป/จับผิดภาพ, ลงมือสลับ node, นับ/ผลลัพธ์แบบข้อสอบ)
- [x] รูปแบบควิซเพิ่ม: เชื่อมเส้น big-O, เรียงบรรทัดโค้ด, เติมบรรทัดที่หาย, เติมตาราง buildMaxHeap, ถามย้อนจากผลของ insert, แนวกลางภาค 2/2565 ข้อ 1
- [x] % ที่เรียน, % ความแม่น, ปุ่มซ่อมจุดที่พลาด (เก็บ localStorage ก่อน)
- [ ] เจ้าของโปรเจกต์ลองและติ

**จบเฟสเมื่อ** ทำ Midterm 2/2565 ข้อ 1-2 ได้จากการเรียนในเว็บอย่างเดียว

## เฟส 2 บัญชีและขึ้นเว็บจริง
- [ ] เจ้าของโปรเจกต์สร้างบัญชี Supabase, Vercel และ Google OAuth เอง
- [ ] รัน migration แล้วล็อกอินด้วย Google (ขั้นตอนใน `docs/DEPLOY.md`)
- [x] โค้ดฝั่งเว็บ: Supabase client, ปุ่ม Google login (ขึ้น "ยังไม่เปิดใช้งาน" ถ้าไม่มีค่า env), รวมความคืบหน้าจาก localStorage (`src/lib/sync.ts`) ยังไม่ทดสอบกับ Supabase จริง
- [x] หน้า `/admin` และ `/friends` (ตรรกะมีเทสต์, หน้าจอยังไม่ทดสอบกับ Supabase จริง)
- [x] Redesign ช่วง 2: บังคับล็อกอินใต้ /learn แล้วกลับหน้าเดิม, ป๊อปอัปตั้งชื่อครั้งแรก (1-20 ตัว ไม่ใช้ชื่อ Google), โปรไฟล์ (ความคืบหน้า ชื่อและอีเมล ตั้งค่า), ลบบัญชีตัวเอง, แท็บผู้ดูแลเฉพาะ admin, migration 0003 พร้อมเทสต์สิทธิ์ใน PGlite (ตรวจในเบราว์เซอร์ด้วย Supabase จำลอง ยังไม่ทดสอบกับ Supabase จริง)
- [ ] ไฟล์ดาวน์โหลดแบบ private
- [ ] ให้เพื่อน 2-3 คนลอง

## เฟส 3 บทที่เหลือ
- [x] AVL (3a.1-3a.6, ตัวเล่น insert/remove, ควิซ 4 ระดับ) ดู docs/review/avl.md
- [x] 2-3-4 Tree (3b.1-3b.12, ตัวเล่น insert/delete ทั้ง bottom-up และ top-down, ควิซ 4 ระดับ) ดู docs/review/tree-234.md
- [x] B-Tree (3c.1-3c.13, ตัวเล่น search/insert/delete ตาม pseudocode ใน PDF, ควิซ 4 ระดับ) ดู docs/review/btree.md
- [x] Hash Table (4.1-4.8, ตัวเล่น insert/search ของ chaining, linear, quadratic, double hashing, ควิซ 4 ระดับ) ดู docs/review/hash.md
- [x] Sorting II (2a.1.1-2b.2.3, ตัวเล่น mergesort, quicksort, counting, radix, bucket, ควิซ 4 ระดับ) ดู docs/review/sorting.md
- [x] Graph (5.1-5.9, ตัวเล่น BFS, DFS, connected components, topological sort, SCC, Prim, Dijkstra, Bellman-Ford, ควิซ 4 ระดับ) ดู docs/review/graph.md
- [ ] ตามลำดับที่อาจารย์สอนจริง โดยใช้แม่แบบจากบท Heap
- [x] สถิติข้อสอบละเอียด: ดูรายข้อ กรองเรื่องที่ยังสอน
- [x] Redesign ช่วง 3: หน้าข้อสอบเก่า 5 แท็บ (ภาพรวม สถิติรายแนว แนวที่ควรฝึก ข้อที่ออกซ้ำ ดาวน์โหลด) มิดเทอม/ไฟนอลและแท็บอยู่ใน URL ข้อมูลจาก `src/content/examAnalysis.json` ตัวเลขคำนวณใน `src/lib/examStats.ts` ปุ่มดาวน์โหลดเป็น "รออนุญาต" ทั้งหมด

## รอคำตอบจากเจ้าของโปรเจกต์
- [ ] Syllabus เกณฑ์คะแนน และขอบเขตมิดเทอม/ไฟนอลเทอม 2/2569
- [ ] Red-Black Tree เลิกสอนแล้วจริงไหม (ในสไลด์ไม่มี)
- [ ] อาจารย์อนุญาตให้เผยแพร่โจทย์และข้อสอบให้เพื่อนไหม
- [ ] ใครก็สมัครได้ หรือเฉพาะคนที่เชิญ
- [ ] อีเมล admin
