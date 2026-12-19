import { M } from "@/components/Math";
import { InlineCheck } from "@/components/lesson/InlineCheck";
import { RepDemo, TermDemo } from "@/components/lesson/graph/GraphDemos";
import { Code, Prose, Wide } from "@/components/lesson/Prose";
import { GraphPlayer } from "@/components/player/GraphPlayer";

// เนื้อหาจาก CN203-Lec05-Graphs.pdf (113 หน้า) ไม่มีการบ้านเรื่อง Graph
// ตัวเลขที่ไม่ได้อยู่ในสไลด์มาจากการรันเอนจินใน src/lib/algorithms/graph.ts ซึ่งทดสอบกับตัวอย่างสไลด์แล้ว
const SK = "graph-concepts";

const bodies: React.ReactNode[] = [
  // 5.1 Definitions
  <>
    <p>กราฟมี 2 แบบ (หน้า 3): <b lang="en">directed graph</b> หรือ digraph ที่ edge มีทิศทาง กับ <b lang="en">undirected graph</b> ที่ edge ไม่มีทิศทาง ทั้งคู่เขียนเป็นคู่ <M tex="G = (V, E)" /> โดย <i>V</i> คือเซตของ vertex และ <i>E</i> คือเซตของ edge</p>
    <p><b>Directed (หน้า 4):</b> edge เป็นคู่<i>เรียงลำดับ</i> (u, v) คือเส้นจาก <i>u</i> ไป <i>v</i> ตัวอย่างบนสไลด์ใช้ <M tex="V = \{1,\dots,6\}" /> และ <M tex="E = \{(1,2),(2,2),(2,4),(2,5),(4,1),(4,5),(5,4),(6,3)\}" /> สังเกต (2,2) เป็น <b lang="en">self-loop</b> ซึ่ง digraph มีได้</p>
    <p><b>Undirected (หน้า 5):</b> edge เป็นคู่<i>ไม่เรียงลำดับ</i> ดังนั้น (u, v) กับ (v, u) คือเส้นเดียวกัน และ <b>ห้ามมี self-loop</b> ตัวอย่างบนสไลด์: <M tex="E = \{(1,2),(1,5),(2,5),(3,6)\}" /> บน vertex 1 ถึง 6</p>
    <Wide><div className="col-wide"><TermDemo /></div></Wide>
    <InlineCheck id="5-1-loop" skill={SK} q="edge (2,2) อยู่ในกราฟแบบไหนได้บ้าง" options={[
      { text: "digraph ได้ undirected graph ไม่ได้", ok: true, why: "สไลด์หน้า 4 มี self-loop ใน digraph และหน้า 5 ระบุว่า undirected ห้ามมี self-loop" },
      { text: "ได้ทั้งสองแบบ", ok: false, why: "undirected graph ห้ามมี self-loop (หน้า 5)" },
      { text: "ไม่ได้ทั้งสองแบบ", ok: false, why: "digraph มี self-loop ได้ ตัวอย่างหน้า 4 ก็มี (2,2)" },
    ]} />
  </>,
  // 5.2 Graph terminology
  <>
    <p><b>Incident (หน้า 6):</b> ใน digraph edge (u, v) <i>incident from</i> (ออกจาก) u และ <i>incident to</i> (เข้าสู่) v ใน undirected graph edge (u, v) incident on ทั้ง u และ v</p>
    <p><b>Degree (หน้า 6):</b> digraph แยกเป็น <b lang="en">out-degree</b> คือจำนวน edge ที่ออกจาก v กับ <b lang="en">in-degree</b> คือจำนวน edge ที่เข้า v ส่วน undirected มี <b lang="en">degree</b> คือจำนวน edge ที่ incident on v ลองกดแต่ละ vertex ในตัวอย่างข้างบน: vertex 2 มี out-degree 3 (edge (2,2), (2,4), (2,5)) และ in-degree 2 (edge (1,2) กับ (2,2))</p>
    <p><b>Adjacent (หน้า 7):</b> ถ้า (u, v) เป็น edge เราบอกว่า v adjacent to u และเขียน u → v ได้ ใน undirected graph ความสัมพันธ์นี้สมมาตร</p>
    <p><b>Path (หน้า 7-8):</b> path ยาว <i>k</i> จาก u ไป u&apos; คือลำดับ <M tex="\langle v_0, v_1, \dots, v_k\rangle" /> ที่ <M tex="v_0 = u" />, <M tex="v_k = u'" /> และ <M tex="(v_{i-1}, v_i) \in E" /> ทุก <i>i</i> <b>ความยาวของ path คือจำนวน edge</b> ไม่ใช่จำนวน vertex ตัวอย่างหน้า 7: path ⟨1,2,4,5⟩ ใน digraph ยาว 3 ถ้ามี path P จาก u ไป u&apos; เราบอกว่า u&apos; <b lang="en">reachable</b> จาก u</p>
    <p><b>Simple path และ cycle (หน้า 8):</b> path เป็น simple ถ้า vertex ทุกตัวใน path ไม่ซ้ำกัน ส่วน path เป็น <b lang="en">cycle</b> ถ้า <M tex="v_0 = v_k" /> และมีอย่างน้อย 1 edge ลองพิมพ์ path ในตัวเล่นข้างบนเพื่อให้เครื่องตรวจ เช่น <Code>2 2</Code> (self-loop คือ cycle ยาว 1) หรือ <Code>1 2 4 1</Code></p>
    <InlineCheck id="5-2-len" skill={SK} q="path ⟨1, 2, 4, 5⟩ ยาวเท่าไร" options={[
      { text: "3", ok: true, why: "ความยาวคือจำนวน edge: (1,2), (2,4), (4,5) รวม 3 เส้น (หน้า 7)" },
      { text: "4", ok: false, why: "4 คือจำนวน vertex แต่สไลด์นิยามความยาวเป็นจำนวน edge" },
      { text: "2", ok: false, why: "นับ edge ได้ 3 เส้น ไม่ใช่ 2" },
    ]} />
    <InlineCheck id="5-2-indeg" skill={SK} q="ในกราฟหน้า 4 vertex 5 มี in-degree เท่าไร" options={[
      { text: "2", ok: true, why: "edge ที่เข้า 5 คือ (2,5) กับ (4,5)" },
      { text: "1", ok: false, why: "นับ edge ที่เข้า 5 ได้ 2 เส้น: (2,5) และ (4,5)" },
      { text: "3", ok: false, why: "3 มากเกินไป (5,4) ออกจาก 5 ไม่ได้เข้า 5" },
    ]} />
  </>,
  // 5.3 Representations
  <>
    <p>เก็บกราฟในโปรแกรมได้ 2 แบบ (หน้า 9) คือ <b lang="en">adjacency lists</b> และ <b lang="en">adjacency matrix</b></p>
    <p><b>Adjacency lists (หน้า 10-11):</b> array <Code>Adj</Code> ขนาด |V| ช่อง ช่อง u เก็บ linked list ของ vertex ทุกตัวที่ adjacent to u ลำดับใน list ตามสไลด์คือ &quot;ลำดับใดก็ได้&quot; แต่เมื่อรัน BFS/DFS ลำดับนี้กำหนดว่าจะเยี่ยมเพื่อนบ้านตัวไหนก่อน ผลของอัลกอริทึมจึงเปลี่ยนตามลำดับที่เก็บ ผลรวมความยาวของทุก list เท่ากับ |E| ใน digraph และ 2|E| ใน undirected (เพราะแต่ละ edge ลงสอง list) ใช้หน่วยความจำ <M tex="O(V+E)" /></p>
    <p><b>Adjacency matrix (หน้า 12-13):</b> ตาราง |V| × |V| ที่ <M tex="a_{ij} = 1" /> ถ้า (i, j) ∈ E และ 0 ถ้าไม่ใช่ ใช้หน่วยความจำ <M tex="O(V^2)" /> ของ undirected เป็น matrix สมมาตร</p>
    <Wide><div className="col-wide"><RepDemo /></div></Wide>
    <p>ทั้งบทที่เหลือ (BFS, DFS, Prim, Dijkstra) สไลด์ใช้ adjacency lists ตลอด (หน้า 18, 91, 100) เหตุผลตรง ๆ คือกราฟส่วนใหญ่มี edge น้อยกว่า |V|² มาก list จึงประหยัดกว่า และเดินเพื่อนบ้านของ u ได้ใน <M tex="O(\text{degree}(u))" /> แทนที่จะสแกนทั้งแถว <M tex="O(V)" /></p>
    <InlineCheck id="5-3-sum" skill={SK} q="undirected graph ที่มี |E| = 7 ผลรวมความยาวของ adjacency list ทุกช่องเป็นเท่าไร" options={[
      { text: "14", ok: true, why: "undirected ลง list ทั้งสองปลายของแต่ละ edge ได้ 2|E| = 14 (หน้า 11)" },
      { text: "7", ok: false, why: "7 = |E| เป็นของ digraph ส่วน undirected แต่ละ edge ปรากฏสองครั้ง" },
      { text: "49", ok: false, why: "49 = 7² ไม่เกี่ยวกับผลรวมความยาว list" },
    ]} />
  </>,
  // 5.4 BFS and DFS
  <>
    <p>การเดินสำรวจกราฟ (หน้า 14) มี 2 แบบ คือ <b lang="en">Breadth-First Search (BFS)</b> และ <b lang="en">Depth-First Search (DFS)</b> สองแบบนี้ใช้เป็นฐานของเนื้อหาที่เหลือในบท ทั้งคู่ใช้ adjacency lists และทาสี vertex ว่ายังไม่เยี่ยม (white) เยี่ยมแล้วแต่ยังไม่เสร็จ (gray) หรือเสร็จแล้ว (black)</p>
    <h2 className="font-display text-2xl font-bold">BFS (หน้า 15-34)</h2>
    <p>BFS รับ source vertex <i>s</i> แล้วค้นหา vertex ที่ไปถึงจาก s ทีละชั้น: ที่ห่างหนึ่ง edge ก่อน ห่างสอง edge ต่อมา โดย vertex ที่ห่าง <i>k</i> จะถูกเยี่ยมก่อนที่ห่าง <i>k+1</i> (หน้า 15) ใช้ <b>queue</b> เก็บ vertex สีเทา แล้วบันทึก <Code>d[u]</Code> (ระยะจาก s เป็นจำนวน edge) กับ <Code>pred[u]</Code> (ตัวที่ค้นพบ u) ได้เป็น breadth-first tree</p>
    <Wide><div className="col-wide"><GraphPlayer id="p-graph-bfs" algo="bfs" /></div></Wide>
    <p>ลองกดไปที่แถว Q: เริ่มด้วย <Code>s</Code> แล้ว <Code>w r</Code> (เพราะ Adj[s] เรียง w ก่อน r) ต่อด้วย <Code>r t x</Code>, <Code>t x v</Code> ... จนว่าง ผลตรงกับหน้า 20-32 คือ d[s]=0, d[w]=d[r]=1, d[t]=d[x]=d[v]=2 ถ้ากราฟมี vertex ที่ไปไม่ถึงจาก s ฟังก์ชัน <Code>BFS(G)</Code> หน้า 33 วน main loop เลือก vertex ที่ยัง white เป็น source ใหม่ ได้ breadth-first <i>หลายต้น</i> (หน้า 17) ตัวเล่นข้างบนก็ทำตามนั้น</p>
    <p><b>วิเคราะห์ (หน้า 34):</b> vertex แต่ละตัวเข้า queue ครั้งเดียว และ adjacency list แต่ละอันถูกสแกนครั้งเดียว รวม <M tex="O(V+E)" /></p>
    <h2 className="font-display text-2xl font-bold">DFS (หน้า 35-55)</h2>
    <p>DFS เข้าไปลึกก่อน: จาก u เจอเพื่อนบ้านที่ยัง white ก็ลงไปทันทีและกลับมาทำตัวถัดไปเมื่อสุดทางแล้ว มี <b>2 ตัวจับเวลา</b>: <Code>d[u]</Code> (discovery time ตอนทาสีเทา) กับ <Code>f[u]</Code> (finishing time ตอนทาสีดำ) <Code>time</Code> เพิ่มทีละ 1 ทุกครั้งที่ discover หรือ finish ดังนั้นค่าที่ใช้คือ 1 ถึง 2|V| ครบพอดีไม่ซ้ำ</p>
    <Wide><div className="col-wide"><GraphPlayer id="p-graph-dfs" algo="dfs" /></div></Wide>
    <p>ตัวอย่างหน้า 41-54 เริ่มที่ A ได้ A 1/8, B 2/7, C 3/4, D 5/6 แล้วสไลด์เลือก F เป็น source ถัดไป (หน้า 49) ได้ F 9/12, E 10/11 ถ้าให้ main loop วน A ถึง F ตามลำดับตัวอักษร E จะถูกเลือกก่อน F ได้ E 9/10, F 11/12 แทน ลองเลือกตัวอย่างที่สองในตัวเล่น <b>ผลของ DFS ขึ้นกับลำดับใน adjacency list และลำดับ main loop</b> (หน้า 40) การนับ d/f ในข้อสอบจึงต้องดูให้ชัดว่าโจทย์ระบุ source กับลำดับไว้อย่างไร</p>
    <p><b>วิเคราะห์ (หน้า 55):</b> <Code>DFS-Visit</Code> ถูกเรียกครั้งเดียวต่อ vertex และสแกน list ครบครั้งเดียว รวม <M tex="O(V+E)" /></p>
    <InlineCheck id="5-4-bfs-d" skill={SK} q="ใน BFS ตัวอย่างหน้า 20-32 (source s) ค่า d[t] เป็นเท่าไร" options={[
      { text: "2", ok: true, why: "s → w → t ต้องผ่าน 2 edge (w ถูกค้นพบจาก s ที่ระยะ 1 แล้ว t ถูกค้นพบจาก w)" },
      { text: "1", ok: false, why: "s ไม่มี edge ตรงไป t (Adj[s] มีแค่ w กับ r)" },
      { text: "3", ok: false, why: "BFS ได้ระยะสั้นสุดเป็นจำนวน edge และ t อยู่ห่าง s 2 edge" },
    ]} />
    <InlineCheck id="5-4-dfs-f" skill={SK} q="DFS เริ่มที่ A ในกราฟหน้า 39 ค่า f[A] เป็นเท่าไร" options={[
      { text: "8", ok: true, why: "d[A] = 1 แล้วลงไปเยี่ยม B, C, D ใช้ time 2 ถึง 7 พอกลับมาปิด A ได้ f[A] = 8" },
      { text: "4", ok: false, why: "4 คือ f[C] ซึ่งปิดก่อน A มาก" },
      { text: "12", ok: false, why: "12 คือ f[F] ที่เริ่มหลังจบต้นของ A" },
    ]} />
  </>,
  // 5.5 Connected components
  <>
    <p><b lang="en">Connected components</b> ใช้กับ undirected graph เท่านั้น (หน้า 56) เปรียบเป็น &quot;ชิ้น&quot; ของกราฟ: สอง vertex อยู่ component เดียวกันก็ต่อเมื่อมี path ระหว่างกัน กราฟเป็น <b lang="en">connected</b> ถ้าทุกคู่ของ vertex มี path ถึงกัน นั่นคือมี component เดียว ตัวอย่างหน้า 56 มี 3 component: {"{1, 2, 5}"} {"{3, 6}"} {"{4}"}</p>
    <p>วิธีนับ (หน้า 57) คือใช้ DFS: ทุกครั้งที่ main loop เจอ vertex ที่ยัง white แปลว่าเจอ component ใหม่ จึงเพิ่ม <Code>numCC</Code> ก่อนเรียก <Code>DFS-Visit</Code> ฟังก์ชัน <Code>isConnected</Code> คืน true เมื่อ <Code>numCC == 1</Code></p>
    <Wide><div className="col-wide"><GraphPlayer id="p-graph-cc" algo="cc" /></div></Wide>
    <p>ในตารางคอลัมน์ comp แสดงเลข component ของแต่ละ vertex (เลขตามลำดับที่เจอ) เวลา <M tex="O(V+E)" /> เพราะเป็น DFS หนึ่งรอบ</p>
    <InlineCheck id="5-5-num" skill={SK} q="กราฟ undirected 6 vertex มี edge (1,2) (1,5) (2,5) (3,6) มีกี่ component" options={[
      { text: "3", ok: true, why: "{1,2,5}, {3,6} และ {4} ที่ไม่มี edge ใดเลย แต่ vertex โดดเดี่ยวก็นับเป็น component ของตัวเอง" },
      { text: "2", ok: false, why: "{4} ไม่มี edge แต่ยังเป็น component ของตัวเอง" },
      { text: "4", ok: false, why: "1, 2, 5 ต่อถึงกันเป็นชิ้นเดียว จึงนับรวมกันเป็น 1" },
    ]} />
  </>,
  // 5.6 Topological sorts
  <>
    <p>Topological sort ของ <b lang="en">dag</b> (directed acyclic graph คือ digraph ที่ไม่มี cycle) คือการเรียง vertex ทั้งหมดเป็นแถวตรงเส้นเดียว โดยถ้ามี edge (u, v) แล้ว u ต้องอยู่<b>ก่อน</b> v (หน้า 60) ใช้บอกลำดับของเหตุการณ์ว่าอะไรต้องเกิดก่อน</p>
    <p>ตัวอย่างหน้า 60 มี edge C1→C3, C2→C3, C2→C4, C3→C5, C4→C5 และสไลด์ลิสต์ลำดับที่ใช้ได้ 5 แบบ เช่น C1 C2 C3 C4 C5 กับ C2 C4 C1 C3 C5 เราจะเห็นว่าลำดับที่ถูกมีได้หลายแบบ ไม่ได้มีแบบเดียว</p>
    <p>อัลกอริทึม (หน้า 61): 1) เรียก DFS(G) เพื่อหา finishing time f[v] 2) พอ vertex ใด finish ก็ใส่มันไว้<b>หน้าสุด</b>ของ linked list 3) คืน list ทำไมถึงถูก (ข้อสรุปของเรา): ถ้ามี edge (u, v) ใน dag แล้ว v จะ finish ก่อน u เสมอ เพราะ DFS ที่ลงไปถึง v จะจบ v ก่อนกลับมาปิด u ตัวที่ finish ทีหลังถูกใส่หน้า list จึงอยู่หน้าตัวที่ finish ก่อน นั่นคือ u อยู่หน้า v</p>
    <Wide><div className="col-wide"><GraphPlayer id="p-graph-topo" algo="topo" /></div></Wide>
    <p>ตัวอย่างหน้า 62-65 เริ่ม DFS ที่ C1 ได้ C1 1/6, C3 2/5, C5 3/4 แล้ว C2 7/10, C4 8/9 list สุดท้ายคือ C2 C4 C1 C3 C5 ลองเลือกตัวอย่างที่สองที่เริ่ม DFS จาก C2 จะได้ลำดับอื่นที่ใช้ได้เหมือนกัน เวลา <M tex="O(V+E)" /></p>
    <InlineCheck id="5-6-valid" skill={SK} q="ลำดับใดไม่ใช่ topological order ของกราฟหน้า 60" options={[
      { text: "C3 C1 C2 C4 C5", ok: true, why: "มี edge C1→C3 ดังนั้น C1 ต้องมาก่อน C3 แต่ลำดับนี้วาง C3 ก่อน" },
      { text: "C2 C1 C4 C3 C5", ok: false, why: "ทุก edge ไปทางขวา: C2→C3, C2→C4, C1→C3, C3→C5, C4→C5 (อยู่ในรายการหน้า 60)" },
      { text: "C1 C2 C4 C3 C5", ok: false, why: "ทุก edge ไปทางขวา ใช้ได้ (อยู่ในรายการหน้า 60)" },
    ]} />
  </>,
  // 5.7 SCC
  <>
    <p><b lang="en">Strongly connected component (SCC)</b> ใช้กับ digraph (หน้า 66) คือเซตย่อยใหญ่สุดของ vertex ที่ทุกตัวไปถึงกันได้ทั้งสองทิศทาง digraph เป็น <b lang="en">strongly connected</b> ถ้าทุกคู่ไปถึงกันและกัน นั่นคือมี SCC เดียว ตัวอย่างหน้า 66 มี 3 SCC: {"{1, 2, 4, 5}"} {"{3}"} {"{6}"}</p>
    <p><b>Transpose (หน้า 68-69):</b> <M tex="G^T" /> คือกราฟเดิมที่กลับทิศทุก edge สร้างจาก adjacency lists ได้ใน <M tex="O(V+E)" /> สไลด์วาดรายการของ <M tex="G^T" /> โดยใส่ u ที่<i>หัวรายการ</i>ของ v เมื่อเดิน u ตามลำดับ ซึ่งเอนจินเราทำเหมือนกัน (มีเทสต์เทียบทุกแถวของหน้า 69) ข้อสำคัญคือ G กับ G<sup>T</sup> มี SCC ชุดเดียวกัน</p>
    <p>อัลกอริทึม (หน้า 71): 1) DFS(G) เพื่อหา f[u] 2) คำนวณ G<sup>T</sup> 3) DFS(G<sup>T</sup>) โดย main loop เลือก vertex ตาม f[u] <b>จากมากไปน้อย</b> 4) แต่ละต้นไม้ที่ได้ในข้อ 3 คือ SCC หนึ่งชุด</p>
    <Wide><div className="col-wide"><GraphPlayer id="p-graph-scc" algo="scc" /></div></Wide>
    <p>ตัวอย่างหน้า 72-76: DFS(G) ให้ c 1/10, g 2/7, f 3/4, h 5/6, d 8/9, b 11/16, e 12/15, a 13/14 จากนั้น DFS(G<sup>T</sup>) เริ่มที่ b (f มากสุด) ได้ต้นไม้ {"{a, b, e}"} แล้ว c ได้ {"{c, d}"} แล้ว g ได้ {"{f, g}"} และ h ได้ {"{h}"} รวม 4 SCC (หน้า 74) <b>หมายเหตุ:</b> สไลด์ไม่ได้พิมพ์ adjacency list ของกราฟนี้ เราเรียงรายการเพื่อนบ้านเองให้ได้เวลา d/f ตรงกับภาพหน้า 72 ถ้าสลับลำดับในรายการ เวลา d/f ที่ได้อาจต่างจากภาพ แต่ SCC ที่ได้ยังเป็น 4 ชุดเดิม</p>
    <p>ถ้าหด SCC แต่ละชุดเป็น vertex เดียวจะได้ <b>component graph</b> ซึ่งเป็น dag เสมอ (หน้า 77) เวลารวม <M tex="O(V+E)" /> (DFS สองรอบกับ transpose)</p>
    <InlineCheck id="5-7-count" skill={SK} q="กราฟ a-h หน้า 72 มีกี่ SCC และตัวไหนอยู่ลำพังตัวเดียว" options={[
      { text: "4 SCC และ {h} อยู่ลำพัง", ok: true, why: "ได้ {a,b,e} {c,d} {f,g} {h} (หน้า 74) h มี self-loop แต่ไม่มีทางไปถึงตัวอื่นแล้วกลับ" },
      { text: "3 SCC", ok: false, why: "DFS(G^T) ให้ 4 ต้นไม้: {a,b,e} {c,d} {f,g} {h}" },
      { text: "2 SCC", ok: false, why: "มี 4 ชุด เช่น {c,d} ไปถึง {f,g} ได้ แต่ {f,g} กลับมา {c,d} ไม่ได้" },
    ]} />
  </>,
  // 5.8 MST
  <>
    <p>กราฟมีน้ำหนัก (หน้า 78-79): แต่ละ edge มีน้ำหนัก w(u, v) ใน adjacency list เก็บเป็นคู่ (vertex, weight) และใน matrix เก็บน้ำหนักแทน 1 <b lang="en">Spanning tree</b> ของ undirected graph คือต้นไม้ที่เชื่อมทุก vertex โดยใช้ edge ของกราฟ <b lang="en">Minimum spanning tree (MST)</b> คือ spanning tree ที่น้ำหนักรวมน้อยสุด (หน้า 80-81)</p>
    <p>MST <b>ไม่จำเป็นต้องมีแบบเดียว</b> (หน้า 82) แต่ถ้าน้ำหนักของทุก edge ไม่ซ้ำกันเลย MST จะมีแบบเดียว</p>
    <p><b>แนวคิดทั่วไป (หน้า 83-84):</b> เก็บเซตของ edge A ซึ่งเป็นเซตย่อยของ MST เริ่มจากว่าง แล้วเพิ่ม edge ทีละเส้นที่ A ∪ {"{(u, v)}"} ยังเป็นเซตย่อยของ MST เส้นที่เพิ่มได้อย่างปลอดภัยเรียกว่า <b lang="en">safe edge</b> ตัว Prim เลือก safe edge ด้วยวิธี: เส้นน้ำหนักน้อยสุดที่เชื่อม A กับ vertex นอก A</p>
    <p><b>คำศัพท์ (หน้า 85):</b> <b lang="en">cut</b> (S, V − S) คือการแบ่ง vertex เป็นสองกลุ่ม edge <b lang="en">crosses the cut</b> ถ้าปลายหนึ่งอยู่ใน S อีกปลายอยู่ใน V − S และ <b lang="en">light edge</b> คือ edge ที่ข้าม cut และมีน้ำหนักน้อยสุดในบรรดา edge ที่ข้าม cut นั้น</p>
    <p><b>Prim (หน้า 86-96):</b> เลือก root r เริ่มจาก cut (S = {"{r}"}, V − S) แล้วทำซ้ำ: เลือก light edge เพิ่มเข้า A และอัปเดต cut จนกว่า A จะเป็น MST ตัวอย่างหน้า 87-90 ใช้ a เป็น root ได้ A = (a,b), (b,c), (c,i), (c,f), (f,g), (e,g), (c,d), (d,h) น้ำหนักรวม 37 เมื่อมี edge น้ำหนักเท่ากัน (หน้า 87 มี (b,c) กับ (a,e) ที่ 8 ทั้งคู่ สไลด์เลือก (b,c)) เอนจินของเราให้ตัวที่อยู่ก่อนใน V เมื่อ key เท่ากัน</p>
    <Wide><div className="col-wide"><GraphPlayer id="p-graph-prim" algo="prim" /></div></Wide>
    <p><b>Implementation (หน้า 91-98):</b> ใช้ min-priority queue Q ตามฟิลด์ <Code>key</Code> โดย <Code>key[v]</Code> คือน้ำหนักน้อยสุดของ edge ที่เชื่อม v เข้ากับต้นไม้ A (∞ ถ้าไม่มี) และ <Code>pred[v]</Code> คือพ่อของ v ในต้นไม้ แต่ละรอบ <Code>extractMin</Code> เอา u ที่ key น้อยสุดออกจาก Q แล้วดูเพื่อนบ้าน v ที่ยังอยู่ใน Q ถ้า w(u, v) &lt; key[v] ก็อัปเดตทั้ง pred กับ key ตารางที่ตัวเล่นแสดงคือตารางเดียวกับหน้า 93-96</p>
    <p><b>เวลา (หน้า 97):</b> สร้าง heap ด้วย buildMinHeap <M tex="O(V)" /> ลูป while ทำ |V| รอบ แต่ละรอบ extractMin <M tex="O(\log V)" /> รวม <M tex="O(V \log V)" /> ลูป for แต่ละ edge ปรากฏรวม 2|E| ครั้ง การทดสอบ v ∈ Q ทำใน <M tex="O(1)" /> ด้วยอาร์เรย์ <Code>isInQ</Code> และการอัปเดต key แต่ละครั้ง <M tex="O(\log V)" /> (ต้องรู้ตำแหน่งของ v ใน heap ด้วยอาร์เรย์ <Code>index</Code> หน้า 98) รวมทั้งหมด <M tex="O((V+E)\log V) = O(E \log V)" /></p>
    <InlineCheck id="5-8-first" skill={SK} q="Prim เริ่มจาก root a ในกราฟหน้า 83 (a มี edge ไป b น้ำหนัก 4 และไป e น้ำหนัก 8) edge แรกที่เลือกคืออะไร" options={[
      { text: "(a, b)", ok: true, why: "light edge ของ cut ({a}, V−{a}) คือเส้นที่น้ำหนักน้อยสุด ได้ (a,b) น้ำหนัก 4 (หน้า 87)" },
      { text: "(a, e)", ok: false, why: "(a,e) น้ำหนัก 8 มากกว่า (a,b) น้ำหนัก 4 ไม่ใช่ light edge" },
      { text: "(b, c)", ok: false, why: "(b,c) ยังไม่ข้าม cut ตอนเริ่ม เพราะ b ยังไม่อยู่ใน S" },
    ]} />
    <InlineCheck id="5-8-weight" skill={SK} q="น้ำหนักรวมของ MST จาก Prim ตัวอย่างหน้า 93-96 (root 1) เป็นเท่าไร" options={[
      { text: "50", ok: true, why: "5 + 18 + 15 + 9 + 3 = 50 (หน้า 96)" },
      { text: "71", ok: false, why: "71 เป็นน้ำหนัก MST ในตัวอย่างหน้า 81 คนละกราฟ" },
      { text: "32", ok: false, why: "32 = 5 + 15 + 9 + 3 ลืมรวม edge (2,4) น้ำหนัก 18 ซึ่งอยู่ใน MST ด้วย (pred[4] = 2)" },
    ]} />
  </>,
  // 5.9 Shortest paths
  <>
    <p><b>น้ำหนักของ path (หน้า 99):</b> ในกราฟมีน้ำหนัก G = (V, E) น้ำหนักของ path <M tex="p = \langle v_0, \dots, v_k\rangle" /> คือผลรวมน้ำหนักของ edge ใน path ปัญหา <b lang="en">single-source shortest paths</b> คือหา path ที่น้ำหนักน้อยสุดจาก source s ไปยังทุก vertex ที่เหลือ</p>
    <h2 className="font-display text-2xl font-bold">Dijkstra (หน้า 100-106)</h2>
    <p>ใช้ได้เมื่อ<b>น้ำหนักทุก edge ไม่ติดลบ</b> (หน้า 106) เก็บ <Code>d[u]</Code> คือน้ำหนักของ path ที่ดีที่สุดที่เจอตอนนี้จาก s ถึง u และ <Code>pred[u]</Code> คือตัวก่อนหน้า ใช้ min-priority queue Q ตาม d แต่ละรอบเอา u ที่ d น้อยสุดออกจาก Q ใส่ในเซต S (ตัวที่ได้ค่าสุดท้ายแล้ว) แล้ว<b>ผ่อนคลาย (relax)</b> edge ของ u: ถ้า d[v] &gt; d[u] + w(u, v) ก็ลด d[v] ลงและตั้ง pred[v] = u</p>
    <Wide><div className="col-wide"><GraphPlayer id="p-graph-dijkstra" algo="dijkstra" /></div></Wide>
    <p>ตัวอย่างหน้า 102-103 ตัวเล่นเอา s ก่อน (d = 0) แล้ว y (5) จากนั้น z (7), t (8) และ x (9) สังเกตว่า d[x] ลดจาก ∞ เหลือ 14 ตอนเอา y ออก เหลือ 13 ตอนเอา z ออก (7 + 6) และเหลือ 9 ตอนเอา t ออก เป็นการเจอทางที่ดีกว่าไปเรื่อย ๆ <b>เวลา (หน้า 104):</b> สร้าง Q <M tex="O(V)" /> extractMin |V| ครั้งรวม <M tex="O(V \log V)" /> relax รวม <M tex="O(E)" /> ครั้ง แต่ละครั้งที่ลด d ต้องแก้ตำแหน่งใน heap <M tex="O(\log V)" /> ได้ <M tex="O(E \log V)" /></p>
    <h2 className="font-display text-2xl font-bold">Negative-weight cycle และ Bellman-Ford (หน้า 107-112)</h2>
    <p>ถ้า edge มีน้ำหนักติดลบ Dijkstra ใช้ไม่ได้ และถ้าจาก s ไปถึง <b>cycle ที่น้ำหนักรวมติดลบ</b> ได้ shortest path จะ<i>ไม่มีความหมาย</i> เพราะวนรอบได้เรื่อย ๆ ให้ค่าเล็กลงไม่สิ้นสุด (หน้า 107) <b lang="en">Bellman-Ford</b> ใช้กับกราฟที่มี edge ติดลบได้ และ<b>คืนค่า boolean</b>: false ถ้ามี negative cycle ที่ไปถึงได้จาก s และ true พร้อมตารางผลลัพธ์ถ้าไม่มี</p>
    <p>วิธีทำ (หน้า 109): ตั้ง d เหมือน Dijkstra แล้วทำ <b>|V| − 1 รอบ</b> แต่ละรอบ relax ทุก edge หนึ่งครั้ง จากนั้นผ่านทุก edge อีกครั้ง ถ้ายังมี edge ที่ลดได้อีกแปลว่ามี negative cycle คืน false ไม่งั้นคืน true</p>
    <Wide><div className="col-wide"><GraphPlayer id="p-graph-bf" algo="bf" /></div></Wide>
    <p>ตัวอย่างหน้า 110-111: หลังรอบ 1 เหลือแค่ t = 6 กับ y = 7 รอบ 2 ได้ x = 4, z = 2 รอบ 3 ได้ t = 2 และรอบ 4 ได้ z = −2 ลำดับ edge ในแต่ละรอบมีผลต่อค่าที่เห็นในระหว่างทาง (ผลสุดท้ายเท่ากัน) สไลด์ไม่ได้บอกลำดับ เราเลือกลำดับที่ให้ผลแต่ละรอบตรงกับภาพ <b>เวลา (หน้า 112):</b> ตั้งค่า <M tex="O(V)" /> รอบ |V| − 1 รอบ รอบละ <M tex="O(E)" /> รวม <M tex="O(VE)" /> ตรวจรอบสุดท้าย <M tex="O(E)" /></p>
    <p><b>สรุป (หน้า 113):</b> Dijkstra เวลาน้อยกว่า (<M tex="O(E \log V)" />) แต่ต้องการน้ำหนักไม่ติดลบ ส่วน Bellman-Ford (<M tex="O(VE)" />) ใช้มักใช้เฉพาะเมื่อมีน้ำหนักติดลบ</p>
    <InlineCheck id="5-9-passes" skill={SK} q="กราฟมี 5 vertex Bellman-Ford ทำรอบ relax ทุก edge ทั้งหมดกี่รอบ (ไม่นับการตรวจ negative cycle ท้ายสุด)" options={[
      { text: "4 รอบ", ok: true, why: "|V| − 1 = 4 รอบ (บรรทัด 5 ของหน้า 109)" },
      { text: "5 รอบ", ok: false, why: "ลูปวิ่ง i จาก 1 ถึง |V| − 1 ไม่ใช่ถึง |V|" },
      { text: "ขึ้นกับจำนวน edge", ok: false, why: "จำนวนรอบขึ้นกับ |V| เท่านั้น จำนวน edge กำหนดแค่งานต่อรอบ" },
    ]} />
    <InlineCheck id="5-9-which" skill={SK} q="กราฟที่มี edge น้ำหนัก −2 และไม่มี negative cycle ควรใช้อัลกอริทึมไหน" options={[
      { text: "Bellman-Ford", ok: true, why: "Dijkstra ต้องการน้ำหนักไม่ติดลบ (หน้า 106) และ Bellman-Ford ถูกสร้างมาสำหรับกรณีนี้ (หน้า 113)" },
      { text: "Dijkstra", ok: false, why: "Dijkstra ใช้กับน้ำหนักติดลบไม่ได้ (หน้า 106)" },
      { text: "ใช้ได้ทั้งสองอย่างเท่ากัน", ok: false, why: "ผลของ Dijkstra ไม่รับประกันเมื่อมี edge ติดลบ" },
    ]} />
  </>,
];

/** เนื้อหาหัวข้อที่ k (0 = 5.1) */
export function SectionBody({ k }: { k: number }) {
  return <Prose>{bodies[k]}</Prose>;
}
export { Code };
