// การ์ดทบทวนจากสไลด์ Lec05 (หน้าที่อ้างคือเลขหน้าในสไลด์) ข้อที่ไม่ระบุหน้าเป็นการสรุปของเรา
import type { Card } from "./cards";

export const graphCards: Card[] = [
  { id: "c-dir", q: "directed กับ undirected graph ต่างกันอย่างไร", a: "directed: edge เป็นคู่เรียงลำดับ (u, v) มี self-loop ได้ undirected: (u, v) กับ (v, u) เป็น edge เดียวกัน ห้ามมี self-loop (หน้า 4-5)" },
  { id: "c-deg", q: "in-degree, out-degree และ degree คืออะไร", a: "digraph: out-degree คือจำนวน edge ที่ออกจาก v, in-degree คือจำนวนที่เข้า v ส่วน undirected: degree คือจำนวน edge ที่ incident on v (หน้า 6)" },
  { id: "c-path", q: "ความยาวของ path นับอย่างไร และ simple path กับ cycle คืออะไร", a: "ความยาวคือจำนวน edge simple path คือ vertex ไม่ซ้ำกัน cycle คือ v₀ = v_k และมีอย่างน้อย 1 edge (หน้า 7-8)" },
  { id: "c-list", q: "adjacency list ใช้หน่วยความจำเท่าไร และผลรวมความยาว list เป็นเท่าไร", a: "O(V + E) ผลรวมความยาว list = |E| ใน digraph และ 2|E| ใน undirected (หน้า 10-11)" },
  { id: "c-matrix", q: "adjacency matrix เก็บอย่างไรและใช้หน่วยความจำเท่าไร", a: "ตาราง |V| × |V| ค่า 1 ถ้ามี edge (i, j) ไม่งั้น 0 ใช้ O(V²) (หน้า 12-13)" },
  { id: "c-bfs", q: "BFS ทำงานอย่างไร", a: "ทาสี white → gray → black ใช้ queue ค้นหา vertex ที่ห่าง s หนึ่ง edge ก่อน สอง edge ต่อมา เก็บ d[u] กับ pred[u] ได้ breadth-first tree เวลา O(V + E) (หน้า 15, 33-34)" },
  { id: "c-bfsmulti", q: "ถ้า BFS จาก s ไปไม่ถึงทุก vertex จะเกิดอะไรขึ้น", a: "BFS(G) วน main loop เลือก vertex ที่ยัง white เป็น source ใหม่ ได้ breadth-first tree หลายต้น (หน้า 15, 17, 33)" },
  { id: "c-dfs", q: "DFS ทำงานอย่างไร และ d กับ f คืออะไร", a: "ลงลึกก่อนด้วย recursion เก็บ d[u] (ตอนเจอ ทาสีเทา) และ f[u] (ตอนเสร็จ ทาสีดำ) time เพิ่มทีละ 1 ทั้งสองครั้ง ใช้ 1 ถึง 2|V| ครบ O(V + E) (หน้า 38, 55)" },
  { id: "c-dfsorder", q: "อะไรทำให้ผล DFS ต่างกันได้ในกราฟเดียวกัน", a: "ลำดับของเพื่อนบ้านใน adjacency list และลำดับ vertex ใน main loop (หน้า 40, 49)" },
  { id: "c-cc", q: "นับ connected component ด้วยอะไร", a: "ใช้ได้กับ undirected เท่านั้น ทำ DFS แล้วทุกครั้งที่ main loop เจอ vertex ที่ยัง white เพิ่ม numCC กราฟ connected ก็ต่อเมื่อ numCC = 1 O(V + E) (หน้า 56-58)" },
  { id: "c-topo", q: "topological sort คืออะไรและทำอย่างไร", a: "เรียง vertex ของ dag ให้ทุก edge (u, v) มี u ก่อน v ทำ DFS(G) แล้วใส่ vertex ที่ finish ไว้หน้า linked list คืน list O(V + E) (หน้า 60-61)" },
  { id: "c-toposeveral", q: "topological order มีแบบเดียวไหม", a: "ไม่ มีได้หลายแบบ เช่นกราฟหน้า 60 มี 5 แบบ (หน้า 60)" },
  { id: "c-scc", q: "strongly connected component คืออะไร", a: "เซตย่อยใหญ่สุดของ vertex ที่ทุกตัวไปถึงกันได้ทั้งสองทิศทาง ใช้กับ digraph (หน้า 66)" },
  { id: "c-sccalg", q: "อัลกอริทึมหา SCC มีกี่ขั้นและเป็นอย่างไร", a: "1) DFS(G) หา f[u] 2) คำนวณ G^T 3) DFS(G^T) โดย main loop เลือก vertex ตาม f ลดลง 4) แต่ละต้นไม้คือ SCC O(V + E) (หน้า 71)" },
  { id: "c-mst", q: "MST คืออะไร และมีแบบเดียวไหม", a: "spanning tree ที่น้ำหนักรวมน้อยสุด ไม่จำเป็นต้องมีแบบเดียว แต่ถ้าน้ำหนักทุก edge ไม่ซ้ำกันจะมีแบบเดียว (หน้า 80-82)" },
  { id: "c-cut", q: "cut, crosses the cut และ light edge คืออะไร", a: "cut (S, V − S) คือการแบ่ง vertex เป็นสองกลุ่ม edge ข้าม cut ถ้าปลายหนึ่งอยู่ S อีกปลายอยู่ V − S light edge คือ edge ข้าม cut ที่น้ำหนักน้อยสุด (หน้า 85)" },
  { id: "c-prim", q: "Prim เลือก edge ถัดไปอย่างไร และเวลาเท่าไร", a: "เริ่มที่ root ใช้ min-priority queue ตาม key ทุกรอบ extractMin แล้วอัปเดต key และ pred ของเพื่อนบ้านใน Q ที่ w(u, v) < key[v] เวลา O(E log V) (หน้า 86, 92, 97)" },
  { id: "c-dij", q: "Dijkstra ทำงานอย่างไร ใช้เมื่อไร และเวลาเท่าไร", a: "ใช้เมื่อน้ำหนักไม่ติดลบ extractMin ตาม d แล้ว relax edge: ถ้า d[v] > d[u] + w ก็ลด d[v] และตั้ง pred[v] = u เวลา O(E log V) (หน้า 100-106)" },
  { id: "c-negcycle", q: "negative-weight cycle ทำให้เกิดอะไร", a: "ถ้าไปถึง cycle ที่น้ำหนักรวมติดลบได้จาก s shortest path ไม่มีความหมาย (วนแล้วค่าลดไม่สิ้นสุด) (หน้า 107)" },
  { id: "c-bf", q: "Bellman-Ford ทำงานอย่างไร คืนค่าอะไร และเวลาเท่าไร", a: "ทำ |V| − 1 รอบ แต่ละรอบ relax ทุก edge แล้วตรวจอีกรอบ คืน false ถ้ามี negative cycle ที่ไปถึงได้จาก s ไม่งั้น true พร้อม d และ pred เวลา O(VE) (หน้า 108-112)" },
  { id: "c-which", q: "เมื่อไรใช้ Dijkstra และเมื่อไรใช้ Bellman-Ford", a: "Dijkstra เร็วกว่าแต่ต้องไม่มี edge ติดลบ Bellman-Ford ใช้เมื่อมี edge ติดลบ (หน้า 113)" },
];
