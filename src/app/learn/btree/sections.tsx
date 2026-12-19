import { M } from "@/components/Math";
import { InlineCheck } from "@/components/lesson/InlineCheck";
import { DiskCompare, HeightCalc, InsertOrderDemo, NodeFields, OpCostTable, ReadDepth, SplitCost, SplitDemo, ValidCheck } from "@/components/lesson/btree/BTreeDemos";
import { Code, Prose, Wide } from "@/components/lesson/Prose";
import { BTreePlayer } from "@/components/player/BTreePlayer";

// เนื้อหาจาก CN203-Lec03C-B-Trees.pdf (45 หน้า) และ CN203-Lec03C-Pseudocode-B-Tree-Delete.pdf
// delete ใช้ pseudocode ใน PDF เท่านั้น (ตามที่อาจารย์กำหนด) ส่วน search, create, split, insert ใช้ pseudocode ในสไลด์
const SK = "btree-concepts";

const bodies: React.ReactNode[] = [
  // 3c.1
  <>
    <p><b lang="en">B-tree</b> เป็น search tree ที่แต่ละ node เก็บ key ได้หลายตัวเหมือน 2-3-4 tree แต่กำหนดขอบเขตด้วยตัวเลข <b lang="en">minimum degree</b> <M tex="t \ge 2" /> (สไลด์หน้า 3-6) node <i>x</i> หนึ่งตัวมี field ดังนี้</p>
    <ul className="list-disc space-y-1 pl-6">
      <li><Code>n[x]</Code> จำนวน key ที่เก็บอยู่ตอนนี้</li>
      <li><Code>key_1[x] ≤ ... ≤ key_n[x]</Code> key เรียงจากน้อยไปมาก</li>
      <li><Code>leaf[x]</Code> บอกว่าเป็นใบหรือไม่</li>
      <li><Code>c_1[x] ... c_(n+1)[x]</Code> ลิงก์ไปลูก internal node มีลูกครบทุกช่อง ใบไม่มีลูก (ทุก <Code>c_i</Code> เป็น null)</li>
    </ul>
    <p>กดแต่ละ node ในภาพ (ต้นไม้จากสไลด์หน้า 5) เพื่อดู field ของมัน</p>
    <Wide><div className="col-wide"><NodeFields /></div></Wide>
    <p>และต้องครบสี่ข้อ</p>
    <ol className="list-decimal space-y-1 pl-6">
      <li>field ตามข้างบน</li>
      <li>key แบ่งช่วงของ subtree: ถ้า <M tex="k_i" /> เป็น key ใน subtree <M tex="c_i[x]" /> แล้ว <M tex="k_1 \le key_1[x] \le k_2 \le key_2[x] \le \dots \le key_{n[x]}[x] \le k_{n[x]+1}" /></li>
      <li><b>ใบทุกใบลึกเท่ากัน</b> ซึ่งคือความสูง <i>h</i> ของต้นไม้</li>
      <li>ขอบเขตจำนวน key: ถ้าไม่ว่าง root มี key อย่างน้อย 1 ตัว ส่วน node อื่นมีอย่างน้อย <M tex="t-1" /> ตัว (internal node ที่ไม่ใช่ root จึงมีลูกอย่างน้อย <i>t</i> ตัว) และทุก node มีได้ไม่เกิน <M tex="2t-1" /> ตัว (ลูกไม่เกิน <i>2t</i> ตัว) node ที่มีครบ <M tex="2t-1" /> ตัวเรียกว่า <b lang="en">full</b></li>
    </ol>
    <p><b>2-3-4 tree ก็คือ B-tree ที่ t = 2</b> (หมายเหตุท้ายหน้า 6) ขอบเขตจึงเป็น 1 ถึง 3 key ลองให้เครื่องตัดสินต้นไม้ด้านล่างทีละต้น โปรแกรมตรวจกฎทั้งสี่ข้อจริง และบอกข้อที่พัง</p>
    <Wide><div className="col-wide"><ValidCheck /></div></Wide>
    <InlineCheck id="3c-1-bounds" skill={SK} q="B-tree ที่ t = 3 node ที่ไม่ใช่ root เก็บได้กี่ key" options={[
      { text: "2 ถึง 5 key", ok: true, why: "ต่ำสุด t − 1 = 2 สูงสุด 2t − 1 = 5" },
      { text: "3 ถึง 6 key", ok: false, why: "นั่นคือ t ถึง 2t ซึ่งเป็นจำนวนลูก ไม่ใช่จำนวน key" },
      { text: "1 ถึง 5 key", ok: false, why: "ขอบล่าง 1 key ใช้เฉพาะ root ส่วน node อื่นต้องมีอย่างน้อย t − 1 = 2" },
    ]} />
  </>,
  // 3c.2
  <>
    <p>search tree ที่เรียนมา (BST, AVL) เป็น <b>main-memory-based structure</b> คือต้องโหลดทั้งโครงสร้างเข้า memory ก่อนใช้งาน (สไลด์หน้า 8) ถ้าข้อมูลใหญ่เกินกว่าจะอยู่ใน memory ต้องเก็บบนดิสก์ แล้ว B-tree ถูกออกแบบมาสำหรับกรณีนี้ ใช้ในระบบฐานข้อมูลอย่างกว้างขวาง</p>
    <p>เวลาทำงานของ operation แบ่งเป็นสองส่วน (หน้า 8-9)</p>
    <ul className="list-disc space-y-1 pl-6">
      <li>จำนวนครั้งที่เข้าถึงดิสก์ (อ่านหรือเขียน block ของข้อมูล)</li>
      <li>เวลา CPU ที่ใช้ประมวลผลข้อมูลที่อ่านมา</li>
    </ul>
    <p>ข้อสังเกตสำคัญ: จำนวนการเข้าถึงดิสก์ <b>มากกว่าเวลา CPU มาก</b> (ในสไลด์เขียน disk accesses ≫ CPU time) เราจึงพยายามลดจำนวนครั้งที่อ่านดิสก์ โดยอ่านหรือเขียนข้อมูลให้ได้มากที่สุดต่อครั้ง วิธีทำคือออกแบบให้ <b>node หนึ่งตัวใหญ่เท่า block หนึ่งก้อน</b> จำนวนครั้งที่เข้าถึงดิสก์จึงเป็นสัดส่วนกับ <b>ความสูงของต้นไม้</b></p>
    <p>ตารางนี้คำนวณความสูงจากสูตรของหัวข้อถัดไป เทียบกับ binary tree ที่สมดุลที่สุด (ตัวอย่างของเรา ไม่ได้อยู่ในสไลด์) ยิ่ง t ใหญ่ ต้นไม้ยิ่งเตี้ย อ่านดิสก์น้อยลง</p>
    <Wide><div className="col-wide"><DiskCompare /></div></Wide>
    <InlineCheck id="3c-2-why" skill={SK} q="ทำไม B-tree ถึงให้ node หนึ่งตัวมี key เยอะ ๆ" options={[
      { text: "node ใหญ่ = ต้นไม้เตี้ย = เข้าถึงดิสก์น้อยครั้ง ซึ่งแพงกว่าเวลา CPU มาก", ok: true, why: "ตรงกับสไลด์หน้า 9: disk accesses ≫ CPU time และจำนวน disk access เป็นสัดส่วนกับความสูง" },
      { text: "เพื่อให้เทียบ key ได้เร็วขึ้น", ok: false, why: "ในหนึ่ง node ต้องเทียบ key หลายตัว CPU ทำงานมากขึ้นด้วยซ้ำ ที่ดีขึ้นคือจำนวนครั้งที่อ่านดิสก์" },
      { text: "เพื่อไม่ต้องใช้ pseudocode split", ok: false, why: "B-tree ยังต้อง split อยู่ (หัวข้อ 3c.8)" },
    ]} />
  </>,
  // 3c.3
  <>
    <p><b>ทฤษฎีบท</b> (สไลด์หน้า 10-11): B-tree ไม่ว่างที่สูง <i>h</i> เก็บ <i>n</i> key และ minimum degree <M tex="t \ge 2" /> จะได้ <M tex="h \le \log_t \frac{n+1}{2}" /></p>
    <p>พิสูจน์: ต้นไม้สูง <i>h</i> มี node น้อยที่สุดเมื่อ root มี 1 key และ node อื่นมี <M tex="t-1" /> key (ขอบล่าง) ชั้นที่ 0 มี 1 node, ชั้นที่ 1 มี 2 node, ชั้นที่ 2 มี <M tex="2t" />, ชั้นที่ 3 มี <M tex="2t^2" /> และชั้นที่ <i>i</i> มี <M tex="2t^{i-1}" /> node ดังนั้น</p>
    <p className="overflow-x-auto"><M block tex="n \ge 1 + (t-1)\sum_{i=1}^{h} 2t^{i-1} = 1 + 2(t-1)\frac{t^h-1}{t-1} = 2t^h - 1" /></p>
    <p>จัดรูปได้ <M tex="t^h \le \frac{n+1}{2}" /> จึงได้ <M tex="h \le \log_t \frac{n+1}{2}" /> เพราะฉะนั้น <M tex="h = O(\log_t n)" /> การเพิ่ม t ทำให้ความสูงลดลงด้วยตัวคูณ <M tex="\log t" /> (สไลด์เขียนว่าจำนวน disk operations ลดลงมาก)</p>
    <p>อีกด้านหนึ่ง: ถ้าทุก node เต็ม (<M tex="2t-1" /> key และ <i>2t</i> ลูก) จำนวน node ที่ความสูง <i>h</i> คือ <M tex="1 + 2t + (2t)^2 + \dots + (2t)^h" /> จำนวน key สูงสุดคือ <M tex="(2t)^{h+1} - 1" /> (เฉลย Hw05 ข้อ 1) สไลด์หน้า 7 ใช้ t = 500, h = 2 ได้เกือบพันล้าน key</p>
    <p>ปรับ t, h และ n ในเครื่องคำนวณนี้ได้ ตัวเลขมาจากสูตรของจริง ไม่ได้พิมพ์เอง</p>
    <Wide><div className="col-wide"><HeightCalc /></div></Wide>
    <InlineCheck id="3c-3-hw05" skill={SK} q="Hw05 ข้อ 2 เก็บข้อมูล 1,000,000 ตัวใน B-tree ที่ minimum degree t = 4 สูงที่สุดกี่ชั้น (h_max)" options={[
      { text: "9", ok: true, why: "h ≤ log₄((1,000,000 + 1)/2) = 9.47 ปัดลงเพราะ h เป็นจำนวนเต็ม ได้ 9 (เฉลย Hw05)" },
      { text: "10", ok: false, why: "9.47 คือขอบบน h เป็นจำนวนเต็มที่ไม่เกิน 9.47 จึงปัดลงเป็น 9 ไม่ปัดขึ้น" },
      { text: "18", ok: false, why: "18 คือคำตอบของข้อ ก (2-3-4 tree, t = 2) ข้อ ข ใช้ t = 4 ซึ่งเตี้ยกว่า" },
    ]} />
  </>,
  // 3c.4
  <>
    <p>เพราะ node อยู่บนดิสก์ ทุก operation ของ B-tree ตั้งข้อสมมติสองข้อ (สไลด์หน้า 12)</p>
    <ol className="list-decimal space-y-1 pl-6">
      <li><b>root อยู่ใน main memory เสมอ</b> คืออ่าน root จากดิสก์มาแล้วก่อนเรียก operation ใด ๆ</li>
      <li>node ใดก็ตามที่ถูกส่งเป็นพารามิเตอร์ของ operation ต้องผ่านการ <Code>disk-read</Code> มาแล้ว</li>
    </ol>
    <p>pseudocode จึงมีคำสั่ง <Code>disk-read(c_i[x])</Code> ก่อนจะลงไปหาลูก และ <Code>disk-write(x)</Code> หลังแก้ node นั้น เครื่องเล่นในบทนี้นับสองคำสั่งนี้ให้ทุกครั้ง (ช่อง disk-read / disk-write) กฎการนับ: นับเฉพาะบรรทัดที่เขียน <Code>disk-read</Code> หรือ <Code>disk-write</Code> จริง และไม่นับ root ตอนเริ่ม</p>
    <p>กด node ในต้นไม้ด้านล่างเพื่อดูว่าต้องอ่านดิสก์กี่ครั้งกว่าจะถึง node นั้น</p>
    <Wide><div className="col-wide"><ReadDepth /></div></Wide>
    <InlineCheck id="3c-4-root" skill={SK} q="ตอนเรียก B-Tree-Search(root[T], k) ต้อง disk-read root ก่อนไหม" options={[
      { text: "ไม่ต้อง เพราะสมมติว่า root อยู่ใน memory แล้ว", ok: true, why: "ข้อสมมติ (a) ของสไลด์หน้า 12 ส่วน disk-read เริ่มที่ลูกของ root" },
      { text: "ต้อง เพราะทุก node อยู่บนดิสก์", ok: false, why: "ทุก node ยกเว้น root ตามข้อสมมติ (a) root ถูกอ่านไว้ก่อนแล้ว" },
      { text: "ขึ้นกับว่า root เป็นใบหรือไม่", ok: false, why: "ข้อสมมติไม่แยกกรณี root อยู่ใน memory เสมอ" },
    ]} />
  </>,
  // 3c.5
  <>
    <p><Code>B-Tree-Search(x, k)</Code> (สไลด์หน้า 13-15) ค้นแบบเดียวกับ multi-way search tree: ในแต่ละ node หา <i>i</i> ตัวแรกที่ <M tex="k \le key_i[x]" /> ถ้า <M tex="k = key_i[x]" /> ก็เจอ คืน <Code>(x, i)</Code> ถ้าไม่เจอและ <i>x</i> เป็นใบ คืน null ไม่เช่นนั้น <Code>disk-read(c_i[x])</Code> แล้วค้นต่อในลูกตัวนั้น เรียกครั้งแรกด้วย <Code>B-Tree-Search(root[T], k)</Code></p>
    <p>ตัวอย่างสไลด์หน้า 13: search U เจอใน node <Code>Q U X</Code> หน้า 14: search E ลง <Code>D H</Code> แล้วไปที่ใบ <Code>F G</Code> ไม่เจอ สไลด์วาดว่าถึง subtree ว่าง ส่วน pseudocode ตัดสินที่บรรทัด <Code>if leaf[x]</Code> แล้วคืน null (ผลเท่ากัน) เลือกตัวอย่างอื่นหรือใส่ต้นไม้เองได้</p>
    <Wide><div className="col-wide"><BTreePlayer id="p-bsearch" ops={["search"]} /></div></Wide>
    <InlineCheck id="3c-5-e" skill={SK} q="search E ในต้นไม้หน้า 14 อ่านดิสก์กี่ครั้ง (นับ disk-read ที่เรียกจริง)" options={[
      { text: "2 ครั้ง: อ่าน (D H) แล้วอ่านใบ (F G)", ok: true, why: "root M อยู่ใน memory แล้ว E < M ลง (D H) ซึ่งต้อง disk-read ครั้งที่ 1 แล้ว D < E < H ลงใบ (F G) disk-read ครั้งที่ 2" },
      { text: "3 ครั้ง", ok: false, why: "ที่ 3 ต้องนับ root ด้วย แต่ root อยู่ใน memory แล้ว (ข้อสมมติ a)" },
      { text: "1 ครั้ง", ok: false, why: "ต้นไม้สูง 2 ชั้นใต้ root และ E ไม่อยู่ใน (D H) ต้องลงไปถึงใบ จึงอ่านสองครั้ง" },
    ]} />
  </>,
  // 3c.6
  <>
    <p>กรณีแย่สุด (สไลด์หน้า 16): ค้นจาก root ลงไปถึงใบ</p>
    <ul className="list-disc space-y-1 pl-6">
      <li>จำนวน block ที่อ่าน: <M tex="O(h) = O(\log_t n)" /></li>
      <li>เวลา CPU ต่อ node: <M tex="n[x] < 2t" /> จึง <M tex="O(t)" /> รวมทั้งหมด <M tex="O(th) = O(t \log_t n)" /></li>
    </ul>
    <p>ตารางนี้ค้นทุก key ของต้นไม้หน้า 5 (สูง 2) ด้วยเอนจินจริง disk-read ไม่เกิน h ทุกแถว ส่วน E ไม่มีในต้นไม้ แต่ก็ต้องลงถึงใบ</p>
    <Wide><div className="col-wide"><OpCostTable op="search" /></div></Wide>
    <InlineCheck id="3c-6-cpu" skill={SK} q="เวลา CPU ของ B-Tree-Search กรณีแย่สุดคือข้อไหน" options={[
      { text: "O(t log_t n)", ok: true, why: "ลง h = O(log_t n) ชั้น ชั้นละเทียบ key ไม่เกิน 2t − 1 ตัว = O(t)" },
      { text: "O(log_t n)", ok: false, why: "นั่นคือจำนวนการเข้าถึงดิสก์ เวลา CPU ต้องคูณจำนวน key ที่เทียบในแต่ละ node (O(t)) ด้วย" },
      { text: "O(t)", ok: false, why: "ลืมนับจำนวนชั้น h ที่ต้องลง" },
    ]} />
  </>,
  // 3c.7
  <>
    <p>ก่อนเริ่ม insert ต้องมีต้นไม้ว่างก่อน <Code>B-Tree-Create(T)</Code> (สไลด์หน้า 17) สร้าง root เป็นใบที่ไม่มี key: จอง node ใหม่ ตั้ง <Code>leaf[x] ← true</Code>, <Code>n[x] ← 0</Code> แล้ว <Code>disk-write(x)</Code> และให้ <Code>root[T] ← x</Code> ใช้ disk 1 ครั้งกับ CPU คงที่ <M tex="O(1)" /></p>
    <p>ตัวเล่นนี้เริ่มจากต้นไม้ว่างแล้ว insert M (เพื่อให้เห็น Create ทำงาน) ตัวเล่นจะสลับ listing ไปที่ <Code>B-Tree-Create</Code> เมื่อถึงบรรทัดนั้น</p>
    <Wide><div className="col-wide"><BTreePlayer id="p-bcreate" ops={["insert"]} defaultPreset={0} /></div></Wide>
    <InlineCheck id="3c-7-cost" skill={SK} q="B-Tree-Create ใช้ disk operation กี่ครั้ง" options={[
      { text: "1 ครั้ง (disk-write(x))", ok: true, why: "สร้าง node ว่างหนึ่งตัวแล้วเขียนลงดิสก์ครั้งเดียว ไม่ต้องอ่านอะไร" },
      { text: "O(h)", ok: false, why: "ยังไม่มีต้นไม้ ไม่มีความสูงให้ลง" },
      { text: "2t − 1 ครั้ง", ok: false, why: "node ใหม่ไม่มี key ให้เขียนทีละตัว เขียนทั้ง node ครั้งเดียว" },
    ]} />
  </>,
  // 3c.8
  <>
    <p><b lang="en">Split</b> เป็น operation พื้นฐานที่ใช้ตอน insert เมื่อเจอ node ที่เต็ม (สไลด์หน้า 18-20) node เต็ม <i>y</i> มี <M tex="2t-1" /> key ถูกแบ่งที่ key กลาง <Code>key_t[y]</Code> เป็นสอง node ที่มี <M tex="t-1" /> key เท่ากัน key กลางขึ้นไปอยู่ใน parent ซึ่งต้อง <b>ยังไม่เต็ม</b> ถ้า <i>y</i> เป็น root ที่เต็ม ต้องสร้าง root ใหม่ที่ว่าง ให้ <i>y</i> เป็นลูกตัวแรก แล้วเรียก split ความสูงของต้นไม้เพิ่มขึ้น 1 (หน้า 21)</p>
    <p><Code>B-Tree-Split-Child(x, i, y)</Code> รับ 3 อย่าง (หน้า 19): internal node <i>x</i> ที่ไม่เต็ม, index <i>i</i> และ <i>y = c_i[x]</i> ที่เต็ม ปรับ <i>t</i> ดูรูปก่อนและหลัง split</p>
    <Wide><div className="col-wide"><SplitDemo /></div></Wide>
    <p>ลองตัวเล่นกับตัวอย่างสไลด์หน้า 21 (root เต็ม) และหน้า 27 (y เต็มที่ t = 3 ใส่ P แล้ว P ไปทาง y ส่วน R ไป z ตามสไลด์ ใบข้างเคียง H J กับ W X เราเติมเอง) ใน listing สไลด์ไม่มีเลขบรรทัด เลขในตัวเล่นเป็นของเรา</p>
    <Wide><div className="col-wide"><BTreePlayer id="p-bsplit" ops={["insert"]} defaultPreset={1} /></div></Wide>
    <InlineCheck id="3c-8-key" skill={SK} q="t = 3, y = (M N Q T U) เต็ม ตอน split key ไหนขึ้นไปหา x" options={[
      { text: "Q", ok: true, why: "key_t[y] = key_3[y] ตัวที่ 3 คือ Q เหลือ (M N) ใน y และ (T U) ใน z ข้างละ t − 1 = 2" },
      { text: "N", ok: false, why: "N คือ key ที่ 2 ถ้าขึ้น N จะเหลือฝั่งซ้าย 1 ตัวฝั่งขวา 3 ตัว ซึ่งไม่เท่ากัน" },
      { text: "T", ok: false, why: "T คือ key ที่ 4 ซ้ายจะเหลือ 3 ขวา 1 ตัว ไม่ตรงกับ t − 1 ทั้งสองข้าง" },
    ]} />
  </>,
  // 3c.9
  <>
    <p>ต้นทุนของ split (สไลด์หน้า 22): เวลา CPU <M tex="O(t)" /> เพราะมี loop คัดลอก <M tex="t-1" /> key และ <i>t</i> ลูกไปที่ <i>z</i> กับ loop เลื่อน key/ลูกใน <i>x</i> ส่วน disk operation เป็น <M tex="O(1)" /> คือ <Code>disk-write(y)</Code>, <Code>disk-write(z)</Code>, <Code>disk-write(x)</Code> อย่างละครั้ง</p>
    <Wide><div className="col-wide"><SplitCost /></div></Wide>
    <InlineCheck id="3c-9-cost" skill={SK} q="t ใหญ่ขึ้นสิบเท่า ต้นทุน split เปลี่ยนอย่างไร" options={[
      { text: "CPU โตขึ้นราวสิบเท่า แต่ disk-write ยังเป็น 3 ครั้ง", ok: true, why: "loop คัดลอกมี t − 1 กับ t รอบ (O(t)) ส่วนจำนวน node ที่เขียนยังเป็น y, z, x" },
      { text: "ทั้ง CPU และ disk โตสิบเท่า", ok: false, why: "disk-write นับเป็นจำนวน node ที่เขียน ไม่ใช่จำนวน key ใน node จึงคงที่ที่ 3" },
      { text: "ไม่เปลี่ยน", ok: false, why: "loop คัดลอก key กับลูกวิ่ง t รอบ CPU จึงโตตาม t" },
    ]} />
  </>,
  // 3c.10
  <>
    <p>แนวคิดของ insert (สไลด์หน้า 23): ลงจาก root ถึงใบครั้งเดียว และ <b>split ทุก node ที่เต็มระหว่างทาง (รวมใบด้วย)</b> เพื่อให้ตอนถึงใบ มันไม่เต็มแน่ ใส่ key ได้เลย ไม่ต้องย้อนกลับขึ้นไป <Code>B-Tree-Insert(T, k)</Code> (หน้า 24) ดูที่ root: ถ้าไม่เต็มเรียก <Code>B-Tree-Insert-Nonfull(r, k)</Code> ถ้าเต็มก็สร้าง root ใหม่ <i>s</i> ที่มี <i>r</i> เป็นลูก split แล้วจึง insert ต่อ</p>
    <p><Code>B-Tree-Insert-Nonfull(x, k)</Code> (หน้า 25) ถ้า <i>x</i> เป็นใบ เลื่อน key ที่มากกว่า <i>k</i> ไปทางขวาแล้วใส่ <i>k</i> ถ้าเป็น internal node หา <i>i</i> ของลูกที่ต้องลง <Code>disk-read</Code> ลูก ถ้าเต็มก็ split ก่อน แล้วเลือกฝั่งด้วย <Code>if (k &gt; key_i[x])</Code> จึงเรียกซ้อนลงไป</p>
    <p>ตัวอย่างหน้า 28-31 (t = 3) ใส่ B, Q, L, F ต่อกัน (ปุ่มตัวอย่างแต่ละอัน คือต้นไม้ก่อนใส่ key นั้น) จุดที่ข้อสอบชอบ: <b>insert L หน้า 30</b> ใบ <Code>J K</Code> ที่ L จะไปอยู่ยังมีที่ว่าง แต่ root มี 5 key เต็ม จึงถูก split ตั้งแต่ต้นทาง ความสูงเพิ่ม 1</p>
    <Wide><div className="col-wide"><BTreePlayer id="p-binsert" ops={["insert"]} defaultPreset={5} /></div></Wide>
    <p>ข้อสังเกตของเรา (ไม่ได้อยู่ในสไลด์): ที่ t = 2 ขั้นตอนนี้เหมือน insert แบบ top-down ของ 2-3-4 tree ทุกประการ เราทดสอบเทียบกับ <Code>insertTD</Code> ในบท 2-3-4 แล้วได้ต้นไม้เหมือนกัน และสไลด์ไม่ได้บอกว่าจะทำอย่างไรเมื่อ key ซ้ำ เครื่องเล่นของเราจึงไม่เพิ่มซ้ำ</p>
    <InlineCheck id="3c-10-l" skill={SK} q="สไลด์หน้า 30 insert L ทำไม root ถึงถูก split ทั้งที่ใบ (J K) ยังมีที่ว่าง" options={[
      { text: "เพราะ root เต็ม (5 key = 2t − 1) และ insert split ทุก node ที่เต็มระหว่างทาง", ok: true, why: "algorithm ไม่รู้ล่วงหน้าว่าใบมีที่ว่าง มันแค่กันไม่ให้ node ที่เต็มอยู่บนทาง" },
      { text: "เพราะ L มากกว่า key ทุกตัวใน root", ok: false, why: "L อยู่ระหว่าง G กับ M จึงลงลูกตัวที่ 2 (J K) ไม่เกี่ยวกับการ split" },
      { text: "เพราะใบ (J K) มี key น้อยกว่า t", ok: false, why: "J K มี 2 = t − 1 key ซึ่งถูกกฎ และใบไม่ได้ถูก split" },
    ]} />
  </>,
  // 3c.11
  <>
    <p>ต้นทุน insert (สไลด์หน้า 32): แต่ละชั้นทำ disk-read และ disk-write ได้ O(1) ครั้ง จึงเข้าถึงดิสก์ <M tex="O(h)" /> ครั้ง เวลา CPU รวม <M tex="O(th) = O(t \log_t n)" /></p>
    <p>ความสูงของผลลัพธ์ขึ้นกับลำดับที่ใส่ key ด้วย นี่คือ Hw06 ข้อ 1 (ปลายภาค 2555): ใส่ 1 ถึง 10 ลง B-tree ที่ t = 2 ได้ 2 แบบ แบบที่ 1 เรียง 1, 2, ..., 10 แบบที่ 2 ใส่ตามลำดับ 3, 4, 5, 1, 8, 10, 9, 6, 2, 7 ควรเลือกแบบไหนเพื่อค้นข้อมูลได้ดี เฉลยคือแบบที่ 2 เพราะต้นไม้เตี้ยกว่า ลองเปลี่ยนลำดับหรือ t เองได้</p>
    <Wide><div className="col-wide"><InsertOrderDemo /></div></Wide>
    <InlineCheck id="3c-11-hw06" skill={SK} q="Hw06 ข้อ 1: key 1-10 ที่ t = 2 ใส่แบบ 1, 2, ..., 10 กับแบบ 3, 4, 5, 1, 8, 10, 9, 6, 2, 7 ความสูงเป็นเท่าไร" options={[
      { text: "แบบแรกสูง 2 แบบหลังสูง 1 จึงเลือกแบบหลัง", ok: true, why: "แบบแรกได้ 4 / (2) (6 8) / ใบ 5 ใบ ส่วนแบบหลังได้ (4 8) / ใบ 3 ใบ ค้นข้อมูลเสียเวลาลงน้อยกว่า" },
      { text: "สูงเท่ากัน เลือกแบบไหนก็ได้", ok: false, why: "ใส่ key ชุดเดียวกันคนละลำดับ ได้โครงสร้างต่างกัน ผลจากเอนจินคือ 2 กับ 1" },
      { text: "แบบแรกเตี้ยกว่า เพราะเรียงอยู่แล้ว", ok: false, why: "ข้อมูลเรียงทำให้ใส่ที่ใบขวาสุดตลอด และ split ต่อเนื่อง ต้นไม้จึงไม่ได้เตี้ยกว่า" },
    ]} />
  </>,
  // 3c.12
  <>
    <p>delete ซับซ้อนกว่า insert เพราะลบ key จาก node ไหนก็ได้ ไม่ใช่เฉพาะใบ แต่แนวคิดคล้ายกัน (สไลด์หน้า 33-34): insert ไม่ยอมให้ node <i>ล้น</i> (split ทุก node เต็มที่เจอ) ส่วน delete ไม่ยอมให้ node <i>ขาด</i> คือทุก node ที่ลงไปถึง (ยกเว้น root) ต้องมี key <b>อย่างน้อย t ตัว</b> ก่อนลบ จึงถอน key ออกแล้วไม่ต่ำกว่า t − 1</p>
    <p>โจทย์ Hw06 ให้ทำตาม Pseudocode ของ B-Tree-Delete ที่เรียนในชั้นเรียน บทนี้จึงใช้ <b>pseudocode ในไฟล์ B-Tree Delete เท่านั้น</b> (ฉบับปรับปรุง 24 ก.พ. 2023) ซึ่งมีฟังก์ชัน <Code>B-TREE-DELETE</Code>, <Code>B-TREE-DEL-NONMIN</Code>, <Code>B-TREE-DEL-PRED</Code>, <Code>B-TREE-DEL-SUCC</Code>, <Code>B-TREE-KEY-FROM-LEFT</Code>, <Code>B-TREE-KEY-FROM-RIGHT</Code>, <Code>B-TREE-JOIN-NODES</Code> และ <Code>B-TREE-KEYDEL</Code> ตัวเล่นสลับ listing ให้ตามฟังก์ชันที่กำลังทำงาน เลขบรรทัดตรงกับเลขใน PDF</p>
    <p>กรณีของ <Code>B-TREE-DEL-NONMIN(x, k)</Code> (สไลด์หน้า 35-44 แผนภาพ predecessor/successor อยู่หน้า 33 และ 42 ส่วนลบที่ใบหลัง 1a/1b อยู่หน้า 39-40)</p>
    <ul className="list-disc space-y-1 pl-6">
      <li><b>k อยู่ใน x ที่เป็นใบ</b> (กรณี 2): ลบออกเลย</li>
      <li><b>k อยู่ใน internal node x</b> (กรณี 3): ดูลูก <i>y</i> ที่นำหน้า k ถ้า y มี ≥ t key (<b>3a</b>) เอา predecessor ของ k มาแทน ไม่เช่นนั้นดูลูก <i>z</i> ที่ตามหลัง ถ้า z มี ≥ t key (<b>3b</b>) เอา successor มาแทน ถ้า y และ z มี t − 1 key เท่ากัน (<b>3c</b>) รวม y + k + z เป็น node เดียวแล้วลบ k ในนั้น</li>
      <li><b>k ไม่อยู่ใน x</b> (กรณี 1): ต้องลงลูก <Code>c_i[x]</Code> ถ้ามันมี t − 1 key ต้องเติมก่อน ลำดับในไฟล์ (สไลด์หน้า 36 เรียก transfer ว่า 1a และ fusion ว่า 1b): <b>transfer จาก sibling ซ้าย</b> (ถ้ามีและเหลือ ≥ t) แล้ว <b>transfer จาก sibling ขวา</b> ถ้าเติมไม่ได้ให้ <b>fusion กับ sibling ซ้ายก่อน</b> (ถ้ามี) ไม่เช่นนั้น fusion กับ sibling ขวา</li>
      <li>ถ้า root เหลือ 0 key หลังลบ ให้ root ลงไปเป็นลูกตัวแรก ความสูงลด 1</li>
    </ul>
    <p>หมายเหตุ: สไลด์หน้า 38 วาดผล fusion ทั้งสองข้างให้ดู ส่วน pseudocode กำหนดลำดับไว้ชัด (ซ้ายก่อน) ตัวเล่นและเฉลยของเราทำตาม pseudocode ภาพของ fusion ฝั่งซ้ายบนสไลด์หน้า 40 ดูเหมือนพิมพ์ key ผิดเป็น Q R T U V (ควรเป็น R S T U V ตามหน้า 38) เราใช้ตามหน้า 38</p>
    <p>ลองตัวอย่างจากสไลด์หน้า 37-44 และเฉลย Hw06 ข้อ 2 (ลบ C, P, V ต่อกัน), ข้อ 3 (ลบ L แล้วลบ K) และข้อ 4 (ลบ Q) ปุ่มแต่ละปุ่มคือต้นไม้ก่อนลบ key นั้น</p>
    <Wide><div className="col-wide"><BTreePlayer id="p-bdelete" ops={["delete"]} defaultPreset={0} /></div></Wide>
    <p>เปรียบเทียบกับ 2-3-4 tree (ข้อสังเกตของเรา ไม่ได้อยู่ในสไลด์): delete แบบ top-down ของ 2-3-4 ในเอกสาร TopDownDeletion หา successor ก่อน ส่วน B-tree ใน PDF นี้ลองฝั่ง predecessor ก่อน และเลือก sibling ซ้ายก่อนเมื่อต้อง transfer ผลลัพธ์จึงอาจต่างกันได้แม้ t = 2 ข้อสอบจะบอกว่าให้ใช้ pseudocode ตัวไหน</p>
    <InlineCheck id="3c-12-1b" skill={SK} q="t = 3 ลบ V จาก (T X) ที่ลูกคือ (R S) (U V) (Y Z) ได้ผลอย่างไรตาม pseudocode" options={[
      { text: "X / (R S T U) (Y Z)", ok: true, why: "ลูก (U V) มี t − 1 key sibling ซ้าย (R S) ก็มี t − 1 และ sibling ขวา (Y Z) ก็เช่นกัน จึง fusion กับซ้ายก่อน (บรรทัด 35): R S + T + U V แล้วลบ V" },
      { text: "T / (R S) (U X Y Z)", ok: false, why: "นั่นคือ fusion กับ sibling ขวา pseudocode เลือกซ้ายก่อนถ้ามี (i > 1) ส่วนขวาใช้เมื่อเป็นลูกตัวแรกเท่านั้น" },
      { text: "S X / (R) (T U) (Y Z)", ok: false, why: "นั่นคือ transfer จาก sibling ซ้าย ซึ่งทำได้ต่อเมื่อซ้ายมี ≥ t key แต่ (R S) มีแค่ 2 = t − 1" },
    ]} />
  </>,
  // 3c.13
  <>
    <p>ต้นทุน delete (สไลด์หน้า 45): ระหว่างลงต้นไม้อาจต้อง transfer หรือ fusion แต่ละครั้งใช้ disk-read/disk-write O(1) กระบวนการจบเมื่อ</p>
    <ul className="list-disc space-y-1 pl-6">
      <li>ถึงใบ: ใช้ <M tex="O(h)" /> disk operations</li>
      <li>ถึง internal node ที่มี k: ก็ใช้ <M tex="O(h)" /> เพราะต้องหา predecessor หรือ successor ที่ใบเพื่อมาแทนแล้วลบที่ใบ</li>
    </ul>
    <p>รวม delete ใช้ disk operations <M tex="O(h)" /> และเวลา CPU <M tex="O(th) = O(t \log_t n)" /> ตารางนี้ลบทีละ key ของต้นไม้หน้า 5 (t = 2) แต่ละแถวเริ่มจากต้นไม้เดิม ดูว่าตอนไหนเกิด transfer หรือ fusion และ disk-read/write กี่ครั้ง (นับตามบรรทัดใน pseudocode)</p>
    <Wide><div className="col-wide"><OpCostTable op="delete" /></div></Wide>
    <InlineCheck id="3c-13-cost" skill={SK} q="ทำไม delete key ที่อยู่ใน internal node ยังเป็น O(h) disk operations" options={[
      { text: "เพราะแทนด้วย predecessor/successor ที่อยู่ที่ใบ ซึ่งลงจาก node นั้นไปอีกไม่เกินความสูงที่เหลือ", ok: true, why: "สไลด์หน้า 45 (b): รวมทางลงจาก root ถึง node ที่มี k และทางลงต่อไปใบ ยาวไม่เกิน h" },
      { text: "เพราะ internal node มี key น้อยกว่าใบ", ok: false, why: "ไม่เกี่ยวกับจำนวน key ต้นทุนมาจากจำนวนชั้นที่ผ่าน" },
      { text: "เพราะไม่ต้อง rebalance", ok: false, why: "ต้อง ระหว่างทางอาจเกิด transfer หรือ fusion ได้ชั้นละ O(1) ครั้ง" },
    ]} />
  </>,
];

/** เนื้อหาหัวข้อที่ k (0 = 3c.1) */
export function SectionBody({ k }: { k: number }) {
  return <Prose>{bodies[k]}</Prose>;
}
export { Code };
