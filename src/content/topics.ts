/** หัวข้อทั้งหมดอ้างเลขหัวข้อจากหน้า Outline ของสไลด์ อย่าเพิ่มหัวข้อที่สไลด์ไม่มี */
export type ExamPart = "midterm" | "final" | "unconfirmed";
export type TopicId = "heap" | "sorting" | "avl" | "tree-234" | "btree" | "hash" | "graph";

export interface Section {
  id: string;
  no: string;
  title: string;
}
export interface Topic {
  id: TopicId;
  order: number;
  title: string;
  titleTh: string;
  blurb: string;
  /** ขอบเขตสอบของเทอม 2/2569 ยังไม่ประกาศ เปลี่ยนค่าเมื่ออาจารย์ยืนยันแล้วเท่านั้น */
  part: ExamPart;
  slides: string[];
  homework: string[];
  /** false = ยังไม่มีบทเรียนให้กดเข้าไป */
  ready: boolean;
  sections: Section[];
}

const s = (prefix: string, rows: [string, string][]): Section[] =>
  rows.map(([no, title]) => ({ id: `${prefix}-${no.replaceAll(".", "-")}`, no, title }));

/** บทที่ออกมิดเทอม ที่เหลือออกไฟนอล แบ่งตามข้อสอบปีล่าสุด (มิดเทอม 2/2565 ออก Heap, AVL, 2-3-4, B-Tree และ Sorting ออกมิดเทอมทุกปี)
 * เจ้าของโปรเจกต์ให้ยึดปีล่าสุด 20 ธ.ค. 2569 ถ้าอาจารย์ประกาศขอบเขตต่างไปให้แก้ตรงนี้ */
export const MIDTERM_TOPICS: TopicId[] = ["heap", "sorting", "avl", "tree-234", "btree"];

export const topics: Topic[] = [
  {
    id: "heap", order: 1, title: "Heaps & Priority Queues", titleTh: "ฮีป",
    blurb: "ต้นไม้ที่ตัวใหญ่สุด (หรือเล็กสุด) อยู่บนยอดเสมอ",
    part: "unconfirmed", ready: true,
    slides: ["CN203-Lec01-Heaps-PriorityQueues.pdf"], homework: ["hw01", "hw02"],
    sections: s("heap", [
      ["1.1", "What is a heap?"], ["1.2", "Implementation of a heap"],
      ["1.3", "Basic operations for a max-heap"], ["1.4", "Performance of a heap"],
      ["1.5", "Heapsort"], ["1.6", "Priority queues"],
      ["1.7", "Basic operations for a priority queue"], ["1.8", "Design a priority queue structure"],
      ["1.9", "Implementation of a priority queue"], ["1.10", "Performance of a priority queue"],
    ]),
  },
  {
    id: "sorting", order: 2, title: "Sorting Algorithms II", titleTh: "การเรียงข้อมูล",
    blurb: "แบ่งแล้วรวม กับการเรียงที่ไม่ต้องเทียบกันทีละคู่",
    part: "unconfirmed", ready: true,
    slides: ["CN203-Lec02A-Sorting2.pdf", "CN203-Lec02B-Sorting2.pdf"], homework: ["hw09", "hw10"],
    sections: s("sorting", [
      ["2a.1.1", "Mergesort"], ["2a.1.2", "Quicksort"], ["2a.2", "Summary of sorting algorithms"],
      ["2b.1", "Lower bounds for comparison sorts"], ["2b.2.1", "Counting sort"],
      ["2b.2.2", "Radix sort"], ["2b.2.3", "Bucket sort"],
    ]),
  },
  {
    id: "avl", order: 3, title: "AVL Trees", titleTh: "ต้นไม้ AVL",
    blurb: "BST ที่หมุนตัวเองให้สมดุลทุกครั้งที่แก้ข้อมูล",
    part: "unconfirmed", ready: true,
    slides: ["CN203-Lec03A-AVL-Trees.pdf"], homework: ["hw03"],
    sections: s("avl", [
      ["3a.1", "AVL trees"], ["3a.2", "Examples of AVL trees"], ["3a.3", "Height of an AVL tree"],
      ["3a.4", "Inserting a new item into an AVL tree"], ["3a.5", "Removing an item from an AVL tree"], ["3a.6", "Performance of an AVL tree"],
    ]),
  },
  {
    id: "tree-234", order: 4, title: "2-3-4 Trees", titleTh: "ต้นไม้ 2-3-4",
    blurb: "หนึ่ง node เก็บได้หลาย key ใบทุกใบอยู่ชั้นเดียวกัน",
    part: "unconfirmed", ready: true,
    slides: ["CN203-Lec03B-234-Trees.pdf", "CN203-Lec03B-234-Trees-TopDownDeletion.pdf"], homework: ["hw04", "hw05"],
    sections: s("tree-234", [
      ["3b.1", "Multi-way search trees"], ["3b.2", "Searching in a multi-way search tree"],
      ["3b.3", "Performance of a search"], ["3b.4", "2-3-4 trees"], ["3b.5", "Height of a 2-3-4 tree"],
      ["3b.6", "Searching in a 2-3-4 tree"], ["3b.7", "Inserting a new key"], ["3b.8", "Analysis of the insertion"],
      ["3b.9", "Bottom-up and top-down insertion"], ["3b.10", "Deleting a key"],
      ["3b.11", "Analysis of the deletion"], ["3b.12", "Summary"],
    ]),
  },
  {
    id: "btree", order: 5, title: "B-Trees", titleTh: "บีทรี",
    blurb: "ต้นไม้เตี้ยและกว้าง ออกแบบมาให้อ่านดิสก์น้อยครั้ง",
    part: "unconfirmed", ready: true,
    slides: ["CN203-Lec03C-B-Trees.pdf", "CN203-Lec03C-Pseudocode-B-Tree-Delete.pdf"], homework: ["hw05", "hw06"],
    sections: s("btree", [
      ["3c.1", "Definition"], ["3c.2", "Application of B-trees"], ["3c.3", "The height of a B-tree"],
      ["3c.4", "Operations on B-trees"], ["3c.5", "Searching for a key"], ["3c.6", "Performance of the search"],
      ["3c.7", "Creating an empty B-tree"], ["3c.8", "Splitting a node"], ["3c.9", "Performance of the node split"],
      ["3c.10", "Inserting a new key"], ["3c.11", "Performance of the insertion"],
      ["3c.12", "Deleting a key"], ["3c.13", "Performance of the deletion"],
    ]),
  },
  {
    id: "hash", order: 6, title: "Hash Tables", titleTh: "ตารางแฮช",
    blurb: "คำนวณช่องจาก key แล้วหาทางไปต่อเมื่อชนกัน",
    part: "unconfirmed", ready: true,
    slides: ["CN203-Lec04-HashTables.pdf", "CN203-Lec04-HowToDesignHashTables.pdf"], homework: ["hw07", "hw08"],
    sections: s("hash", [
      ["4.1", "Hash tables: what is it?"], ["4.2", "Performance of hash tables"], ["4.3", "Design goal"],
      ["4.4", "How to apply hash tables"], ["4.5", "Example of a hash table"],
      ["4.6", "Collision resolution"], ["4.7", "Summary"], ["4.8", "Hash table design"],
    ]),
  },
  {
    id: "graph", order: 7, title: "Graphs", titleTh: "กราฟ",
    blurb: "เดินสำรวจ หาต้นไม้ที่ถูกสุด และหาทางที่สั้นสุด",
    part: "unconfirmed", ready: true,
    slides: ["CN203-Lec05-Graphs.pdf"], homework: [],
    sections: s("graph", [
      ["5.1", "Definitions"], ["5.2", "Graph terminology"], ["5.3", "Representations of graphs"],
      ["5.4", "Graph traversals: BFS and DFS"], ["5.5", "Connected components"], ["5.6", "Topological sorts"],
      ["5.7", "Strongly connected components"], ["5.8", "Minimum spanning trees"],
      ["5.9", "Single-source shortest paths"],
    ]),
  },
];

/** คำนำหน้าชื่อ skill ของแต่ละบท ใช้แยกความแม่นและจุดที่ต้องซ่อมต่อบท */
export const skillPrefix: Record<TopicId, string> = { heap: "heap", sorting: "sort", avl: "avl", "tree-234": "t234", btree: "btree", hash: "hash", graph: "graph" };
