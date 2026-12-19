// การ์ดทบทวนจากสไลด์ Lec02A (หน้า) และ Lec02B ข้อที่ไม่ได้ระบุหน้าเป็นการสรุปของเรา
import type { Card } from "./cards";

export const sortCards: Card[] = [
  { id: "c-dc", q: "mergesort กับ quicksort ต่างกันตรงไหนในแนว divide-and-conquer", a: "mergesort แบ่งง่าย (หาจุดกลาง) งานหนักอยู่ที่ merge ตอนรวม ส่วน quicksort งานหนักอยู่ที่ partition ตอนแบ่ง และไม่มีงานในขั้นรวม (หน้า 30)" },
  { id: "c-merge", q: "merge(A, p, r, s) ทำอะไร", a: "รวมช่อง p..r−1 กับ r..s ที่เรียงแล้ว หยิบตัวน้อยกว่าใส่ temp ทีละตัว ช่วงหนึ่งหมดก็ copy ที่เหลือของอีกช่วง แล้ว copy temp กลับ A (หน้า 11)" },
  { id: "c-mcost", q: "mergesort ใช้เวลาและที่เท่าไร", a: "O(n log n) ทุกกรณี และต้องมี temp O(n) จึงไม่ in-place (หน้า 12-15, 59)" },
  { id: "c-mbound", q: "merge สอง array ที่เรียงแล้วขนาด k เทียบกี่ครั้ง", a: "น้อยสุด k ครั้ง มากสุด 2k − 1 ครั้ง (เฉลย Hw09 ข้อ 2)" },
  { id: "c-ext", q: "external sort ต่างจาก internal อย่างไร", a: "ข้อมูลใหญ่เกินหน่วยความจำ อ่านทีละ block ใส่ arr1 และ arr2 merge ลง arr3 แล้วเขียนลงไฟล์ (หน้า 16-27)" },
  { id: "c-part", q: "partition(A, p, r) ทำอะไร", a: "เลือก x = A[r] เป็น pivot ไล่ j จาก p ถึง r−1 ถ้า A[j] ≤ x ก็ i++ แล้ว swap(A[i], A[j]) สุดท้าย swap(A[i+1], A[r]) แล้วคืน i+1 (หน้า 34-35)" },
  { id: "c-regions", q: "ระหว่าง partition ทำงาน array แบ่งเป็นสามช่วงอะไร", a: "p..i คือ ≤ x, i+1..j−1 คือ > x, j..r−1 ยังไม่ได้ดู (หน้า 32)" },
  { id: "c-pcost", q: "partition ช่วงยาว k ตัวเทียบกี่ครั้ง", a: "k − 1 ครั้ง คือ O(k) (หน้า 38)" },
  { id: "c-qworst", q: "quicksort worst case เกิดเมื่อไรและเท่าไร", a: "pivot ทำให้ฝั่งหนึ่งว่างทุกรอบ เช่น input เรียงอยู่แล้วกับ pivot ตัวท้าย เทียบ n(n−1)/2 คือ O(n²) (หน้า 40-44)" },
  { id: "c-qbest", q: "quicksort best และ average case", a: "best: pivot แบ่งครึ่งทุกรอบ O(n log n) (หน้า 45-48) average ก็ O(n log n) เพราะผลรวมฮาร์โมนิก H_{n+1} ∈ O(log n) (หน้า 49-55)" },
  { id: "c-qprop", q: "quicksort in-place และ stable หรือไม่", a: "in-place ใช่ แต่ไม่ stable (หน้า 57-58)" },
  { id: "c-stable", q: "stable sort คืออะไร", a: "key เท่ากันยังอยู่ลำดับเดิมหลังเรียง ตามตารางหน้า 59 Bubble, Insertion, Mergesort stable ส่วน Selection, Heapsort, Quicksort ไม่" },
  { id: "c-lb", q: "ขอบล่างของ comparison sort", a: "Ω(n log n) ครั้งใน worst case พิสูจน์ด้วย decision tree ที่มี n! leaf สูงอย่างน้อย log₂ n! (Lec02B หน้า 3-8)" },
  { id: "c-dt", q: "decision tree ของ comparison sort", a: "binary tree ที่แต่ละ internal node คือการเทียบ a_i : a_j (≤ ไปซ้าย > ไปขวา) leaf คือลำดับที่เป็นไปได้ ความยาวทางจาก root ถึง leaf คือจำนวนที่เทียบ (หน้า 4-5)" },
  { id: "c-count", q: "counting sort ทำอย่างไรและใช้เวลาเท่าไร", a: "key เป็นจำนวนเต็ม 0..k นับใส่ C บวกสะสมให้ C[i] = จำนวนตัวที่ ≤ i แล้ววางจากท้าย A ลง B ลด C ทีละตัว O(n + k) ไม่ in-place (หน้า 14-17)" },
  { id: "c-cstable", q: "ทำไม counting sort วนใส่ B จากท้าย A", a: "เพื่อให้ stable (หน้า 15)" },
  { id: "c-radix", q: "radix sort เรียงหลักไหนก่อน และใช้เวลาเท่าไร", a: "หลักน้อยสุดก่อนแล้วไล่ไปหลักมากสุด ด้วย stable sort ทีละรอบ รวม O(d(n + r)) (หน้า 19-20)" },
  { id: "c-bucket", q: "bucket sort ทำอย่างไรและใช้เวลาเท่าไร", a: "key 0..k−1 ใช้ key เป็น index แจก item ลง linked list B[0..k−1] ต่อท้ายเสมอ แล้วไล่ดึงจาก B[0] ถึง B[k−1] ใส่คืน A O(n + k) (หน้า 21, 30)" },
];
