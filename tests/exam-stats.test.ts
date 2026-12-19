import { describe, expect, it } from "vitest";
import analysis from "@/content/examAnalysis.json";
import { exams } from "@/lib/exams";
import {
  completeYears, downloads, homeworkOrigin, parseExamQuery, patternItems, patternRows, practiceStat, styleShares, timePlan, topicShares, type Kind,
} from "@/lib/examStats";

const kinds: Kind[] = ["midterm", "final"];
const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
const share = (kind: Kind, year: number, topic: string) => topicShares(kind, year).find((s) => s.topic === topic)?.pct ?? 0;

describe("ข้อมูลวิเคราะห์ตรงกับ exams.json", () => {
  it("คะแนนรวมแต่ละชุดตรงกับ exams.json", () => {
    for (const k of kinds)
      for (const e of analysis[k].exams) {
        const ex = exams.find((x) => x.kind === k && x.academicYear === e.year)!;
        const items = analysis[k].items.filter((i) => i.year === e.year);
        expect(sum(items.map((i) => i.points)), `${k} ${e.year}`).toBe(sum(ex.items.map((i) => i.points)));
        expect(e.totalPoints, `${k} ${e.year}`).toBe(ex.totalPoints);
        expect(e.complete, `${k} ${e.year}`).toBe(ex.status === "complete");
      }
  });
  it("ทุกข้อในข้อมูลวิเคราะห์มีใน exams.json ด้วยเลขข้อและคะแนนเดียวกัน", () => {
    for (const k of kinds)
      for (const i of analysis[k].items) {
        const ex = exams.find((x) => x.kind === k && x.academicYear === i.year)!;
        expect(ex.items.find((x) => x.no === i.no)?.points, `${k} ${i.year} ข้อ ${i.no}`).toBe(i.points);
      }
  });
});

describe("สถิติ", () => {
  it("สัดส่วนแต่ละปีรวมได้ 100", () => {
    for (const k of kinds) for (const y of completeYears(k)) {
      expect(sum(topicShares(k, y).map((s) => s.pct))).toBeCloseTo(100);
      expect(sum(styleShares(k, y).map((s) => s.pct))).toBeCloseTo(100);
    }
  });
  it("ชุดที่ไม่ครบไม่นับในจำนวนและค่าเฉลี่ย", () => {
    const a2 = patternRows("midterm").find((r) => r.id === "A2")!;
    expect(a2).toMatchObject({ appear: 6, of: 6 });
    expect(a2.avg).toBeCloseTo(12.86, 1);
    expect(a2.cells.find((c) => c.year === 2558)).toMatchObject({ partial: true, points: null });
    const s3 = patternRows("midterm").find((r) => r.id === "S3")!;
    expect(s3.cells.find((c) => c.year === 2558)).toMatchObject({ partial: true, points: 50 });
    expect(s3.appear).toBe(4);
    expect(patternRows("midterm")[0].id).toBe("A2");
  });
  it("รายข้อของแนวเรียงปีใหม่ก่อน และมีชื่อโจทย์", () => {
    const items = patternItems("midterm", ["A2"]);
    expect(items[0]).toMatchObject({ year: 2565, points: 30 });
    expect(items.every((i) => i.title.length > 0)).toBe(true);
  });
  it("บรรทัดสถิติของแนวที่ควรฝึก", () => {
    expect(practiceStat("midterm", ["A2"])).toBe("ออก 6/6 ชุด เฉลี่ย 12.9%");
    expect(practiceStat("midterm", ["H2"])).toBe("ออก 4/6 ชุด เฉลี่ย 9.5%");
    expect(practiceStat("final", ["G5", "G6"])).toBe("ออก 7/7 ชุด เฉลี่ย 23%");
    // ข้อความเดิมจาก exam-analysis.json ของ mockup ทุกการ์ดที่คำนวณได้ต้องออกมาตรงกัน
    const original: Record<Kind, Record<number, string>> = {
      midterm: { 1: "ออก 6/6 ชุด เฉลี่ย 12.9%", 2: "ออก 4/6 ชุด เฉลี่ย 9.5%", 4: "ออก 2/6 ชุด เฉลี่ย 5.2%" },
      final: { 1: "ออก 7/7 ชุด เฉลี่ย 23%", 2: "ออก 7/7 ชุด เฉลี่ย 10%", 3: "ออก 7/7 ชุด เฉลี่ย 7.5%", 5: "ออก 6/7 ชุด เฉลี่ย 8.6%", 6: "ออก 6/7 ชุด เฉลี่ย 7.9%" },
    };
    for (const k of kinds) for (const p of analysis[k].practice) if (!("stat" in p)) expect(practiceStat(k, p.patterns), `${k} ${p.rank}`).toBe(original[k][p.rank]);
  });
  it("แบ่งเวลาตามคะแนนของชุดล่าสุด", () => {
    expect(timePlan("midterm").rows).toEqual([{ label: "Heap", minutes: 45 }, { label: "AVL", minutes: 34 }, { label: "B-Tree", minutes: 34 }, { label: "2-3-4", minutes: 7 }]);
    expect(timePlan("final").rows).toEqual([{ label: "Graph", minutes: 90 }, { label: "B-Tree", minutes: 50 }, { label: "Hash", minutes: 40 }]);
  });
  it("การบ้านมาจากข้อสอบเก่า", () => {
    const h = homeworkOrigin();
    expect(h).toMatchObject({ sourced: 40, total: 41, from: 2546, to: 2557 });
    const by = Object.fromEntries(h.byTopic.map((t) => [t.label, t.count]));
    expect(by).toMatchObject({ Heap: 11, Sorting: 10, "2-3-4": 6, "B-Tree": 6, AVL: 4, Hash: 4, Graph: 0 });
  });
});

describe("ตัวเลขในข้อความตรงกับที่คำนวณ", () => {
  const total = (k: Kind) => sum(completeYears(k).map((y) => exams.find((e) => e.kind === k && e.academicYear === y)!.totalPoints!));
  const partial = (k: Kind) => analysis[k].exams.filter((e) => !e.complete).length;
  it("มิดเทอม", () => {
    const m = analysis.midterm;
    expect(m.lead).toContain(`ครบ ${completeYears("midterm").length} ชุด`);
    expect(m.lead).toContain(total("midterm").toLocaleString("en-US"));
    expect(m.lead).toContain(`อีก ${partial("midterm")} ชุด`);
    expect(patternRows("midterm").find((r) => r.id === "A2")!.appear).toBe(6);
    expect(m.figures[0].value).toBe("6 จาก 6");
    expect(m.figures[1].value).toBe(`${Math.round(share("midterm", 2548, "heap"))}% → ${Math.round(share("midterm", 2565, "heap"))}%`);
    const h3 = patternRows("midterm").find((r) => r.id === "H3")!.cells.find((c) => c.year === 2565)!.points;
    expect(m.figures[2].value).toBe(`${h3} คะแนน`);
    const p3 = sum(["H3", "B4"].map((id) => patternRows("midterm").find((r) => r.id === id)!.cells.find((c) => c.year === 2565)!.points ?? 0));
    expect(m.practice[2].stat).toBe(`มาแรงในปี 2565: ${p3} คะแนน`);
  });
  it("ไฟนอล", () => {
    const f = analysis.final;
    expect(f.lead).toContain(`ครบ ${completeYears("final").length} ชุด`);
    expect(f.lead).toContain(total("final").toLocaleString("en-US"));
    const ys = completeYears("final");
    const graph = sum(ys.map((y) => share("final", y, "graph"))) / ys.length;
    expect(f.figures[0].value).toBe(`≈ ${Math.round(graph)}%`);
    const x1 = patternRows("final").find((r) => r.id === "X1")!;
    expect(f.figures[1].value).toBe(`${x1.appear} จาก ${x1.of}`);
    const g7 = patternRows("final").find((r) => r.id === "G7")!.cells.filter((c) => (c.points ?? 0) > 0).map((c) => c.year);
    expect(g7).toEqual([2557, 2558, 2559, 2560, 2561]);
    expect(f.figures[2].value).toBe(`${g7.length} ปีติด`);
    const dp = practiceStat("final", ["G5", "G6"]).match(/เฉลี่ย ([\d.]+)%/)![1];
    expect(f.headline).toContain(`เฉลี่ย ${dp}%`);
  });
});

describe("ดาวน์โหลดและ URL", () => {
  it("ไม่มีกระดาษคำตอบในรายการ", () => {
    for (const k of kinds) for (const d of downloads(k)) expect(d.file).not.toContain("กระดาษคำตอบ");
  });
  it("รายละเอียดแต่ละชุด", () => {
    const mid = downloads("midterm");
    expect(mid[0]).toMatchObject({ label: "มิดเทอม 2/2565", desc: "ครบ 6 ข้อ", pages: 3, handwriting: false });
    expect(mid.find((d) => d.id === "mid-2558-2")).toMatchObject({ desc: "มีเฉพาะข้อ Sorting", pages: 1, handwriting: true });
    expect(mid.find((d) => d.id === "mid-2550")).toMatchObject({ label: "มิดเทอม 2550", desc: "มีแค่ข้อ 6" });
    expect(downloads("final").find((d) => d.id === "fin-2558-2")).toMatchObject({ pages: 7 });
  });
  it("ค่าใน URL ที่ไม่รู้จักกลับไปค่าเริ่มต้น", () => {
    expect(parseExamQuery(new URLSearchParams("tab=bogus&kind=x"))).toEqual({ kind: "midterm", tab: "overview" });
    expect(parseExamQuery(new URLSearchParams("tab=download&kind=final"))).toEqual({ kind: "final", tab: "download" });
  });
});
