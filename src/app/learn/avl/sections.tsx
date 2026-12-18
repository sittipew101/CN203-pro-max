import { M } from "@/components/Math";
import { InlineCheck } from "@/components/lesson/InlineCheck";
import { BfCalc, Gallery, MinNodesDemo, RotationCases, SortedInsertDemo } from "@/components/lesson/avl/AvlDemos";
import { Code, Prose, Wide } from "@/components/lesson/Prose";
import { AvlPlayer } from "@/components/player/AvlPlayer";

// เนื้อหาจาก CN203-Lec03A-AVL-Trees.pdf (37 หน้า) สไลด์ไม่มี pseudocode ตัวเล่นจึงใช้ listing ที่เรียบเรียงเองจากคำอธิบายหน้า 9, 12, 19-20, 31
const SK = "avl-concepts";

const bodies: React.ReactNode[] = [
  // 3a.1
  <>
    <p>AVL tree คือ binary search tree ที่ <b lang="en">สมดุลตลอดเวลา</b> ตั้งชื่อตามผู้คิด (Adel&apos;son-Vel&apos;skiĭ กับ Landis, 1962) ต้นไม้ว่างหรือต้นไม้ที่ subtree ซ้ายกับขวาเป็น AVL ทั้งคู่ และความสูงสองฝั่งต่างกันไม่เกิน 1</p>
    <p className="text-center"><M block tex="|h_R - h_L| \le 1" /></p>
    <ul className="list-disc space-y-1 pl-6">
      <li>ความสูงของต้นไม้ = ความยาวเส้นทางที่ยาวที่สุดจาก root ไป leaf</li>
      <li>node เดียวสูง 0 และ <b>ต้นไม้ว่างสูง −1</b></li>
      <li>balance factor ของ node: <M tex="\mathrm{BF} = h_R - h_L" /> ขวาลบซ้าย</li>
      <li>ทุก node ของ AVL ต้องมี BF เป็น −1, 0 หรือ +1</li>
    </ul>
    <p>ระวังทิศ: BF บวกแปลว่าขวาสูงกว่า สไลด์ใช้ขวาลบซ้าย ตำราบางเล่มใช้ซ้ายลบขวา สไลด์และเฉลย Hw03 ใช้ขวาลบซ้ายเหมือนกัน</p>
    <Wide><div className="max-w-xl"><BfCalc /></div></Wide>
    <InlineCheck id="3a-1-bf" skill={SK} q="node หนึ่งมี subtree ซ้ายเป็นต้นไม้ว่าง และ subtree ขวาเป็น node เดียว BF เท่าไร" options={[
      { text: "+1", ok: true, why: "ต้นไม้ว่างสูง −1 node เดียวสูง 0 BF = 0 − (−1) = +1 ยังเป็น AVL" },
      { text: "0", ok: false, why: "ซ้ายว่างสูง −1 ไม่ใช่ 0 จึงได้ 0 − (−1) = +1" },
      { text: "−1", ok: false, why: "BF คือขวาลบซ้าย ขวาสูงกว่า จึงเป็นบวก" },
    ]} />
  </>,
  // 3a.2
  <>
    <p>ตัวอย่างทุกต้นจากสไลด์หน้า 4-5 กดเลือกดูได้ ผลตัดสินคำนวณจากต้นไม้จริง node ที่ผิดกฎขึ้นขอบแดงและพื้นสี</p>
    <Wide><Gallery /></Wide>
    <ul className="list-disc space-y-1 pl-6">
      <li>(a) ถึง (d) เป็น AVL ทั้งหมด รวมต้นไม้ว่างกับ node เดียว</li>
      <li>(e) สาม node ที่ไม่ใช่ AVL ทั้งสี่รูป: มี node ที่ BF เป็น ±2 อยู่หนึ่งตัว ซึ่งเป็น root ของแต่ละต้น</li>
      <li>(f) ใกล้เคียงสมดุลสมบูรณ์ แต่ AVL จะสมดุลสมบูรณ์หรือไม่ก็ได้ (สไลด์หน้า 5)</li>
      <li>(g) BST ธรรมดาที่ไม่ใช่ AVL ตัวที่พังไม่ใช่ root ต้องไล่ดูทุก node</li>
    </ul>
    <InlineCheck id="3a-2-g" skill={SK} q="ในต้นไม้ (g) node ไหนทำให้ไม่ใช่ AVL" options={[
      { text: "node 20 (BF = −2)", ok: true, why: "ซ้ายของ 20 คือ 10 ซึ่งสูง 2 (10 → 15 → 12) ขวาคือ 30 สูง 0 BF = 0 − 2 = −2" },
      { text: "node 40 ซึ่งเป็น root", ok: false, why: "ซ้ายของ 40 สูง 3 ขวา (50) สูง 2 BF = −1 ยังสมดุล ปัญหาอยู่ที่ลูกของมัน" },
      { text: "node 50", ok: false, why: "ซ้าย (45 → 47) สูง 1 ขวา (60) สูง 0 BF = −1 ยังสมดุล" },
    ]} />
  </>,
  // 3a.3
  <>
    <p><b>ทฤษฎีบท</b>: AVL tree ที่เก็บ <M tex="n" /> item มีความสูง <M tex="O(\log n)" /> ทำให้ search/insert/remove เป็น <M tex="O(\log n)" /> ในกรณีแย่สุด</p>
    <p>วิธีพิสูจน์ในสไลด์: หา <b>จำนวน node น้อยสุด</b> ของ AVL ที่สูง <M tex="h" /> เรียกว่า <M tex="n_h" /> (ถ้าต้นไม้สูง h มี node น้อยสุดเท่านี้ ต้นไม้ที่สูง h ใด ๆ มี node อย่างน้อยเท่านี้ ดังนั้น h ไม่มีทางสูงเกินไปเมื่อเทียบกับ n)</p>
    <ul className="list-disc space-y-1 pl-6">
      <li>ฐาน: <M tex="n_0 = 1" />, <M tex="n_1 = 2" /></li>
      <li>สำหรับ <M tex="h \ge 2" />: root มี subtree หนึ่งสูง h−1 อีกข้างสูงอย่างน้อย h−2 <M block tex="n_h = n_{h-1} + n_{h-2} + 1" /></li>
      <li>เพราะ <M tex="n_{h-1} > n_{h-2}" /> จึงได้ <M tex="n_h > 2\,n_{h-2}" /> ซ้อนกันได้ <M tex="n_h > 2^i\, n_{h-2i}" /></li>
      <li>ถึงฐานเมื่อ h เป็นคู่: <M tex="n > 2^{h/2}" /> จึง <M tex="h < 2\log_2 n" />; h เป็นคี่: <M tex="h < 2\log_2 n - 1" /> (สไลด์หน้า 7-8)</li>
    </ul>
    <p>ลองดูต้นไม้ที่เล็กที่สุดของแต่ละความสูง (ดูได้ถึง h = 4 เพราะต้นที่ใหญ่กว่านั้นเล็กเกินอ่านบนมือถือ) ซ้ายสูง h−1 ขวาสูง h−2 ซ้อนกันลงไป ตัวเลข N(h) ตรงกับตัวอย่าง Hw03</p>
    <Wide><MinNodesDemo /></Wide>
    <p>Hw03 ข้อ 1 ถาม leaf น้อยสุดของ AVL สูง 7 ใช้วิธีเดียวกัน แต่ฐานเป็น <M tex="L(0) = 1,\ L(1) = 1" /> และ <M tex="L(h) = L(h-1) + L(h-2)" /> ได้ 1, 1, 2, 3, 5, 8, 13, 21 ตอบ 21 ข้อ 2(ค) ถาม node น้อยสุดของ AVL สูง 4 ตอบ <M tex="N(4) = 12" /> (BST ได้ 5, heap ได้ 16)</p>
    <InlineCheck id="3a-3-n" skill={SK} q="AVL tree สูง 3 มี node น้อยที่สุดกี่ตัว" options={[
      { text: "7", ok: true, why: "N(3) = N(2) + N(1) + 1 = 4 + 2 + 1 = 7" },
      { text: "4", ok: false, why: "4 คือ N(2) ของความสูง 2 ไม่ใช่ 3" },
      { text: "8", ok: false, why: "8 ไม่ใช่ค่าจากสูตร ค่าจริงของ N(3) คือ N(2) + N(1) + 1 = 4 + 2 + 1 = 7" },
    ]} />
  </>,
  // 3a.4
  <>
    <p>insert ทำสองขั้น: (a) ใส่ item เป็น leaf เหมือน BST (b) ตรวจว่ายังเป็น AVL ไหม การใส่ leaf อาจเปลี่ยนความสูงของ node ทุกตัวบนทางจาก root ถึง node ใหม่ (สไลด์หน้า 9-11)</p>
    <p>ไล่ขึ้นจาก node ใหม่ <b>w</b> คำนวณ BF ใหม่ทีละตัว</p>
    <ul className="list-disc space-y-1 pl-6">
      <li><b>z</b> = node แรกที่เจอว่าไม่สมดุล (BF ไม่ใช่ −1, 0, +1)</li>
      <li><b>y</b> = ลูกของ z ที่สูงกว่า (เป็น ancestor ของ w)</li>
      <li><b>x</b> = ลูกของ y ที่สูงกว่า ถ้าเท่ากันเลือกตัวที่เป็น ancestor ของ w (บางกรณี x คือ w เอง)</li>
      <li>แล้วหมุน (<i lang="en">rotation</i>) ตาม x, y, z ให้เป็น AVL อีกครั้ง</li>
    </ul>
    <p>การหมุนมี 4 แบบ ขึ้นกับว่า z → y → x เอียงไปทางไหน สไลด์เรียก case 1 ถึง 4 ตามลำดับที่ปรากฏในตัวอย่าง (หน้า 16, 18, 22, 29-30)</p>
    <Wide><RotationCases /></Wide>
    <ul className="list-disc space-y-1 pl-6">
      <li>case 1 (ขวา-ขวา) กับ case 2 (ซ้าย-ซ้าย): <b>single rotation</b> y ขึ้นเป็นราก</li>
      <li>case 3 (ขวา-ซ้าย) กับ case 4 (ซ้าย-ขวา): <b>double rotation</b> x ขึ้นเป็นราก</li>
      <li>หลังหมุน ทั้งสามตัวเรียงตาม inorder เหมือนเดิม ต้นไม้ยังเป็น BST</li>
    </ul>
    <p>กดเดินหน้าทีละ step ตัวอย่าง insert 48 ที่ยังเป็น AVL กับ insert 55 ที่ทำให้พังคือสไลด์หน้า 9-11 ตัวอย่าง 1 และ 2 คือหน้า 15-18 ตัวอื่นมาจาก Hw03 และข้อสอบเก่า</p>
    <Wide><AvlPlayer id="avl-insert-player" fn="insert" /></Wide>
    <p><b>ข้อสังเกตของเรา</b> (สไลด์ไม่ได้เขียนตรง ๆ): insert หมุนอย่างมาก <b>ครั้งเดียว</b> (เดี่ยวหรือคู่) เพราะหลังหมุนความสูงของ subtree กลับมาเท่าก่อน insert จึงไม่มี node ข้างบนพัง เฉลย Hw03 ข้อ 3 วาดทีละขั้น: ใส่ leaf, ติดป้าย BF และ z y x, วาดหลังหมุน</p>
    <InlineCheck id="3a-4-case" skill={SK} q="insert แล้ว z เป็น BF +2, y เป็นลูกขวาของ z และ x เป็นลูกซ้ายของ y ต้องใช้ case ไหน" options={[
      { text: "case 3: double rotation", ok: true, why: "z → y ไปขวา แล้ว y → x ไปซ้าย รูปหัก (ขวา-ซ้าย) ต้องหมุนสองครั้ง x ขึ้นเป็นราก" },
      { text: "case 1: single rotation", ok: false, why: "single ใช้เมื่อ z → y → x เอียงไปทางเดียวกันตลอด ตรงนี้ y → x หักกลับ" },
      { text: "case 4: double rotation", ok: false, why: "case 4 คือซ้าย-ขวา z มี BF −2 ตัวนี้ BF +2 และ y อยู่ขวา" },
    ]} />
  </>,
  // 3a.5
  <>
    <p>remove ก็สองขั้นเหมือนกัน: (a) ลบแบบ BST (b) ตรวจ AVL จาก node ที่ถูกลบขึ้นไปถึง root ระวัง <b>node ที่ถูกลบจริง</b> อาจไม่ใช่ node ที่เก็บ key นั้น (สไลด์หน้า 19)</p>
    <ul className="list-disc space-y-1 pl-6">
      <li>ไม่มีลูก (หน้า 21-22): ตัด node ทิ้ง</li>
      <li>ลูกเดียว (หน้า 23-24): เอาลูกขึ้นมาแทน</li>
      <li>สองลูก (หน้า 25-30): เอา <b>inorder successor</b> (ตัวซ้ายสุดของ subtree ขวา) มาเก็บแทน แล้วลบ node ที่เคยเก็บ successor ซึ่งมีลูกไม่เกินหนึ่งตัว</li>
    </ul>
    <p>จากนั้นไล่ขึ้นจากตำแหน่งที่ลบ หา z ตัวแรกที่ไม่สมดุล y = ลูกของ z ที่สูงกว่า x = ลูกของ y ที่สูงกว่า แล้วหมุน ต่างจาก insert ตรงที่ <b>หมุนแล้วยังต้องตรวจต่อจนถึง root</b> เพราะความสูงของ subtree อาจลดลงจนตัวข้างบนพัง (หน้า 31) ตัวอย่าง 7 (หน้า 32-34) หมุนสองรอบ</p>
    <Wide><AvlPlayer id="avl-remove-player" fn="remove" /></Wide>
    <p><b>กรณี y มี BF 0</b> (ลูกของ y สูงเท่ากัน): สไลด์ตัวอย่าง 6 (หน้า 28-30) แสดงทั้ง case 4 และ case 2 ได้ต้นไม้ AVL ทั้งคู่ ตัวเล่นมีให้เลือกทั้งสองแบบ แต่ถ้า x เป็นต้นไม้ย่อยที่มีลูก หมุนคู่ไม่ช่วย ตัวเล่นจะบอกและถอยไปหมุนเดี่ยว ถ้าไม่แน่ใจ <b>หมุนเดี่ยว (x เอียงทางเดียวกับ y)</b> ใช้ได้เสมอ</p>
    <p className="rounded-xl border-[1.5px] border-line bg-card p-3 text-base">ที่มาของกฎนี้: สไลด์ไม่ได้บอกว่าเมื่อลูกของ y สูงเท่ากันต้องเลือก x ตัวไหน (ตอน insert ไม่เกิดกรณีนี้) เราจึงเลือกหมุนเดี่ยวเป็นค่าตั้งต้นเพราะถูกเสมอ ถ้าอาจารย์ในห้องสอนต่างจากนี้ ให้ยึดอาจารย์</p>
    <InlineCheck id="3a-5-succ" skill={SK} q="ลบ key ที่มีสองลูก ใช้ตัวไหนมาแทนตามสไลด์" options={[
      { text: "inorder successor (ซ้ายสุดของ subtree ขวา)", ok: true, why: "สไลด์หน้า 25 และ 27 ใช้ successor เช่นลบ 44 ได้ 48, ลบ 78 ได้ 88" },
      { text: "inorder predecessor (ขวาสุดของ subtree ซ้าย)", ok: false, why: "ในทางทฤษฎีใช้ได้เหมือนกัน แต่สไลด์และเฉลย Hw03 ใช้ successor ซึ่งให้ต้นไม้คนละรูป ข้อสอบจึงต้องใช้ successor" },
      { text: "ลูกซ้ายตัวใดก็ได้", ok: false, why: "ต้องเป็นตัวที่ทำให้ BST ยังเรียงถูกคือ successor หรือ predecessor เท่านั้น" },
    ]} />
  </>,
  // 3a.6
  <>
    <p>ทุกอย่างอาศัยความสูงเป็น <M tex="O(\log n)" /> (หัวข้อ 3a.3) ทุกการดำเนินการใช้เวลา <b>กรณีแย่สุด</b> ดังนี้ (สไลด์หน้า 35-37)</p>
    <div className="overflow-x-auto"><table className="w-full min-w-[32rem] border-collapse text-base">
      <thead><tr className="border-b-[1.5px] border-line text-left"><th className="py-2 pr-3">การดำเนินการ</th><th className="pr-3">ขั้นตอน</th><th>เวลา</th></tr></thead>
      <tbody className="[&_td]:border-b [&_td]:border-faint [&_td]:py-2 [&_td]:pr-3 [&_td]:align-top">
        <tr><td lang="en">search</td><td>เหมือน BST</td><td><M tex="O(\log n)" /></td></tr>
        <tr><td lang="en">insert</td><td>หาที่ <M tex="O(\log n)" />, สร้าง leaf <M tex="O(1)" />, ตรวจ BF ตามทางขึ้น <M tex="O(\log n)" />, หมุน <M tex="O(1)" /></td><td><M tex="O(\log n)" /></td></tr>
        <tr><td lang="en">remove</td><td>ลบแบบ BST <M tex="O(\log n)" />, ตรวจ BF ขึ้นถึง root พร้อมหมุนได้ <M tex="O(\log n)" /> ครั้ง ครั้งละ <M tex="O(1)" /></td><td><M tex="O(\log n)" /></td></tr>
      </tbody>
    </table></div>
    <p>ข้อสอบกลางภาค 1/2555 ให้ใช้ AVL เรียง n ตัวเลขใน <M tex="O(n \log n)" /> เฉลย Hw03 ข้อ 4: insert n ตัว ตัวละ <M tex="O(\log n)" /> รวม <M tex="O(n \log n)" /> แล้วเดิน inorder พิมพ์ทีละ node ใช้ <M tex="O(n)" /> รวมเป็น <M tex="O(n \log n)" /></p>
    <p>ลอง insert 1, 2, 3, … เรียงลำดับ BST ธรรมดาจะเป็นโซ่สูง n−1 ส่วน AVL หมุนตัวเองจนยังเตี้ย</p>
    <Wide><div className="max-w-2xl"><SortedInsertDemo /></div></Wide>
    <InlineCheck id="3a-6-remove" skill={SK} q="remove จาก AVL ใช้การหมุนได้กี่ครั้งในกรณีแย่สุด" options={[
      { text: "O(log n) ครั้ง ครั้งละ O(1)", ok: true, why: "หมุนแล้วความสูงอาจลด ตัวข้างบนอาจพังต่อ จึงหมุนได้ทุกชั้นถึง root รวม O(log n)" },
      { text: "ไม่เกิน 1 ครั้ง", ok: false, why: "นั่นคือ insert เท่านั้น remove ตัวอย่าง 7 ของสไลด์ต้องหมุนสองรอบ" },
      { text: "O(n) ครั้ง", ok: false, why: "ตรวจเฉพาะ node บนทางขึ้นสู่ root ซึ่งยาว O(log n)" },
    ]} />
  </>,
];

/** เนื้อหาหัวข้อที่ k (0 = 3a.1) */
export function SectionBody({ k }: { k: number }) {
  return <Prose>{bodies[k]}</Prose>;
}
export { Code };
