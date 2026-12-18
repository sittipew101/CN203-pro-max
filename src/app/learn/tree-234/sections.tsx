import { M } from "@/components/Math";
import { InlineCheck } from "@/components/lesson/InlineCheck";
import { HeightDemo, MultiWayDemo, NodeTypes, SplitCompare, ValidGallery } from "@/components/lesson/tree234/T234Demos";
import { Code, Prose, Wide } from "@/components/lesson/Prose";
import { Tree234Player } from "@/components/player/Tree234Player";

// เนื้อหาจาก CN203-Lec03B-234-Trees.pdf (34 หน้า) และ CN203-Lec03B-234-Trees-TopDownDeletion.pdf
// สไลด์ไม่มี pseudocode ตัวเล่นจึงใช้ listing ที่เรียบเรียงเองจากหน้า 17-31 และเอกสาร TopDownDeletion
const SK = "t234-concepts";

const bodies: React.ReactNode[] = [
  // 3b.1
  <>
    <p><b lang="en">Multi-way search tree of order m</b> คือ search tree ที่หนึ่ง node มีลูกได้หลายตัว (สไลด์หน้า 3-7) node หนึ่งที่มี <i>d</i> ลิงก์ จะเก็บ key <i>d − 1</i> ตัว และ <M tex="2 \le d \le m" /></p>
    <ul className="list-disc space-y-1 pl-6">
      <li>key ใน node เรียงจากน้อยไปมาก <M tex="k_1 < k_2 < \dots < k_{d-1}" /></li>
      <li>subtree ที่อยู่ระหว่าง <M tex="k_{i-1}" /> กับ <M tex="k_i" /> เก็บเฉพาะ key ที่อยู่ในช่วงนั้น</li>
      <li>subtree ซ้ายสุดมีแต่ key ที่น้อยกว่า <M tex="k_1" /> subtree ขวาสุดมีแต่ key ที่มากกว่า <M tex="k_{d-1}" /></li>
    </ul>
    <p>BST ธรรมดาก็คือ multi-way search tree ของ order 2: node หนึ่งเก็บ 1 key มี 2 ลิงก์ ถ้า order เป็น 4 หนึ่ง node เก็บได้ 1 ถึง 3 key</p>
    <p>ต้นไม้แบบนี้ <b>ไม่รับประกันความสมดุล</b> บางลิงก์ว่างได้ และใบอยู่ลึกไม่เท่ากัน (ดูภาพในหัวข้อถัดไป) 2-3-4 tree เติมกฎสองข้อลงไปให้มันสมดุล</p>
    <InlineCheck id="3b-1-keys" skill={SK} q="node ของ multi-way search tree order 5 มี 4 ลิงก์ เก็บกี่ key" options={[
      { text: "3 key", ok: true, why: "d ลิงก์ เก็บ d − 1 key จึง 4 − 1 = 3" },
      { text: "4 key", ok: false, why: "4 key ต้องมี 5 ลิงก์ ตัวนี้มีแค่ 4" },
      { text: "5 key", ok: false, why: "order 5 คือจำนวนลิงก์สูงสุดต่อ node ไม่ใช่จำนวน key" },
    ]} />
  </>,
  // 3b.2
  <>
    <p>ค้นหา key <i>k</i> (สไลด์หน้า 8-11): เริ่มที่ root เทียบ <i>k</i> กับ key ใน node จากซ้ายไปขวา</p>
    <ul className="list-disc space-y-1 pl-6">
      <li>เจอ <i>k</i> ใน node นี้: จบ สำเร็จ</li>
      <li><i>k</i> น้อยกว่า key ซ้ายสุด: ลง subtree ซ้ายสุด</li>
      <li><i>k</i> อยู่ระหว่างสอง key: ลงลิงก์ที่คั่นอยู่ระหว่างสอง key นั้น</li>
      <li><i>k</i> มากกว่า key ขวาสุด: ลง subtree ขวาสุด</li>
      <li>ลงไปแล้วเจอ <b>subtree ว่าง</b>: จบ ไม่สำเร็จ</li>
    </ul>
    <p>ภาพนี้คือต้นไม้จากสไลด์หน้า 10-11 กดเลือก key แล้วเดินทีละขั้น 62 ไปจบที่ <Code>61 62</Code> ส่วน 51 ไปตกที่ลิงก์ว่างใต้ <Code>52 54</Code></p>
    <Wide><div className="max-w-3xl"><MultiWayDemo /></div></Wide>
    <InlineCheck id="3b-2-51" skill={SK} q="ค้นหา 51 ในต้นไม้ข้างบน การค้นหาจบตรงไหน" options={[
      { text: "ที่ลิงก์ซ้ายสุดของ 52 54 ซึ่งว่าง ไม่สำเร็จ", ok: true, why: "root: 50 < 51 < 60 ไป 58 59, 51 < 58 ไป 52 54, 51 < 52 ลิงก์ซ้ายสุดว่าง" },
      { text: "ที่ node 55 56", ok: false, why: "55 56 อยู่ใต้ 57 ซึ่งอยู่ทางขวาของ 54 ส่วน 51 น้อยกว่า 52 จึงไม่ไปทางนั้น" },
      { text: "ที่ node 61 62", ok: false, why: "61 62 อยู่ใน subtree ของ 63 70 73 แต่ 51 < 60 จึงไม่ไปทางนั้นตั้งแต่ root" },
    ]} />
  </>,
  // 3b.3
  <>
    <p>ให้ <i>h</i> คือความสูงของ multi-way search tree order <i>m</i> (สไลด์หน้า 12)</p>
    <ul className="list-disc space-y-1 pl-6">
      <li>หนึ่ง node มี key ได้ไม่เกิน <i>m − 1</i> ตัว หา key ใน node แบบไล่ทีละตัวใช้ <M tex="O(m)" /> แบบ binary search ใช้ <M tex="O(\log m)" /></li>
      <li>ลงได้ไม่เกิน <i>h</i> ชั้น</li>
      <li>รวมกรณีแย่สุด <M tex="O(hm)" /> (linear) หรือ <M tex="O(h \log m)" /> (binary)</li>
    </ul>
    <p>หมายเหตุ: สำหรับ order 4 สไลด์หน้า 16 เขียน <M tex="O(h \cdot 3)" /> กับ <M tex="O(h \log 3)" /> เพราะ node หนึ่งมี key ไม่เกิน 3 ตัว ซึ่งเป็นค่าคงที่ ถ้า <i>h</i> เป็น <M tex="O(\log n)" /> ก็ได้ <M tex="O(\log n)" /></p>
    <p>ปัญหาของ multi-way search tree ธรรมดา (ข้อสังเกตของเรา ไม่ได้อยู่ในสไลด์) คือ <i>h</i> ไม่มีขอบบนที่รับประกัน จึงยังบอกไม่ได้ว่าเวลาเป็น <M tex="O(\log n)" /> ต้องมีกฎให้ต้นไม้สมดุลก่อน ซึ่งคือ 2-3-4 tree</p>
    <InlineCheck id="3b-3-cost" skill={SK} q="multi-way search tree order m สูง h ค้นหาใน node ด้วย binary search กรณีแย่สุดใช้เวลาเท่าไร" options={[
      { text: "O(h log m)", ok: true, why: "ลง h ชั้น ชั้นละ binary search ใน node ที่มี key ไม่เกิน m − 1 ตัว ใช้ O(log m)" },
      { text: "O(h m)", ok: false, why: "นั่นคือเวลาตอนไล่ทีละ key (linear) ไม่ใช่ binary search" },
      { text: "O(log n)", ok: false, why: "ยังบอกแบบนี้ไม่ได้ เพราะ h ของ multi-way search tree ธรรมดาอาจสูงถึง n" },
    ]} />
  </>,
  // 3b.4
  <>
    <p><b lang="en">2-3-4 tree</b> คือ multi-way search tree order 4 ที่มีกฎเพิ่มสองข้อ (สไลด์หน้า 13)</p>
    <ul className="list-disc space-y-1 pl-6">
      <li><b>Balance property</b>: ทุก internal node ต้องมีลิงก์ไปหา subtree ที่ไม่ว่างครบทุกลิงก์</li>
      <li><b>Depth property</b>: ใบทุกใบอยู่ลึกเท่ากัน</li>
    </ul>
    <p>จึงมี node ได้แค่สามแบบ:</p>
    <Wide><NodeTypes /></Wide>
    <p>ชื่อ 2-3-4 มาจากจำนวนลิงก์ที่ node หนึ่งมีได้ และต้นไม้นี้สมดุลสมบูรณ์ตามนิยาม ลองดูว่าต้นไหนผ่าน ต้นไหนพัง ตัวตัดสินคือฟังก์ชันตรวจนิยามจริง</p>
    <Wide><div className="max-w-3xl"><ValidGallery /></div></Wide>
    <InlineCheck id="3b-4-leaf" skill={SK} q="2-3-4 tree ที่ใบบางใบลึก 2 ชั้นและบางใบลึก 3 ชั้น ผิดกฎข้อไหน" options={[
      { text: "Depth property", ok: true, why: "ใบทุกใบต้องอยู่ชั้นเดียวกัน" },
      { text: "Balance property", ok: false, why: "balance property พูดถึงลิงก์ของ internal node ว่าต้องไม่ว่าง ไม่ได้พูดถึงความลึกของใบ" },
      { text: "ไม่ผิดกฎ", ok: false, why: "ผิด 2-3-4 tree ต้องมีใบชั้นเดียวกันทั้งหมด" },
    ]} />
  </>,
  // 3b.5
  <>
    <p><b>ทฤษฎีบท</b> (สไลด์หน้า 15): 2-3-4 tree ที่เก็บ n key มีความสูง <M tex="O(\log n)" /></p>
    <p>พิสูจน์: ให้ความสูงเป็น <i>h</i> ที่ชั้น <i>i</i> มี key อย่างน้อย <M tex="2^i" /> ตัว ดังนั้น</p>
    <p className="text-center"><M block tex="n \ge 1 + 2 + 2^2 + \dots + 2^h = 2^{h+1} - 1 \;\Rightarrow\; h \le \log_2(n+1) - 1" /></p>
    <p>ในทางกลับกัน ถ้าทุก node เป็น 4-node (3 key) ก็เก็บได้มากสุด <M tex="4^{h+1} - 1" /> ตัว ซึ่งเฉลย Hw04 ข้อ 1 และ 2 ได้จากสูตรทั่วไป <M tex="N(m,h) = m^{h+1} - 1" /> ของ multi-way search tree order <i>m</i> (ชั้น 0 มี 1 node, ชั้น 1 มี m node, … ชั้น h มี <M tex="m^h" /> node แต่ละ node ใส่ได้ m − 1 key)</p>
    <Wide><div className="max-w-3xl"><HeightDemo /></div></Wide>
    <InlineCheck id="3b-5-n" skill={SK} q="2-3-4 tree สูง 3 เก็บ key ได้มากสุดกี่ตัว (Hw04 ข้อ 2)" options={[
      { text: "255", ok: true, why: "4^(3+1) − 1 = 256 − 1 = 255 (ทุก node เป็น 4-node)" },
      { text: "63", ok: false, why: "63 คือ 4^3 − 1 ซึ่งใช้ h = 2 ความสูง 3 ต้องใช้ h + 1 = 4" },
      { text: "15", ok: false, why: "15 คือจำนวน key น้อยสุดของต้นสูง 3 (2^4 − 1) ไม่ใช่มากสุด" },
    ]} />
  </>,
  // 3b.6
  <>
    <p>ค้นหาใน 2-3-4 tree ใช้วิธีเดียวกับ multi-way search tree (หน้า 16) แต่ตอนนี้ไม่มีลิงก์ว่างใน internal node ถ้าลงถึงใบแล้วไม่เจอ ก็คือไม่มี key นั้น</p>
    <p>เวลา: ลงได้ <M tex="h = O(\log n)" /> ชั้น และแต่ละ node มี key ไม่เกิน 3 ตัว จึงเทียบไม่เกิน 3 ครั้งต่อชั้น กรณีแย่สุด <M tex="O(\log n)" /></p>
    <Wide><div className="max-w-5xl"><Tree234Player id="p-search" fns={["search"]} /></div></Wide>
    <InlineCheck id="3b-6-cmp" skill={SK} q="ค้นหา key ในใบของ 2-3-4 tree ที่สูง h เทียบ key ได้มากสุดกี่ครั้ง" options={[
      { text: "3(h+1) ครั้ง", ok: true, why: "มี h + 1 ชั้น แต่ละ node มี key ไม่เกิน 3 ตัว (นับของเรา สไลด์เขียนเป็น O(h·3))" },
      { text: "h ครั้ง", ok: false, why: "ชั้นหนึ่งอาจเทียบหลายครั้ง (ถึง 3 ครั้งใน 4-node)" },
      { text: "log n ครั้ง", ok: false, why: "log n เป็นขอบของ h ไม่ใช่จำนวนครั้งเทียบทั้งหมด" },
    ]} />
  </>,
  // 3b.7
  <>
    <p>insert แบบ <b>bottom-up</b> (สไลด์หน้า 17-21): ค้นหา <i>k</i> ลงไปถึงใบ <i>v</i> แล้วใส่ <i>k</i> ในใบนั้นเลย</p>
    <ul className="list-disc space-y-1 pl-6">
      <li>ใบมีที่ว่าง (ไม่เกิน 3 key หลังใส่): จบ</li>
      <li>ใส่แล้ว node กลายเป็น <b>5-node</b> (4 key <M tex="k_1 k_2 k_3 k_4" />) เรียกว่า <b>overflow</b> แก้ด้วย <b lang="en">split</b></li>
    </ul>
    <p>split (หน้า 19): แทน <i>v</i> ด้วย <i>v′</i> ที่เป็น 3-node เก็บ <M tex="k_1, k_2" /> กับ <i>v″</i> ที่เป็น 2-node เก็บ <M tex="k_4" /> แล้ว <b><M tex="k_3" /> ขึ้นไปใส่พ่อ</b> (ถ้า v เป็น root จะสร้าง root ใหม่) ถ้าพ่อล้นต่อก็ split ต่อขึ้นไปเรื่อย ๆ</p>
    <p>ลองกดตัวอย่าง: ใส่ 30 (split ครั้งเดียว), ใส่ 10 (split ต่อกันสองชั้น จบที่ root ใหม่) และ Hw04 ข้อ 3</p>
    <Wide><div className="max-w-5xl"><Tree234Player id="p-insbu" fns={["insertBU"]} /></div></Wide>
    <InlineCheck id="3b-7-split" skill={SK} q="5-node มี key a b c d (เรียงแล้ว) ตอน split แบบ bottom-up key ตัวไหนขึ้นไปหาพ่อ" options={[
      { text: "c (ตัวที่ 3)", ok: true, why: "สไลด์: v′ เก็บ k1 k2, v″ เก็บ k4 และ k3 ขึ้นไปหาพ่อ" },
      { text: "b (ตัวที่ 2)", ok: false, why: "ตัวกลางขึ้นเป็นกฎของ top-down ที่ split 4-node (3 key) ไม่ใช่ 5-node" },
      { text: "d (ตัวสุดท้าย)", ok: false, why: "d อยู่ใน v″ ที่เป็น 2-node ขวา" },
    ]} />
  </>,
  // 3b.8
  <>
    <p>วิเคราะห์ insert (สไลด์หน้า 22)</p>
    <ol className="list-decimal space-y-1 pl-6">
      <li>หาใบที่จะใส่ <i>k</i> ใช้ <M tex="O(\log n)" /> เพราะผ่าน <M tex="O(\log n)" /> node บนเส้นทางจาก root</li>
      <li>ใส่ <i>k</i> ในใบใช้ <M tex="O(1)" /></li>
      <li>ถ้าล้น split ครั้งละ <M tex="O(1)" /> กรณีแย่สุด split ต่อกันถึง root ได้ <M tex="O(\log n)" /> ครั้ง</li>
    </ol>
    <p>รวมแล้ว insert ใช้ <M tex="O(\log n)" /> กรณีแย่สุด</p>
    <InlineCheck id="3b-8-splits" skill={SK} q="insert หนึ่งครั้งใน 2-3-4 tree (bottom-up) split ได้มากสุดกี่ครั้ง" options={[
      { text: "O(log n) ครั้ง", ok: true, why: "overflow ส่งต่อขึ้นไปได้ทีละชั้นถึง root ซึ่งมี O(log n) ชั้น" },
      { text: "ไม่เกิน 1 ครั้ง", ok: false, why: "ตัวอย่างสไลด์หน้า 21 (insert 10) split สองครั้ง" },
      { text: "O(n) ครั้ง", ok: false, why: "split ไปตามเส้นทางขึ้น root เท่านั้น ซึ่งยาว O(log n)" },
    ]} />
  </>,
  // 3b.9
  <>
    <p>วิธีใน 3b.7 เรียก <b>bottom-up</b> เพราะลงไปถึงใบก่อน แล้วค่อยแก้ overflow ย้อนขึ้นมา (สไลด์หน้า 23) ส่วน <b>top-down</b> (หน้า 24-26) แก้ระหว่างทางลง:</p>
    <ul className="list-disc space-y-1 pl-6">
      <li>ลงตามเส้นทางค้นหา <i>k</i></li>
      <li>เจอ <b>4-node</b> (3 key) ตัวไหน split ทันที: <b>key กลางขึ้นไปหาพ่อ</b> ที่เหลือสองตัวแยกเป็นสองลูก</li>
      <li>ไม่เคยใส่ลงใน node ที่เต็ม เพราะ node ถูก split ไปก่อนแล้ว ใช้ผ่านราก-ใบเที่ยวเดียว</li>
    </ul>
    <p>ความต่างที่ต้องแยกให้ออก: bottom-up split 5-node (4 key) แล้ว key ตัวที่ 3 ขึ้น ส่วน top-down split 4-node (3 key) แล้ว key ตัวกลางขึ้น ใส่ key เดียวกันลงต้นไม้เดียวกัน ผลอาจต่างกัน ลองเทียบ:</p>
    <Wide><div className="max-w-5xl"><SplitCompare /></div></Wide>
    <p>ตัวเล่น top-down ต่อไปนี้มีตัวอย่างของสไลด์หน้า 25-26 และ Hw04 ข้อ 4 (ปลายภาค 2555)</p>
    <Wide><div className="max-w-5xl"><Tree234Player id="p-instd" fns={["insertTD"]} /></div></Wide>
    <InlineCheck id="3b-9-td" skill={SK} q="insert แบบ top-down จะ split node ไหน" options={[
      { text: "ทุก 4-node ที่เจอบนเส้นทางลงหา k", ok: true, why: "แม้ยังไม่มีอะไรล้น ก็ split ก่อนลงไป เพื่อให้พ่อมีที่ว่างรับ key กลาง" },
      { text: "เฉพาะ node ที่ล้นหลังใส่ k", ok: false, why: "นั่นคือ bottom-up top-down ไม่รอให้ล้น" },
      { text: "เฉพาะ root", ok: false, why: "ทุก 4-node บนเส้นทางต้อง split ไม่ใช่แค่ root" },
    ]} />
  </>,
  // 3b.10
  <>
    <p>ลบ key <i>k</i> (สไลด์หน้า 27-31): ลบได้จากใบเท่านั้น ถ้า <i>k</i> อยู่ใน internal node ให้เอา <b>inorder successor</b> (key ถัดไป ซึ่งอยู่ในใบเสมอ) มาแทน แล้วลบ successor ออกจากใบ (หน้า 27 ใช้ 27 แทน 24) ใช้ predecessor แทนก็ได้ แต่สไลด์และเฉลยใช้ successor</p>
    <p>ลบจากใบแล้วใบอาจว่าง เรียก <b>underflow</b> ให้ดู sibling ที่ติดกัน <i>w</i> ของ <i>v</i> และพ่อ <i>u</i></p>
    <ul className="list-disc space-y-1 pl-6">
      <li><b>Case 1: w เป็น 3-node หรือ 4-node</b> ทำ <b lang="en">transfer</b>: key ของ <i>u</i> ลงมาที่ <i>v</i> และ key ของ <i>w</i> ขึ้นไปที่ <i>u</i> จบ ไม่ underflow แล้ว</li>
      <li><b>Case 2: sibling ที่ติดกันเป็น 2-node หมด</b> ทำ <b lang="en">fusion</b>: รวม <i>v</i> กับ <i>w</i> และ key ของ <i>u</i> ที่คั่นอยู่เป็น node เดียว พ่อ <i>u</i> เสีย key ไปหนึ่งตัว อาจ underflow ต่อ ต้องทำซ้ำขึ้นไป</li>
    </ul>
    <p>ถ้า fusion ลามถึง root แล้ว root หมด key ตัวที่รวมแล้วจะเป็น root ใหม่ ต้นไม้เตี้ยลงหนึ่งชั้น</p>
    <p><b>ตัวเลือก sibling:</b> สไลด์ไม่บอกว่าเมื่อทั้งซ้ายและขวา transfer ได้ ให้เลือกข้างไหน ตัวเล่นนี้เลือกซ้ายก่อน ถ้าโจทย์เจอกรณีนี้จริงให้ถามผู้สอนว่าต้องการข้างไหน</p>
    <Wide><div className="max-w-5xl"><Tree234Player id="p-delbu" fns={["removeBU"]} /></div></Wide>
    <h3 className="font-display text-xl font-bold">แบบ top-down</h3>
    <p>เอกสาร TopDownDeletion (โน้ต CS 61B ที่แจกคู่กับสไลด์ เรียก transfer ว่า rotation) ลบแบบรอบเดียวจาก root ลงใบ แก้ <b>ก่อน</b> ลงไปถึง node ที่มี key เดียว (ที่ไม่ใช่ root) ทุกตัว เพื่อให้ใบที่ถึงมีอย่างน้อย 2 key แล้วลบได้เลยโดยไม่ underflow ทำ 3 อย่างเดิมคือ transfer (หมุน key ผ่านพ่อ), fusion (ดึง key พ่อลงมา) และถ้าพ่อเป็น root ที่มี key เดียวแล้วรวมกับ sibling ที่มี key เดียว node รวมเป็น root ใหม่ ความสูงลดลง</p>
    <p>ถ้า <i>k</i> อยู่ใน internal node ให้ไปหา successor ตามทาง (ลงลูกที่ตามหลัง <i>k</i> แล้วซ้ายสุด) ระหว่างทางแก้ node ที่มี key เดียวเหมือนเดิม เมื่อถึงใบ ให้เอา successor ออกแล้วเอาไปใส่แทน <i>k</i> ตัวอย่างในเอกสารลบ 40 ผ่าน fusion, transfer และ fusion ตามลำดับ</p>
    <Wide><div className="max-w-5xl"><Tree234Player id="p-deltd" fns={["removeTD"]} defaultPreset={0} /></div></Wide>
    <InlineCheck id="3b-10-fusion" skill={SK} q="v ว่างหลังลบ (bottom-up) และ sibling ที่ติดกันเป็น 2-node ทั้งหมด ทำอะไร" options={[
      { text: "fusion: รวม v, sibling และ key ของพ่อที่คั่นอยู่", ok: true, why: "sibling ไม่มี key เหลือให้ยืม จึงดึง key ของพ่อลงมารวมกัน พ่ออาจ underflow ต่อ" },
      { text: "transfer: ยืม key จาก sibling", ok: false, why: "sibling มี key เดียว ถ้าเอาไป sibling จะว่างเสียเอง" },
      { text: "split: แบ่ง v เป็นสอง node", ok: false, why: "split ใช้แก้ overflow ตอน insert ไม่ใช่ underflow ตอนลบ" },
    ]} />
  </>,
  // 3b.11
  <>
    <p>วิเคราะห์ delete (สไลด์หน้า 32)</p>
    <ol className="list-decimal space-y-1 pl-6">
      <li>หา node ที่มี key ที่จะลบ แย่สุดอยู่ที่ใบ ใช้ <M tex="O(\log n)" /></li>
      <li>ลบ key ที่ใบใช้ <M tex="O(1)" /></li>
      <li>แย่สุด underflow แล้วต้อง fusion ต่อกันขึ้นไปถึง root <M tex="O(\log n)" /> ครั้ง ครั้งละ <M tex="O(1)" /> รวม <M tex="O(\log n)" /></li>
    </ol>
    <p>รวมแล้ว delete ใช้ <M tex="O(\log n)" /> กรณีแย่สุด สังเกตว่า transfer จบในครั้งเดียว ส่วน fusion ลามขึ้นไปได้</p>
    <InlineCheck id="3b-11-which" skill={SK} q="operation ไหนที่ทำให้ underflow ลามไปชั้นบนได้" options={[
      { text: "fusion", ok: true, why: "fusion เอา key ของพ่อลงมา พ่อเสีย key ไปหนึ่งตัวและอาจว่าง" },
      { text: "transfer", ok: false, why: "transfer ย้าย key ไปมาพ่อ จำนวน key ของพ่อเท่าเดิม" },
      { text: "ไม่มี", ok: false, why: "fusion ลามได้ ตัวอย่างสไลด์หน้า 31 fusion สองชั้น" },
    ]} />
  </>,
  // 3b.12
  <>
    <p>สรุป (สไลด์หน้า 33-34)</p>
    <ul className="list-disc space-y-1 pl-6">
      <li>node หนึ่งเก็บได้ 1-3 key ถ้าจำนวน key เท่ากัน 2-3-4 tree เตี้ยกว่า binary tree (AVL หรือ BST) จึงน่าจะเร็วกว่า</li>
      <li>ต่างจาก AVL ตรงที่ insert และ delete ทำแบบ top-down ได้ ผ่านต้นไม้ครั้งเดียวจาก root ถึงใบ</li>
    </ul>
    <p>แต่เขียนจริงยาก เพราะมี node 3 แบบ:</p>
    <ul className="list-disc space-y-1 pl-6">
      <li>ตอน search ต้องเทียบ key ใน node หลายครั้ง</li>
      <li>ตอน insert/delete ต้องสร้างและทำลาย node ต่างชนิดกัน และต้องย้ายลิงก์กับข้อมูลระหว่าง node (overhead)</li>
      <li>ถ้าใช้ struct แบบ 4-node ตัวเดียวสำหรับทุกชนิด จะเปลืองที่เมื่อเก็บ 2-node หรือ 3-node</li>
    </ul>
    <p>บทถัดไปคือ B-Tree ทำควิซท้ายบทเพื่อเช็กว่า insert และ delete คล่องหรือยัง</p>
    <InlineCheck id="3b-12-why" skill={SK} q="ข้อได้เปรียบของ 2-3-4 tree เมื่อเทียบกับ AVL ตามสไลด์คืออะไร" options={[
      { text: "insert/delete แบบ top-down ผ่านต้นไม้รอบเดียว และเตี้ยกว่าเมื่อ key เท่ากัน", ok: true, why: "สองข้อนี้คือสรุปหน้า 33" },
      { text: "ไม่มีการเทียบ key ใน node", ok: false, why: "ตรงข้าม: ต้องเทียบ key ทีละตัวใน node ซึ่งสไลด์ยกเป็นข้อเสีย" },
      { text: "เขียน code ง่ายกว่า", ok: false, why: "สไลด์หน้า 34 บอกว่าเขียนยากกว่า เพราะมี node 3 ชนิด" },
    ]} />
  </>,
];

/** เนื้อหาหัวข้อที่ k (0 = 3b.1) */
export function SectionBody({ k }: { k: number }) {
  return <Prose>{bodies[k]}</Prose>;
}
export { Code };
