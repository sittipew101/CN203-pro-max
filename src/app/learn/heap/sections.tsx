import { M } from "@/components/Math";
import { InlineCheck } from "@/components/lesson/InlineCheck";
import { SectionDone } from "@/components/lesson/SectionDone";
import { HeapPlayer } from "@/components/player/HeapPlayer";
import { HeapViz } from "@/components/player/HeapViz";
import { SortedArrayPlayer } from "@/components/player/SortedArrayPlayer";
import { CostCompare } from "@/components/lesson/CostCompare";
import { InterfaceDiagram } from "@/components/lesson/InterfaceDiagram";
import { PathDemo } from "@/components/lesson/PathDemo";
import { PQDemo } from "@/components/lesson/PQDemo";
import { topics } from "@/content/topics";

const sections = topics.find((t) => t.id === "heap")!.sections;
export const toc = sections.map((s) => ({ id: s.id, no: s.no, title: s.title }));

// ต้นไม้ตัวอย่างจากสไลด์หน้า 6 (12 ตัว) ใช้ทั้งหัวข้อ 1.1 และ 1.2
const SLIDE_HEAP = [95, 82, 51, 63, 70, 37, 10, 43, 27, 55, 34, 30];

function Section({ k, children }: { k: number; children: React.ReactNode }) {
  const s = sections[k];
  return (
    <section id={s.id} aria-labelledby={`${s.id}-h`} className="mt-16 scroll-mt-4 max-w-3xl">
      <h2 id={`${s.id}-h`} lang="en" className="font-display text-2xl font-bold"><span className="mr-3 font-mono text-lg text-accent-text">{s.no}</span>{s.title}</h2>
      <div className="mt-4 space-y-4 text-lg [&_code]:font-mono [&_code]:text-base">{children}</div>
      <SectionDone id={s.id} />
    </section>
  );
}

const Code = ({ children }: { children: React.ReactNode }) => <code lang="en" className="rounded bg-accent-soft px-1.5">{children}</code>;
const Wide = ({ children }: { children: React.ReactNode }) => <div className="max-w-6xl">{children}</div>;

export function Sections() {
  return (
    <>
      <Section k={0}>
        <p>heap คือ binary tree ที่ต้องมีสองข้อนี้พร้อมกัน</p>
        <ol className="list-decimal space-y-1 pl-6">
          <li>เป็น <b lang="en">complete binary tree</b> คือเติม node ครบทีละชั้นจากบนลงล่าง ชั้นสุดท้ายเติมจากซ้ายไปขวา ไม่มีช่องว่าง</li>
          <li>มี <b lang="en">heap-order property</b> คือพ่อกับลูกต้องเรียงตามกฎ ขึ้นกับว่าเป็น heap ชนิดไหน</li>
        </ol>
        <p>heap มีสองชนิด ใช้กฎกับทุก node <M tex="v" /> ที่ไม่ใช่ root</p>
        <ul className="list-disc space-y-1 pl-6">
          <li><b lang="en">max-heap</b>: <M tex="\mathrm{key}(\mathrm{parent}(v)) \ge \mathrm{key}(v)" /> ตัวที่ใหญ่สุดอยู่ที่ root</li>
          <li><b lang="en">min-heap</b>: <M tex="\mathrm{key}(\mathrm{parent}(v)) \le \mathrm{key}(v)" /> ตัวที่เล็กสุดอยู่ที่ root</li>
        </ul>
        <p>บทนี้เรียนผ่าน max-heap ตามสไลด์ min-heap ใช้แนวคิดเดียวกัน แก้ทิศของการเปรียบเทียบนิดเดียว</p>
        <p>heap เป็นต้นไม้ที่เรียงหลวม ๆ (<i lang="en">weakly ordered</i>) ตามเส้นทางจาก root ลงไปถึง leaf ค่าเรียงจากมากไปน้อย แต่ heap ไม่ได้บอกว่าลูกซ้ายกับลูกขวาตัวไหนใหญ่กว่า ต่างจาก BST ที่ซ้ายเล็กขวาใหญ่เสมอ</p>
        <Wide><div className="grid max-w-3xl gap-4 sm:grid-cols-2">
          <figure className="rounded-2xl border-[1.5px] border-line bg-card p-4"><HeapViz a={[82, 63, 70, 43, 27, 55]} /><figcaption className="mt-2 text-sm text-ink-soft">max-heap (สไลด์หน้า 4) 82 ใหญ่สุดอยู่ root</figcaption></figure>
          <figure className="rounded-2xl border-[1.5px] border-line bg-card p-4"><HeapViz a={[1, 3, 6, 5, 7, 9]} /><figcaption className="mt-2 text-sm text-ink-soft">min-heap (สไลด์หน้า 4) 1 เล็กสุดอยู่ root</figcaption></figure>
        </div></Wide>
        <Wide><div className="max-w-md rounded-2xl border-[1.5px] border-line bg-card p-4"><HeapViz a={SLIDE_HEAP} /></div></Wide>
        <p className="text-base text-ink-soft">ตัวอย่าง max-heap 12 ตัว (จากสไลด์หน้า 6) เลข 95 อยู่ root ส่วน 82 กับ 51 ไม่มีความสัมพันธ์ว่าตัวไหนใหญ่กว่าในเชิงโครงสร้างของ heap นอกจากทั้งคู่ไม่เกิน 95</p>
        <InlineCheck id="1-1-sibling" q="ใน max-heap ลูกซ้ายของ node หนึ่งต้องน้อยกว่าลูกขวาไหม" options={[
          { text: "ไม่ต้อง", ok: true, why: "heap กำหนดแค่พ่อกับลูก ซ้ายกับขวาจะตัวไหนใหญ่กว่าก็ได้ ในรูปข้างบน 82 ใหญ่กว่า 51" },
          { text: "ต้อง ซ้ายน้อยกว่าขวา", ok: false, why: "นั่นเป็นกฎของ BST ไม่ใช่ heap" },
          { text: "ต้อง ซ้ายมากกว่าขวา", ok: false, why: "heap ไม่ได้กำหนดลำดับระหว่างพี่น้องเลย" },
        ]} />
      </Section>

      <Section k={1}>
        <p>เก็บ heap ใน array ธรรมดา ไม่ต้องมี pointer แต่ละ node เก็บในช่องของ array และตำแหน่งในต้นไม้ตรงกับ index เรียงจากซ้ายไปขวาทีละชั้น <b>index 0 คือ root</b> index 1 คือลูกซ้ายของ root และต่อไปเรื่อย ๆ</p>
        <p>heap เป็น complete tree ดังนั้น array เต็มตั้งแต่ index 0 ถึง <M tex="n-1" /> (<M tex="n" /> คือจำนวน node) ไม่มีช่องว่างตรงกลาง จึงหาญาติของ node ที่ index <M tex="i" /> ได้ด้วยสูตร</p>
        <M block tex="\begin{aligned}\mathrm{parent}(i) &= \lfloor (i-1)/2 \rfloor \\ \mathrm{leftChild}(i) &= 2i+1 \\ \mathrm{rightChild}(i) &= 2i+2\end{aligned}" />
        <p>ในสไลด์ <Code>(i - 1) / 2</Code> คือหารจำนวนเต็ม (ปัดเศษทิ้ง)</p>
        <Wide><div className="max-w-md rounded-2xl border-[1.5px] border-line bg-card p-4"><HeapViz a={SLIDE_HEAP} focus={[4, 1, 9, 10]} tags={{ 4: ["i"], 1: ["p"], 9: ["l"], 10: ["r"] }} /></div></Wide>
        <p className="text-base text-ink-soft">ถ้า i = 4 พ่อ (p) อยู่ที่ <M tex="\lfloor 3/2 \rfloor = 1" /> ลูกซ้าย (l) อยู่ที่ <M tex="2\cdot4+1 = 9" /> ลูกขวา (r) อยู่ที่ <M tex="2\cdot 4+2 = 10" /></p>
        <p>อีกข้อที่ใช้บ่อย: ใน heap ที่มี <M tex="n" /> ตัว <M tex="A[\lfloor n/2 \rfloor]" /> ถึง <M tex="A[n-1]" /> เป็น leaf ทั้งหมด internal node ตัวสุดท้ายจึงอยู่ที่ index <M tex="\lfloor n/2 \rfloor - 1" /> (สไลด์เขียน <Code>n/2</Code> แบบหารจำนวนเต็ม)</p>
        <p><b>ตัวอย่างแนวข้อสอบ</b> max-heap มี 2427 ตัว ค่าไม่ซ้ำกัน ค่าน้อยสุดอยู่ index ไหนได้บ้าง: ตัวน้อยสุดต้องไม่มีลูก (ถ้ามีลูก ลูกต้องน้อยกว่าไปอีก) จึงอยู่ใน leaf คือ <Code>A[1213]</Code> ถึง <Code>A[2426]</Code> (<M tex="\lfloor 2427/2 \rfloor = 1213" />) มี 1214 ตัว ถ้าจะหาว่าตัวน้อยสุดอยู่ตัวไหน ต้องเทียบ leaf ทุกตัวแบบหาค่าต่ำสุด ใช้ <M tex="1214 - 1 = 1213" /> ครั้ง</p>
        <InlineCheck id="1-2-parent" q="node ที่ index 5 มีพ่ออยู่ index อะไร" options={[
          { text: "2", ok: true, why: "(5 − 1) / 2 = 2" },
          { text: "3", ok: false, why: "3 คือ (5 + 1) / 2 สูตรของพ่อคือ (i − 1) / 2 เพราะ index เริ่มที่ 0" },
          { text: "1", ok: false, why: "ถ้าพ่ออยู่ index 1 ลูกจะอยู่ที่ 3 กับ 4 ส่วน index 5 กับ 6 เป็นลูกของ index 2" },
        ]} />
      </Section>

      <Section k={2}>
        <p>heap มีสองการดำเนินการหลัก คือ <b>insert</b> ใส่ item ใหม่ และ <b>removeMax</b> เอา item ที่ key ใหญ่สุดออก สองตัวนี้ต้องรักษาทั้งความเป็น complete tree และ heap-order</p>
        <h3 className="pt-2 font-display text-xl font-bold">Insert</h3>
        <ol className="list-decimal space-y-1 pl-6">
          <li>สร้าง node ใหม่เป็น node สุดท้ายของ heap คือช่องท้าย array แล้วเพิ่ม <Code>n</Code> หนึ่ง</li>
          <li>heap-order อาจเสียเพราะ item ใหม่ใหญ่กว่าพ่อ จึงดัน item ขึ้นไปตามทางไป root</li>
          <li>หยุดเมื่อถึง root หรือเมื่อพ่อมี key มากกว่าหรือเท่ากับ item ใหม่</li>
        </ol>
        <p>สังเกตโค้ดในสไลด์ ไม่ได้ swap ทีละคู่ แต่เลื่อนพ่อลงมาแทนที่ไปเรื่อย ๆ แล้ววาง item ลงช่องสุดท้ายที่ถูกต้องครั้งเดียว ในตัวเล่นข้างล่าง item ที่ถืออยู่แสดงเป็นป้าย &quot;ถือ&quot; เพราะยังไม่ได้เขียนลง A</p>
        <Wide><HeapPlayer fn="insert" id="p-insert" /></Wide>
        <h3 className="pt-2 font-display text-xl font-bold">maxHeapify</h3>
        <p><Code>maxHeapify(A, i)</Code> ซ่อมให้ subtree ที่ root อยู่ index <Code>i</Code> กลับเป็น max-heap โดยปล่อยให้ <Code>A[i]</Code> ลอยลง (float down) เงื่อนไขก่อนเรียกคือ subtree ของ leftChild(i) กับ rightChild(i) ต้องเป็น max-heap อยู่แล้ว มีแค่ <Code>A[i]</Code> ที่อาจเล็กกว่าลูก</p>
        <p>ลำดับในโค้ด: หา largest ระหว่าง i, l, r โดยเช็ค <Code>l &lt; n</Code> ก่อนเทียบ key (ถ้าไม่มีลูกก็ไม่เทียบ) ถ้า largest ไม่ใช่ i ให้สลับแล้วเรียกซ้ำที่ตำแหน่งที่ item ลงไป ถ้าเป็น i ก็จบ</p>
        <Wide><HeapPlayer fn="maxHeapify" id="p-heapify" /></Wide>
        <p><b>ข้อสอบชอบถามจำนวนครั้ง</b> ยังไม่มีเฉลยทางการ เว็บนี้นับแบบนี้ การเปรียบเทียบนับเฉพาะการเทียบ key ที่เกิดขึ้นจริง ถ้าลูกไม่มี (<Code>l &lt; n</Code> หรือ <Code>r &lt; n</Code> เป็นเท็จ) ตัว <Code>&amp;&amp;</Code> จะไม่เทียบ key จึงไม่นับ ส่วนการเรียก maxHeapify นับทุกครั้ง รวมครั้งที่ลงไปถึง leaf</p>
        <h3 className="pt-2 font-display text-xl font-bold">removeMax</h3>
        <ol className="list-decimal space-y-1 pl-6">
          <li>ตัวที่ใหญ่สุดอยู่ root (index 0) เสมอ จำค่าไว้เพื่อคืน</li>
          <li>เอา item จาก node สุดท้ายมาไว้ที่ root แล้วลด <Code>n</Code> หนึ่ง</li>
          <li>heap-order อาจเสียที่ root จึงเรียก <Code>maxHeapify(A, 0)</Code> (ที่เพิ่งเล่นข้างบน) ให้มันจมลงไป</li>
        </ol>
        <Wide><HeapPlayer fn="removeMax" id="p-removemax" /></Wide>
      </Section>

      <Section k={3}>
        <p>heap เป็น complete binary tree ความสูงจึงเป็น <M tex="O(\log n)" /> (จากทฤษฎีของ complete binary tree ในบท BST)</p>
        <ul className="list-disc space-y-2 pl-6">
          <li><b>insert</b>: กรณีแย่สุด item ใหม่ต้องขึ้นไปถึง root ใช้เวลาตามความสูง <M tex="O(\log n)" /></li>
          <li><b>removeMax</b>: กรณีแย่สุด item ที่ย้ายมาไว้ root ต้องจมลงไปถึง leaf ก็ตามความสูง <M tex="O(\log n)" /></li>
        </ul>
        <PathDemo />
      </Section>

      <Section k={4}>
        <p>heap ใช้เรียงข้อมูลได้ เรียกว่า <b lang="en">heapsort</b> มีสองแบบในสไลด์</p>
        <p><b>แบบแรก</b> ใส่ item ทุกตัวจาก array ลง heap (insert ครั้งละตัว) แล้ว removeMax ทีละตัวใส่กลับ array จนว่าง ใช้เวลา <M tex="O(n\log n)" /> (ทั้งสองขั้นขั้นละ <M tex="O(n\log n)" />) แต่ต้องมีโครงสร้าง heap เพิ่ม <M tex="O(n)" /> จึง<b>ไม่ใช่ in-place</b> (in-place คือใช้ที่เพิ่มแค่ <M tex="O(1)" /> นอกจาก array ที่จะเรียง)</p>
        <p><b>แบบที่สอง</b> เร็วกว่าและประหยัดที่กว่า</p>
        <ol className="list-decimal space-y-1 pl-6">
          <li>มอง array เดิมเป็น complete binary tree แล้ว build max-heap จากล่างขึ้นบนด้วย <Code>buildMaxHeap</Code> เรียก maxHeapify กับ internal node ทุกตัวจากตัวท้ายขึ้นไปถึง root (leaf อยู่ที่ <M tex="A[\lfloor n/2 \rfloor]" /> ถึง <M tex="A[n-1]" /> จึงเริ่มที่ <M tex="i = \lfloor n/2 \rfloor - 1" />)</li>
          <li>เอา root (ตัวใหญ่สุด) สลับไปท้าย heap ลด <Code>n</Code> แล้ว maxHeapify ที่ root ทำซ้ำจน heap เหลือตัวเดียว ส่วนท้ายของ array คือส่วนที่เรียงเสร็จ จึงเป็น in-place</li>
        </ol>
        <Wide><HeapPlayer fn="buildMaxHeap" id="p-build" /></Wide>
        <Wide><HeapPlayer fn="heapSort" id="p-heapsort" /></Wide>
        <p className="text-base text-ink-soft">ใน heapSort ช่องที่เรียงเสร็จแล้ว (index ตั้งแต่ n เป็นต้นไป) แสดงในแถว array ด้วยพื้นสีอ่อน และหายไปจากต้นไม้</p>
        <h3 className="pt-2 font-display text-xl font-bold">buildMaxHeap ใช้ <M tex="O(n)" /></h3>
        <p>ให้ heap สูง <M tex="d" /> (<M tex="d=\log_2 n" />) กรณีแย่สุด maxHeapify ของ node ที่ลึก <M tex="d-k" /> ต้องจมได้ <M tex="k" /> ชั้น และชั้นนั้นมี <M tex="2^{d-k}" /> node รวมแล้ว</p>
        <M block tex="\sum_{k=1}^{d} 2^{d-k}\,k \;=\; 2^d \sum_{k=1}^{d} \frac{k}{2^k} \;<\; 2^d \cdot 2 \;\le\; 2n" />
        <p>เพราะ <M tex="\sum_{k=1}^{\infty} k/2^k = 2" /> (สไลด์พิสูจน์โดยแตก <M tex="1/2 + 2/4 + 3/8 + \dots" /> เป็นแถวของอนุกรมเรขาคณิต ได้ <M tex="1 + 1/2 + 1/4 + \dots = 2" />) แปลว่า buildMaxHeap เป็น <M tex="O(n)" /> ไม่ใช่ <M tex="O(n\log n)" /></p>
        <p>heapSort ทั้งก้อน: buildMaxHeap <M tex="O(n)" /> รวมกับ maxHeapify <M tex="n-1" /> ครั้ง ครั้งละ <M tex="O(\log n)" /> ได้ <M tex="O(n\log n)" /> ในกรณีแย่สุด</p>
      </Section>

      <Section k={5}>
        <p><b>priority queue</b> (PQ) คือ container ที่ใส่ item ที่มี priority เข้าไปได้ และเอาออกตามลำดับ priority ไม่ใช่ตามลำดับที่ใส่ แต่ละ item อยู่ในรูป <M tex="(i, p(i))" /> เมื่อ <M tex="p(i)" /> คือ priority ของ item <M tex="i" /> เวอร์ชันของสไลด์ removeMax เอาตัวที่ priority มากสุดออกก่อน</p>
        <p>priority เป็น object ชนิดไหนก็ได้ ขอแค่มี <i lang="en">total order</i> คือเทียบสอง item ไหนก็บอกได้เสมอว่าอันไหนมาก่อน</p>
        <p>ภาพด้านล่างทำตามรูปสไลด์หน้า 31 ใส่ (B, &quot;3&quot;), (A, &quot;1&quot;), (C, &quot;4&quot;), (D, &quot;2&quot;) แล้วใน PQ ตัวที่อยู่ front คือ (A, &quot;1&quot;) ตัวนี้ออกก่อนตอน removeMax แปลว่ารูปนี้ถือว่า<b>เลขน้อยสำคัญกว่า</b> เหมือนอันดับ 1 มาก่อนอันดับ 2 คำว่า &quot;max&quot; หมายถึง priority สูงสุด ไม่ได้แปลว่าตัวเลขมากสุดเสมอ ขึ้นกับว่า total order นิยามไว้แบบไหน</p>
        <PQDemo />
      </Section>

      <Section k={6}>
        <p>PQ มีการดำเนินการพื้นฐาน 5 อย่าง</p>
        <div className="overflow-x-auto"><table className="w-full border-collapse text-base" lang="en">
          <thead><tr className="border-b-[1.5px] border-line text-left"><th className="py-2 pr-4">operation</th><th>ทำอะไร</th></tr></thead>
          <tbody className="[&_td]:border-b [&_td]:border-faint [&_td]:py-2 [&_td]:pr-4 [&_td:first-child]:font-mono">
            <tr><td>insert(i)</td><td lang="th">ใส่ PQ item ใหม่</td></tr>
            <tr><td>removeMax()</td><td lang="th">เอา item ที่ priority มากสุดออก ถ้า PQ ว่างจะ error</td></tr>
            <tr><td>max()</td><td lang="th">คืน item ที่ priority มากสุดโดยไม่เอาออก ถ้า PQ ว่างจะ error</td></tr>
            <tr><td>size()</td><td lang="th">คืนจำนวน item</td></tr>
            <tr><td>isEmpty()</td><td lang="th">เช็คว่า PQ ว่างไหม</td></tr>
          </tbody>
        </table></div>
        <PQDemo full />
      </Section>

      <Section k={7}>
        <p>ในสไลด์ ผู้ออกแบบ ADT กำหนดสอง interface ก่อน แล้วคลาส <Code>PQ</Code> ค่อย implement</p>
        <ul className="list-disc space-y-2 pl-6">
          <li><Code>PQItem</Code>: ตัว item ต้องมี <Code>toString()</Code> พิมพ์ข้อมูล, <Code>getPriority()</Code> คืน priority และ <Code>compareTo(other)</Code> เทียบ priority ของ item นี้กับอีกตัว คืนค่ามากกว่า, เท่ากับ, หรือน้อยกว่า 0 เมื่อ priority ของตัวนี้ มากกว่า, เท่ากับ, หรือน้อยกว่า</li>
          <li><Code>PQADT</Code>: รวม 5 operation จากหัวข้อ 1.7 (<Code>insert</Code>, <Code>removeMax</Code>, <Code>max</Code>, <Code>size</Code>, <Code>isEmpty</Code>)</li>
        </ul>
        <InterfaceDiagram />
        <p>แยกแบบนี้เพื่อให้เลือก implement ได้หลายวิธี (sorted array หรือ heap) โดยโค้ดที่เรียกใช้ PQ ไม่ต้องเปลี่ยน</p>
      </Section>

      <Section k={8}>
        <p>สไลด์ implement สองแบบ ทั้งสองเก็บ item ใน array <Code>item[]</Code> กับตัวนับ <Code>nItems</Code></p>
        <h3 className="pt-2 font-display text-xl font-bold">แบบที่ 1: sorted array</h3>
        <p>เรียง array ตาม priority ให้ตัวที่ priority มากสุดอยู่ท้าย array เสมอ</p>
        <ul className="list-disc space-y-2 pl-6">
          <li><b>insert</b>: ถ้า array เต็มให้โยน <Code>PQFullException</Code> (ข้อจำกัดที่มาจากการเลือก array ตัว ADT ไม่ได้ห้ามไว้) ถ้าไม่ เริ่มที่ช่องท้ายสุดที่มีข้อมูล เลื่อน item ที่ priority มากกว่า newItem ไปทางขวาหนึ่งช่อง ทำจนเจอตัวที่ไม่มากกว่า แล้ววาง newItem ที่ช่องถัดจากนั้น</li>
          <li><b>removeMax</b> / <b>max</b>: ตัวสุดท้ายคือตัวที่ priority มากสุด removeMax คืน <Code>item[--nItems]</Code> ส่วน max คืน <Code>item[nItems-1]</Code> ถ้าว่างโยน <Code>PQEmptyException</Code></li>
          <li><b>constructor</b> <Code>PQ(int maxSize)</Code> สร้าง <Code>item = new PQItem[maxSize]</Code> และตั้ง <Code>nItems = 0</Code> ส่วน <Code>size()</Code> คืน <Code>nItems</Code> และ <Code>isEmpty()</Code> คืน <Code>nItems == 0</Code></li>
          <li><Code>PQFullException</Code> กับ <Code>PQEmptyException</Code> เป็นคลาสที่ <Code>extends RuntimeException</Code> ใช้แจ้งว่าใส่ตอนเต็มหรือเอาออกตอนว่าง</li>
        </ul>
        <p>ตรงนี้ priority <b>เลขมากสำคัญกว่า</b> ตัว priority สูงสุดจึงอยู่ท้าย array (ต่างจากรูปหน้า 31 ในหัวข้อ 1.6 ที่ใช้อันดับ 1 สำคัญสุด) สิ่งที่เหมือนกันคือ removeMax เอาตัวที่ priority สูงสุดออกก่อนเสมอ</p>
        <p>ตัวเล่นข้างล่างใช้โค้ด insert จากสไลด์หน้า 42 ตัวอย่างตัวเลขเป็นของเราเอง (สไลด์ไม่มีตัวเลข) และเทียบ priority ด้วยตัวเลขตรง ๆ แทน <Code>compareTo</Code></p>
        <Wide><SortedArrayPlayer id="p-sorted" /></Wide>
        <h3 className="pt-2 font-display text-xl font-bold">แบบที่ 2: heap</h3>
        <p>ใช้ array เป็น max-heap เลย มี <Code>parent</Code>, <Code>leftChild</Code>, <Code>rightChild</Code> เป็น private method (เรียกได้เฉพาะจาก method ในคลาสนี้เอง คนใช้ PQ ไม่ต้องรู้ว่าข้างในเป็น heap) ด้วยสูตรเดียวกับหัวข้อ 1.2 และมี <Code>maxHeapify</Code>, <Code>insert</Code>, <Code>removeMax</Code> ตรงกับที่เรียนในหัวข้อ 1.3 (insert เช็ค <Code>nItems == item.length</Code> แล้วโยน <Code>PQFullException</Code> ก่อนเหมือนแบบ sorted array) แค่เทียบ key ด้วย <Code>compareTo</Code> และใช้ <Code>nItems</Code> แทน <Code>n</Code> ส่วน <Code>max()</Code> คืน <Code>item[0]</Code></p>
      </Section>

      <Section k={9}>
        <div className="overflow-x-auto"><table className="w-full border-collapse text-base" lang="en">
          <thead><tr className="border-b-[1.5px] border-line text-left"><th className="py-2 pr-4">operation</th><th className="pr-4">sorted array</th><th>heap</th></tr></thead>
          <tbody className="[&_td]:border-b [&_td]:border-faint [&_td]:py-2 [&_td]:pr-4 [&_td:first-child]:font-mono">
            <tr><td>insert</td><td><M tex="O(n)" /> (กรณีแย่สุด)</td><td><M tex="O(\log n)" /></td></tr>
            <tr><td>removeMax</td><td><M tex="O(1)" /></td><td><M tex="O(\log n)" /></td></tr>
            <tr><td>max</td><td><M tex="O(1)" /></td><td><M tex="O(1)" /></td></tr>
            <tr><td>size, isEmpty</td><td><M tex="O(1)" /></td><td><M tex="O(1)" /></td></tr>
          </tbody>
        </table></div>
        <ul className="list-disc space-y-2 pl-6">
          <li><b>sorted array</b> ได้เปรียบตอน removeMax กับ max เพราะตัวมากสุดอยู่ท้าย array แต่ insert เสียเวลา <M tex="O(n)" /> ในกรณีที่ item ใหม่มี priority ต่ำสุด ต้องเลื่อนทุกตัว</li>
          <li><b>heap</b> insert กับ removeMax เป็น <M tex="O(\log n)" /> ในกรณีแย่สุด เพราะเป็นการดำเนินการของ heap โดยตรง</li>
        </ul>
        <CostCompare />
        <InlineCheck id="1-10-which" q="งานที่ใส่ item บ่อยมากและเอาออกบ่อยพอ ๆ กัน ควรใช้ PQ แบบไหน" options={[
          { text: "heap", ok: true, why: "ทั้ง insert และ removeMax เป็น O(log n) ส่วน sorted array ต้องจ่าย O(n) ตอน insert ในกรณีแย่สุด" },
          { text: "sorted array", ok: false, why: "removeMax เร็วจริง (O(1)) แต่ insert กรณีแย่สุดเป็น O(n) ถ้าใส่บ่อยจะคุ้มน้อยกว่า heap" },
        ]} />
      </Section>
    </>
  );
}
