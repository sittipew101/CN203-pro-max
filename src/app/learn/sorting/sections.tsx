import { M } from "@/components/Math";
import { InlineCheck } from "@/components/lesson/InlineCheck";
import { BoundTable, CompareCount, DecisionTreeDemo, SummaryTable } from "@/components/lesson/sorting/SortDemos";
import { Code, Prose, Wide } from "@/components/lesson/Prose";
import { SortPlayer } from "@/components/player/SortPlayer";

// เนื้อหาจาก CN203-Lec02A-Sorting2.pdf (59 หน้า), CN203-Lec02B-Sorting2.pdf (30 หน้า) และเฉลย Hw09
// Hw10 ไม่มีไฟล์เฉลย ตัวเลขที่อ้างจาก Hw10 มาจากการรันเอนจินของเราเอง
const SK = "sort-concepts";

const bodies: React.ReactNode[] = [
  // 2a.1.1 Mergesort
  <>
    <p>Mergesort ใช้แนว <b lang="en">divide-and-conquer</b> (สไลด์หน้า 3-4): แบ่ง array ครึ่งหนึ่ง เรียงแต่ละครึ่งด้วยตัวเอง (recursion) แล้วเอาสองครึ่งที่เรียงแล้วมา <b lang="en">merge</b> เป็นอันเดียว งานหนักอยู่ที่ขั้น merge ส่วนขั้นแบ่งแค่หาจุดกลาง</p>
    <p>ตาม pseudocode หน้า 7 เรียกด้วย <Code>mergeSort(A, 0, n-1)</Code> index เริ่มที่ 0 ตัวที่เหลือ 1 ตัวคือกรณีฐาน ส่วน <Code>merge(A, p, r, s)</Code> หน้า 11 รับสองช่วงที่ติดกัน คือ <i>p..r-1</i> กับ <i>r..s</i> แล้วทยอยหยิบตัวที่น้อยกว่าของสองช่วงใส่ <Code>temp</Code> พอช่วงใดช่วงหนึ่งหมดก็ copy ที่เหลือของอีกช่วงตามไป แล้ว copy <Code>temp</Code> กลับ A</p>
    <Wide><div className="col-wide"><SortPlayer id="p-sort-merge" algo="merge" defaultPreset={0} /></div></Wide>
    <p>ลองกดไปที่ merge ครั้งสุดท้าย ซ้าย 24 45 63 85 ขวา 17 31 50 54 เทียบกัน 6 ครั้ง ฝั่งขวาหมดก่อน ส่วน 63 85 ที่เหลือฝั่งซ้ายต่อท้ายได้เลยโดยไม่ต้องเทียบ</p>
    <p><b>วิเคราะห์ (หน้า 12-15):</b> แบ่งครึ่งไปเรื่อย ๆ ได้ต้นไม้ลึกประมาณ <M tex="\log_2 n" /> ชั้น ทุกชั้น merge รวมกันแตะ <i>n</i> ตัว จึงได้ <M tex="O(n \log n)" /> ทั้งกรณีดีสุดและแย่สุด แลกกับที่ต้องมี <Code>temp</Code> ขนาด <M tex="O(n)" /> เพิ่ม mergesort จึงไม่ใช่ in-place</p>
    <p><b>จำนวนครั้งที่เทียบ (Hw09):</b> merge สอง array ที่เรียงแล้วขนาด <i>k</i> เท่ากัน เทียบน้อยสุด <i>k</i> ครั้ง (ทุกตัวของ array หนึ่งน้อยกว่าอีก array ทั้งหมด จึงหมดไปก่อน) และมากสุด <i>2k − 1</i> ครั้ง (ตัวสลับกันไปมา) ใช้ผลนี้บวกทีละชั้น: n = 8 มี merge ขนาด 1+1 สี่ครั้ง, 2+2 สองครั้ง, 4+4 หนึ่งครั้ง น้อยสุด <M tex="4\cdot 1 + 2\cdot 2 + 1\cdot 4 = 12" /> มากสุด <M tex="4\cdot 1 + 2\cdot 3 + 1\cdot 7 = 17" /> เลือกตัวอย่าง Hw09 ในตัวเล่นข้างบนเพื่อดูทั้งสองกรณี</p>
    <InlineCheck id="2a-1-1-k" skill={SK} q="merge array ที่เรียงแล้วสองชุด ชุดละ 5 ตัว เทียบมากสุดกี่ครั้ง" options={[
      { text: "9 ครั้ง", ok: true, why: "2k − 1 = 2 × 5 − 1 = 9 เพราะตัวสุดท้ายที่เหลือตัวเดียวไม่ต้องเทียบ" },
      { text: "10 ครั้ง", ok: false, why: "ตัวสุดท้ายที่เหลือตัวเดียวถูกต่อท้ายได้เลยโดยไม่เทียบ จึงไม่ถึง 10" },
      { text: "5 ครั้ง", ok: false, why: "5 คือกรณีน้อยสุด (ชุดหนึ่งน้อยกว่าอีกชุดทั้งหมด) ไม่ใช่มากสุด" },
    ]} />
    <p><b>External sorting (หน้า 16-27):</b> Internal sort เรียงข้อมูลที่อยู่ในหน่วยความจำ ทุกวิธีก่อนหน้านี้เป็นแบบนี้ ส่วน external sort เรียงข้อมูลที่เก็บบนดิสก์และใหญ่เกินหน่วยความจำ mergesort เป็นวิธีที่เหมาะกับงานนี้ (ตาราง I/E ในหัวข้อ 2a.2) สไลด์ใช้ไฟล์ 16 record แบ่งเป็น 4 block ละ 4 record โดยในหน่วยความจำมีที่พอสำหรับ 3 block คือ <Code>arr1</Code>, <Code>arr2</Code> สำหรับอ่านเข้า กับ <Code>arr3</Code> สำหรับผล merge แต่ละ block ถูกเรียงในหน่วยความจำก่อน (เช่นด้วย quicksort) แล้วเขียนลงไฟล์ จากนั้นทำเหมือน mergesort แต่อ่านทีละ block เขียน <Code>arr3</Code> ลงไฟล์เมื่อได้ครบหนึ่ง block ไล่ merge จาก 4 ชุดเหลือ 2 ชุดและเหลือ 1 ชุด</p>
    <InlineCheck id="2a-1-1-stable" skill={SK} q="ใน merge หน้า 11 ถ้า A[p] เท่ากับ A[r] พอดี โค้ดหยิบตัวไหนก่อน" options={[
      { text: "A[r] (ตัวฝั่งขวา)", ok: true, why: "เงื่อนไขเป็น A[p] < A[r] แบบ strict ถ้าเท่ากันจะเข้า else แล้วหยิบ A[r] ถ้าอยากให้ stable ต้องใช้ ≤ สไลด์หน้า 58 บอกว่า mergesort stable ซึ่งจริงเมื่อ merge หยิบฝั่งซ้ายก่อนตอนเท่ากัน โค้ดหน้า 11 ตามที่พิมพ์จึงสลับ key เท่ากัน ลองเลือกตัวอย่าง key เท่ากันในตัวเล่น" },
      { text: "A[p] (ตัวฝั่งซ้าย)", ok: false, why: "เงื่อนไข A[p] < A[r] เป็นเท็จเมื่อเท่ากัน จึงไม่เข้าสาขาที่หยิบ A[p]" },
      { text: "ทั้งสองตัวพร้อมกัน", ok: false, why: "แต่ละรอบหยิบเข้า temp ทีละตัวเดียวเท่านั้น" },
    ]} />
  </>,
  // 2a.1.2 Quicksort
  <>
    <p><b lang="en">Quicksort</b> ก็เป็น divide-and-conquer แต่ย้ายงานหนักมาไว้ขั้นแบ่ง (หน้า 28, 30) ขั้น <b>divide</b> เลือก <b lang="en">pivot</b> <i>x</i> แล้ว partition ตัวที่เหลือเป็นสองฝั่ง ฝั่งซ้ายคือ ≤ x ฝั่งขวาคือ &gt; x จากนั้นเรียกตัวเองกับสองฝั่ง ขั้น conquer ไม่มีอะไรต้องทำ เพราะสองฝั่งเรียงอยู่ในตำแหน่งที่ถูกแล้ว (กรณีฐานคือฝั่งที่มี 0 หรือ 1 ตัว)</p>
    <p>ตัว partition ในสไลด์หน้า 32-37 เลือก pivot เป็นตัวท้าย <Code>x = A[r]</Code> แล้วไล่ <i>j</i> จาก <i>p</i> ถึง <i>r−1</i> เก็บสามช่วงไว้ตลอด: <i>p..i</i> คือ ≤ x, <i>i+1..j−1</i> คือ &gt; x, <i>j..r−1</i> ยังไม่ได้ดู ถ้า <Code>A[j] &lt;= x</Code> ก็เพิ่ม <i>i</i> แล้ว swap เข้าช่วงซ้าย จบแล้ว swap pivot เข้าตำแหน่ง <i>i+1</i> และคืน <i>i+1</i></p>
    <Wide><div className="col-wide"><SortPlayer id="p-sort-quick" algo="quick" defaultPreset={0} /></div></Wide>
    <p>ตัวอย่างแรกเป็น partition หน้า 36-37: <Code>2 8 7 1 3 5 6 4</Code> ได้ <Code>2 1 3 4 7 5 6 8</Code> pivot 4 ไปอยู่ index 3 พอดี</p>
    <p><b>วิเคราะห์ (หน้า 38-56):</b> partition ไล่ครบทุกตัว เทียบ pivot ตัวละครั้ง ช่วงยาว <i>k</i> ตัวเทียบ <i>k − 1</i> ครั้ง คือ <M tex="O(k)" /> เวลารวมจึงขึ้นกับว่าแบ่งสมดุลแค่ไหน</p>
    <ul className="list-disc space-y-1 pl-6">
      <li><b>Worst case:</b> pivot ทำให้ฝั่งหนึ่งว่างทุกรอบ ได้ <M tex="n + (n-1) + \dots + 1 \in O(n^2)" /> (หน้า 42-44) input ที่เรียงอยู่แล้วเป็นตัวอย่าง เพราะ pivot ตัวท้ายเป็นตัวมากสุดทุกรอบ (หน้า 40) เทียบ <M tex="n(n-1)/2" /> ครั้ง</li>
      <li><b>Best case:</b> pivot แบ่งครึ่งทุกรอบ ลึก <M tex="O(\log n)" /> ชั้น ชั้นละ <M tex="O(n)" /> ได้ <M tex="O(n \log n)" /> (หน้า 45-48)</li>
      <li><b>Average case:</b> สมมติ pivot ตกตำแหน่งไหนก็เท่า ๆ กัน แก้ recurrence ได้ <M tex="T(n)/(n+1)" /> เป็นผลรวมอนุกรมฮาร์โมนิก <M tex="H_{n+1} \in O(\log n)" /> จึงเป็น <M tex="O(n \log n)" /> (หน้า 49-55)</li>
    </ul>
    <Wide><div className="col-wide"><CompareCount /></div></Wide>
    <p>สไลด์หน้า 40 เตือนว่าในงานจริง input ที่เรียงอยู่แล้วเจอบ่อย การเลือกตัวท้ายเป็น pivot จึงมีปัญหา ทางแก้ที่สไลด์เสนอคือเลือกตัวกลางแล้ว swap กับตัวท้ายก่อน partition (หน้า 40) และหน้า 56 สรุปว่าถ้าสุ่ม pivot พอ เฉลี่ยจะเข้าใกล้ best case Quicksort เป็น <b lang="en">in-place</b> (ใช้ที่เพิ่ม <M tex="O(1)" /> ตามนิยามของสไลด์หน้า 57) แต่ไม่ stable (หน้า 58)</p>
    <InlineCheck id="2a-1-2-worst" skill={SK} q="quicksort แบบ pivot ตัวท้าย เรียง 6 ตัวที่เรียงจากน้อยไปมากอยู่แล้ว เทียบกี่ครั้ง" options={[
      { text: "15 ครั้ง", ok: true, why: "pivot เป็นตัวมากสุดทุกรอบ เทียบ 5 + 4 + 3 + 2 + 1 = 15 = n(n−1)/2" },
      { text: "ประมาณ 6 × log₂ 6 ≈ 16", ok: false, why: "นั่นคือกรณี best/average ที่แบ่งสมดุล input เรียงอยู่แล้วแบ่งไม่สมดุลเลย" },
      { text: "5 ครั้ง", ok: false, why: "5 คือการเทียบของ partition รอบแรกรอบเดียว ยังต้อง partition ช่วงที่เหลืออีก" },
    ]} />
  </>,
  // 2a.2 Summary
  <>
    <p>สไลด์หน้า 59 สรุปอัลกอริทึมเรียงที่เรียนมาทั้งหมดไว้ในตารางเดียว สามคอลัมน์ท้ายที่ควรจำคือ <b>stable</b>, <b>internal/external</b> และ <b>in-place</b></p>
    <Wide><div className="col-wide"><SummaryTable /></div></Wide>
    <ul className="list-disc space-y-1 pl-6">
      <li><b lang="en">Stable</b>: key เท่ากันยังอยู่ลำดับเดิมหลังเรียง (หน้า 58: mergesort stable ส่วน quicksort ไม่)</li>
      <li><b lang="en">In-place</b>: ใช้ที่เพิ่ม <M tex="O(1)" /> นอกจาก array เดิม (หน้า 57) mergesort ใช้ temp <M tex="O(n)" /> จึงไม่ใช่ ส่วน quicksort ใช่</li>
      <li>เลือกใช้ตัวไหน (ข้อสรุปของเราเอง ไม่ได้อยู่ในสไลด์): ต้องการ worst case แน่นอน <M tex="O(n \log n)" /> เลือก heapsort หรือ mergesort ถ้าต้อง stable และยอมใช้ที่เพิ่มเลือก mergesort ถ้าอยากเร็วในทางปฏิบัติและ in-place เลือก quicksort</li>
    </ul>
    <InlineCheck id="2a-2-pick" skill={SK} q="ต้องการเรียงที่ in-place และ worst case ต้องไม่เกิน O(n log n) ในตารางหน้า 59 มีตัวไหนตรงเงื่อนไข" options={[
      { text: "Heapsort", ok: true, why: "worst O(n log n) และ in-place (แลกกับที่ไม่ stable)" },
      { text: "Mergesort", ok: false, why: "worst O(n log n) จริง แต่ใช้ temp O(n) จึงไม่ in-place" },
      { text: "Quicksort", ok: false, why: "in-place แต่ worst case เป็น O(n²)" },
    ]} />
  </>,
  // 2b.1 Lower bounds
  <>
    <p>ทุกวิธีที่เรียนมาในบทก่อนหน้าเป็น <b lang="en">comparison sort</b> คือรู้ลำดับจากการเทียบ key ทีละคู่ (Lec02B หน้า 3) คำถามคือ comparison sort จะเร็วกว่า <M tex="n \log n" /> ได้ไหม คำตอบคือไม่ได้ ในกรณี worst case ต้องใช้ <M tex="\Omega(n \log n)" /> ครั้ง พิสูจน์ด้วย <b lang="en">decision tree</b></p>
    <p>Decision tree (หน้า 4-6) เป็น binary tree ที่แต่ละ internal node คือการเทียบ <M tex="a_i : a_j" /> แล้วแยกซ้ายถ้า ≤ แยกขวาถ้า &gt; ส่วน leaf คือลำดับที่เป็นไปได้ของ input รันอัลกอริทึมหนึ่งรอบคือเดินจาก root ลงไป leaf หนึ่งทาง ความยาวทางคือจำนวนครั้งที่เทียบ ลองใส่ตัวเลขสามตัวแล้วดูว่าเดินทางไหน (tree นี้คือของสไลด์หน้า 4)</p>
    <Wide><div className="col-wide"><DecisionTreeDemo /></div></Wide>
    <p><b>พิสูจน์ (หน้า 7-8):</b></p>
    <ol className="list-decimal space-y-1 pl-6">
      <li>input <i>n</i> ตัวเรียงได้ <M tex="n!" /> แบบ ทุกแบบต้องเป็น leaf อย่างน้อยหนึ่งใบ จึงมี <M tex="l \ge n!" /> leaf</li>
      <li>binary tree สูง <i>h</i> มี leaf ได้ไม่เกิน <M tex="2^h" /> จึงได้ <M tex="n! \le l \le 2^h" /> หรือ <M tex="h \ge \log_2 n!" /></li>
      <li>Stirling: <M tex="n! \approx \sqrt{2\pi n}\,(n/e)^n > (n/e)^n" /> จึง <M tex="h \ge n\log_2 (n/e) = n(\log_2 n - \log_2 e)" /> ซึ่งอยู่ใน <M tex="\Omega(n \log n)" /></li>
    </ol>
    <p>ความสูงของ tree คือจำนวนเทียบในกรณี worst case ดังนั้น comparison sort ใด ๆ ใช้ <M tex="\Omega(n \log n)" /> ครั้ง ตารางข้างล่างเทียบขอบล่างนี้กับ mergesort จริง</p>
    <Wide><div className="col-wide"><BoundTable /></div></Wide>
    <InlineCheck id="2b-1-leaf" skill={SK} q="comparison sort ของ input 4 ตัว decision tree ต้องมีอย่างน้อยกี่ leaf และเทียบอย่างน้อยกี่ครั้งใน worst case" options={[
      { text: "24 leaf และเทียบอย่างน้อย 5 ครั้ง", ok: true, why: "4! = 24 leaf ต้องสูงอย่างน้อย ⌈log₂ 24⌉ = ⌈4.58⌉ = 5" },
      { text: "16 leaf และเทียบอย่างน้อย 4 ครั้ง", ok: false, why: "16 = 2⁴ คือ leaf ที่ tree สูง 4 มีได้มากสุด แต่ต้องมีอย่างน้อย 4! = 24 leaf เพื่อแทนทุกลำดับ" },
      { text: "4 leaf และเทียบอย่างน้อย 2 ครั้ง", ok: false, why: "จำนวน leaf คือจำนวนลำดับที่เป็นไปได้ n! ไม่ใช่ n" },
    ]} />
  </>,
  // 2b.2.1 Counting sort
  <>
    <p>ขอบล่างข้างบนใช้กับ comparison sort เท่านั้น ถ้าไม่เทียบ key กันตรง ๆ ก็เลี่ยงได้ (หน้า 9) <b lang="en">Counting sort</b> ใช้ค่าของ key เป็น index ของ array ช่วยนับ โดยมีข้อสมมติ (หน้า 14) ว่า key เป็นจำนวนเต็มช่วง 0 ถึง <i>k</i></p>
    <p>แนวคิด (หน้า 10-13): ถ้ารู้ว่ามี 4 ตัวที่ ≤ 2 ก็วางตัวที่เป็น 2 ไว้ตำแหน่งที่ 4 ของ B ได้เลย จึงสร้าง <Code>C</Code> ให้ <Code>C[i]</Code> เก็บจำนวนตัวที่ ≤ i ใน 2 ขั้น: นับตัวที่เท่ากับ i แล้วบวกสะสม จากนั้นวางจากท้าย A มาหน้าสุด ทุกครั้งที่วางลด <Code>C[A[j]]</Code> ลง 1 สไลด์ชี้ว่าที่วนจากท้ายก็เพื่อให้ <b>stable</b> (หน้า 15) ในหน้านี้ A และ B เริ่ม index ที่ 1 ตามสไลด์</p>
    <Wide><div className="col-wide"><SortPlayer id="p-sort-count" algo="counting" defaultPreset={0} /></div></Wide>
    <p><b>วิเคราะห์ (หน้า 16-17):</b> ลูปสี่ลูปใช้ <M tex="O(k)" />, <M tex="O(n)" />, <M tex="O(k)" />, <M tex="O(n)" /> รวม <M tex="O(n+k)" /> ถ้า <M tex="k \in O(n)" /> ก็เป็น <M tex="O(n)" /> ไม่ขัดกับขอบล่างเพราะไม่ใช่ comparison sort แต่ต้องใช้ array เพิ่มสองชุด <i>B</i> ขนาด <i>n</i> กับ <i>C</i> ขนาด <i>k</i> จึงไม่ in-place</p>
    <InlineCheck id="2b-2-1-c" skill={SK} q="หลังลูปบวกสะสม C = [2, 2, 4, 7, 7, 8] (key ช่วง 0-5) ตัวที่ key = 3 ในข้อมูล ตัวสุดท้ายใน A ที่เป็น 3 จะถูกวางที่ B ช่องไหน" options={[
      { text: "ช่อง 7", ok: true, why: "C[3] = 7 หมายถึงมี 7 ตัวที่ ≤ 3 ตัวท้ายสุดของ key 3 จึงอยู่ช่องที่ 7 (นับจาก 1) แล้วลด C[3] เป็น 6" },
      { text: "ช่อง 4", ok: false, why: "4 คือ C[2] ของ key 2 ไม่ใช่ key 3" },
      { text: "ช่อง 3", ok: false, why: "3 คือค่า key ไม่ใช่ตำแหน่ง ตำแหน่งดูจาก C[key]" },
    ]} />
  </>,
  // 2b.2.2 Radix sort
  <>
    <p>ถ้า key มี <i>d</i> หลักในฐาน <i>r</i> (หน้า 18-19) เช่น 329 เป็น 3 หลักฐาน 10 การแยกกองตามหลักมากสุดก่อนแล้วเรียงต่อทีละกองจะได้กองย่อยเต็มไปหมด <b lang="en">Radix sort</b> ทำกลับกัน: ใช้ stable sort เรียงตาม<b>หลักน้อยสุดก่อน</b> แล้วไล่ไปหลักมากสุดทีละรอบ</p>
    <p>ทำไมถึงได้ผล เพราะ stable: รอบหลังเรียงตามหลักที่สำคัญกว่า ส่วน key ที่หลักนี้เท่ากันก็ยังอยู่ตามผลของรอบก่อนหน้าซึ่งเรียงตามหลักที่น้อยกว่าไว้แล้ว Algorithm (หน้า 20): <Code>for i = 0 to d−1: ใช้ stable sort เรียง A ตามหลัก i</Code> โดยหลัก 0 คือหลักน้อยสุด ในตัวเล่นเรียงตามหลักด้วย stable sort (ผลเท่ากับใช้ counting sort ต่อหลัก) และแสดงแถวหลักที่กำลังดูให้</p>
    <Wide><div className="col-wide"><SortPlayer id="p-sort-radix" algo="radix" defaultPreset={0} /></div></Wide>
    <p><b>วิเคราะห์ (หน้า 20):</b> หลักอยู่ในช่วง 0 ถึง <i>r−1</i> counting sort ต่อรอบจึงใช้ <M tex="O(n+r)" /> มี <i>d</i> รอบ รวม <M tex="O(d(n+r))" /> ปกติ <i>d</i> กับ <i>r</i> เป็นค่าคงที่ จึงเป็นเวลาเชิงเส้น</p>
    <InlineCheck id="2b-2-2-order" skill={SK} q="radix sort ต้องเรียงหลักไหนก่อน" options={[
      { text: "หลักน้อยสุดก่อน แล้วไล่ไปหลักมากสุด", ok: true, why: "รอบหลังที่สำคัญกว่าจะ override ผลรอบก่อน ส่วนที่เท่ากันยังคงลำดับจากรอบก่อนเพราะ stable" },
      { text: "หลักมากสุดก่อน", ok: false, why: "ถ้าเรียงหลักมากสุดก่อนแล้วเรียงหลักน้อยทีหลัง หลักน้อยจะทำลายลำดับของหลักมาก" },
      { text: "หลักไหนก่อนก็ได้", ok: false, why: "ลำดับสำคัญ ข้อกำหนดคือเรียงหลักน้อยไปมากด้วย stable sort" },
    ]} />
  </>,
  // 2b.2.3 Bucket sort
  <>
    <p><b lang="en">Bucket sort</b> (หน้า 21) สมมติว่า key เป็นจำนวนเต็มช่วง 0 ถึง <i>k−1</i> ใช้ key เป็น index แจก item ลง <i>k</i> bucket ที่แต่ละอันเป็น linked list จากนั้นเดินไล่ bucket จาก 0 ไปสุด ดึง item จากหัวรายการใส่คืน A ทีละตัวจนรายการว่าง</p>
    <p>ตัวอย่างในสไลด์หน้า 22-29 ใช้คู่ key,ข้อมูล เช่น 7,d: ใส่ 7,d 1,c 3,a 7,g 3,b 7,e เห็นว่า 7 ได้ลำดับ d g e และ 3 ได้ a b เหมือนลำดับที่เข้ามา เพราะต่อท้ายรายการเสมอ จึง stable (ข้อสรุปนี้เป็นของเราเอง สไลด์ไม่ได้พูดถึง stability ของ bucket sort)</p>
    <Wide><div className="col-wide"><SortPlayer id="p-sort-bucket" algo="bucket" defaultPreset={0} /></div></Wide>
    <p><b>วิเคราะห์ (หน้า 30):</b> สร้าง bucket <M tex="O(k)" /> ต่อ item ลง bucket <M tex="O(n)" /> ดึงคืน <M tex="O(n+k)" /> รวม <M tex="O(n+k)" /> และถ้า <M tex="k \in O(n)" /> ก็เป็น <M tex="O(n)" /> เหมือน counting sort ต่างที่ bucket sort เก็บตัว item เองต่อกัน ส่วน counting sort เก็บแค่จำนวน</p>
    <InlineCheck id="2b-2-3-time" skill={SK} q="bucket sort เรียง n ตัวที่ key อยู่ช่วง 0 ถึง k−1 ใช้เวลาเท่าไร" options={[
      { text: "O(n + k)", ok: true, why: "สร้าง bucket k ตัว ใส่ n ตัว และไล่ดึงทั้ง k bucket รวม n ตัว" },
      { text: "O(n log n)", ok: false, why: "bucket sort ไม่เทียบ key กัน จึงไม่ติดขอบล่าง n log n" },
      { text: "O(n²)", ok: false, why: "ไม่มีลูปซ้อนกันที่ทำงานเต็ม n × n ใน algorithm หน้า 30" },
    ]} />
  </>,
];

/** เนื้อหาหัวข้อที่ k (0 = 2a.1.1) */
export function SectionBody({ k }: { k: number }) {
  return <Prose>{bodies[k]}</Prose>;
}
export { Code };
