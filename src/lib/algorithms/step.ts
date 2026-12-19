export interface Step<S> {
  code: string; // pseudocode listing ที่กำลังทำงาน เช่น "maxHeapify"
  line: number; // index ใน listing นั้น เริ่ม 0 = บรรทัด "Algorithm ..."
  depth: number; // ชั้นของการเรียกซ้อน ฟังก์ชันที่ผู้ใช้เรียกตรง ๆ คือ 0
  state: S; // สำเนาของข้อมูลหลังบรรทัดนี้ทำงาน ห้ามใช้ object เดิมซ้ำ
  vars: Record<string, string | number>;
  focus: (string | number)[]; // node หรือ index ที่กำลังพิจารณา
  explain: string;
}

export type Algorithm<I, S> = (input: I) => Step<S>[];
