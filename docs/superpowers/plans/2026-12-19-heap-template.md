# Heap chapter as template Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: superpowers:executing-plans. Steps use checkbox (`- [ ]`) syntax.

**Goal:** ทำบท Heap ให้เป็นแม่แบบของทุกบท: ตัวเล่นที่ใช้ซ้ำได้, ทุกหัวข้อมีภาพหรือของให้กด, ควิซครบทุกรูปแบบ, % ที่ /learn

**Architecture:** แยก `CodePlayer` (ปุ่ม คีย์บอร์ด โค้ด คำอธิบาย ตัวนับ) ออกจากส่วนวาดภาพ `HeapPlayer` กับ `SortedArrayPlayer` เป็นแค่ตัวป้อน step + ตัววาด โจทย์ควิซทุกแบบเป็น pure function ใน `src/lib/quiz` สร้างจากเอนจิน

**Tech Stack:** Next.js 16, React 19, Tailwind 4, Vitest, KaTeX

**Spec:** คำสั่งเจ้าของโปรเจกต์ในแชท 19 ธ.ค. 2569 + `.claude/autopilot.md` ข้อ ก + `docs/DESIGN.md`

## Global Constraints
- สีจาก token เท่านั้น เช็คมืด/สว่าง ที่ 1280x850 และ 375x740
- โค้ดและ index ตรงสไลด์ Lec01 (ดูจากภาพหน้า)
- leaf/internal node เขียนด้วย floor(n/2)
- ห้าม push/merge, commit เฉพาะ path ที่แก้

## Review Focus
- ตัวเล่นหลายตัวในหน้าเดียว: คีย์บอร์ดสั่งเฉพาะตัวที่อยู่ในจอ, กล่องโค้ดเลื่อนเองแต่หน้าไม่ขยับ
- seed สุ่ม: render แรกต้องไม่ hydrate mismatch (สุ่มหลัง mount)
- ทักษะที่เคยพลาดแล้วตอบถูกติดกัน 2 ข้อต้องหลุดจาก weakest
- ข้อลงมือทำ: ปุ่ม "ข้อต่อไป" ใช้ได้เมื่อข้อจบ (หยุดถูกแล้ว) เท่านั้น
- ถามย้อน insert: heap ก่อน insert ต้องเป็น max-heap จริง

---

### Task 1: CodePlayer shell + compact layout (autopilot ก 1-5)
Files: create `src/components/player/CodePlayer.tsx`; modify `HeapPlayer.tsx`, `HeapViz.tsx` (ป้าย `largest`)
- กล่องโค้ดสูงจำกัด (lg: max-h ~ 60vh) เลื่อน scrollTop ไปบรรทัดปัจจุบันเอง (ไม่ใช้ scrollIntoView)
- แถบล่างบน lg: คำอธิบาย + ปุ่มแถวเดียว; บนมือถือแถบอธิบายขึ้น `บรรทัด N: <โค้ด>` ด้วย
- ฟอร์มใส่ array ย้ายไปใต้ตัวเล่น
- ตรวจ: ภาพ 1280x850 / 375x740 เห็นต้นไม้ array และบรรทัด 13 ครบโดยไม่เลื่อน

### Task 2: เนื้อหาและภาพทุกหัวข้อ
Files: `src/app/learn/heap/sections.tsx`, create `src/lib/algorithms/sortedPQ.ts`, `src/components/player/SortedArrayPlayer.tsx`, `src/components/lesson/PathDemo.tsx`, `src/components/lesson/PQModel.tsx`, `src/components/lesson/InterfaceDiagram.tsx`, `src/components/lesson/CostCompare.tsx`; Test `tests/sorted-pq.test.ts`
- `sortedInsert(items: number[], x: number): Step<SortedState>[]` ตามโค้ดหน้า 42 (บรรทัด/เลข index ของ listing) เทสต์: [1,3,5,8]+4 → [1,3,4,5,8] เลื่อน 2 ครั้ง เทียบ 3 ครั้ง; ใส่ค่าน้อยสุดเลื่อนทุกตัว; ว่าง → index 0
- 1.3 ย้าย maxHeapify ขึ้นก่อน removeMax; 1.4 เส้นทางขึ้น/ลงตามความสูง (กดเลือก n); 1.6 รูป PQ หน้า 31 + อธิบายเลขน้อยออกก่อน; 1.8 แผนผังหน้า 34/45; 1.9 ตัวเล่น sorted insert; 1.10 เทียบจำนวนงาน; "O(n) ในกรณีแย่สุด"; floor(n/2)

### Task 3: ควิซ
Files: `src/lib/quiz/heapQuiz.ts`, `src/lib/progress.ts`, `src/components/quiz/*`; Tests `tests/heap-quiz.test.ts`, `tests/progress.test.ts`
- seed สุ่มหลัง mount; weakest ตัดทักษะที่ 2 คำตอบล่าสุดถูก; ปุ่มข้อต่อไปของ do-it
- แบบใหม่: `match-bigo`, `order-lines`, `missing-line`, `build-table`, `reverse-insert`, `exam-leaf` (แนวกลางภาค 2/2565 ข้อ 1) แต่ละแบบมีเทสต์ check ถูก/ผิด

### Task 4: /learn %, ดูภาพทุกหัวข้อ, subagent review, CHAPTER-TEMPLATE.md, commit
