import { fromAdj, graphOf, type Graph } from "./graph";

// กราฟตัวอย่างจากสไลด์ Lec05 พร้อมตำแหน่ง vertex บนผืน 100 x 50 (วาดตามรูปในสไลด์)
export type Algo = "bfs" | "dfs" | "cc" | "topo" | "scc" | "prim" | "dijkstra" | "bf";
export interface GraphPreset {
  label: string;
  g: Graph;
  pos: Record<string, [number, number]>;
  order?: string[]; // ลำดับ vertex ใน main loop (หรือ source/root ตัวแรก)
  edges?: [string, string, number][]; // Bellman-Ford: ลำดับ edge ในทุกรอบ
  weighted: boolean;
  note?: string;
}

const pos = (o: Record<string, [number, number]>) => o;

const bfsG = fromAdj(["r", "s", "t", "w", "x", "v"], { r: [["v", 1], ["s", 1]], s: [["w", 1], ["r", 1]], t: [["w", 1], ["x", 1]], w: [["s", 1], ["t", 1], ["x", 1]], x: [["w", 1], ["t", 1]], v: [["r", 1]] }, false);
const bfsPos = pos({ r: [10, 8], s: [50, 8], t: [90, 8], v: [10, 42], w: [50, 42], x: [90, 42] });

const dfsG = fromAdj(["A", "B", "C", "D", "E", "F"], { A: [["B", 1]], B: [["C", 1], ["D", 1]], C: [["A", 1]], D: [["A", 1], ["C", 1]], E: [["B", 1]], F: [["E", 1], ["D", 1]] }, true);
const dfsPos = pos({ E: [10, 8], B: [50, 8], A: [90, 8], F: [10, 42], D: [50, 42], C: [90, 42] });

const ccG = graphOf(["1", "2", "3", "4", "5", "6"], [["1", "2", 1], ["1", "5", 1], ["2", "5", 1], ["3", "6", 1]], false);
const ccPos = pos({ 1: [12, 8], 2: [42, 8], 5: [42, 42], 4: [12, 42], 3: [78, 8], 6: [78, 42] });

const topoG = fromAdj(["C1", "C2", "C3", "C4", "C5"], { C1: [["C3", 1]], C2: [["C3", 1], ["C4", 1]], C3: [["C5", 1]], C4: [["C5", 1]], C5: [] }, true);
const topoPos = pos({ C1: [8, 8], C3: [50, 8], C5: [90, 25], C2: [8, 42], C4: [50, 42] });

const sccSmall = fromAdj(["1", "2", "3", "4", "5", "6"], { 1: [["2", 1]], 2: [["2", 1], ["4", 1], ["5", 1]], 3: [], 4: [["1", 1], ["5", 1]], 5: [["4", 1]], 6: [["3", 1]] }, true);
const sccSmallPos = pos({ 1: [12, 8], 2: [42, 8], 4: [12, 42], 5: [42, 42], 3: [78, 8], 6: [78, 42] });
// รายการเพื่อนบ้านของกราฟ a-h สไลด์ไม่ได้พิมพ์ ใช้ที่เรียงจากเวลา d/f ในหน้า 72 และ 74
const sccBig = fromAdj(["a", "b", "c", "d", "e", "f", "g", "h"], { a: [["b", 1]], b: [["c", 1], ["e", 1], ["f", 1]], c: [["g", 1], ["d", 1]], d: [["c", 1], ["h", 1]], e: [["a", 1], ["f", 1]], f: [["g", 1]], g: [["f", 1], ["h", 1]], h: [["h", 1]] }, true);
const sccBigPos = pos({ a: [8, 8], b: [34, 8], c: [60, 8], d: [86, 8], e: [8, 42], f: [34, 42], g: [60, 42], h: [86, 42] });

const primA = graphOf(["a", "b", "c", "d", "e", "f", "g", "h", "i"], [["a", "b", 4], ["a", "e", 8], ["b", "c", 8], ["b", "e", 11], ["c", "d", 7], ["c", "f", 4], ["c", "i", 2], ["d", "f", 14], ["d", "h", 9], ["e", "g", 1], ["e", "i", 7], ["f", "g", 2], ["f", "h", 10], ["g", "i", 6]], false);
const primAPos = pos({ a: [6, 26], b: [24, 8], c: [46, 8], d: [70, 8], h: [94, 26], i: [34, 28], e: [24, 44], g: [48, 44], f: [72, 44] });
const prim6 = graphOf(["1", "2", "3", "4", "5", "6"], [["1", "2", 5], ["1", "3", 21], ["1", "4", 20], ["2", "4", 18], ["2", "6", 21], ["3", "4", 15], ["3", "5", 3], ["4", "5", 17], ["4", "6", 9]], false);
const prim6Pos = pos({ 1: [40, 8], 2: [88, 8], 3: [10, 28], 4: [64, 28], 5: [40, 44], 6: [88, 44] });

const dijG = graphOf(["s", "t", "x", "y", "z"], [["s", "t", 10], ["s", "y", 5], ["t", "x", 1], ["t", "y", 2], ["x", "z", 4], ["y", "t", 3], ["y", "x", 9], ["y", "z", 2], ["z", "s", 7], ["z", "x", 6]], true);
const dijPos = pos({ s: [8, 26], t: [38, 8], x: [88, 8], y: [38, 44], z: [88, 44] });
// ลำดับ edge ที่ทำให้ d หลังแต่ละรอบตรงกับภาพหน้า 110-111 (สไลด์ไม่ได้บอกลำดับ edge)
const bfEdges: [string, string, number][] = [["t", "x", 5], ["t", "y", 8], ["t", "z", -4], ["x", "t", -2], ["y", "x", -3], ["y", "z", 9], ["z", "x", 7], ["z", "s", 2], ["s", "t", 6], ["s", "y", 7]];
const bfG = graphOf(["s", "t", "x", "y", "z"], bfEdges, true);

const U = (g: Graph) => g;
export const presets: Record<Algo, GraphPreset[]> = {
  bfs: [{ label: "สไลด์หน้า 19-32: source = s", g: U(bfsG), pos: bfsPos, order: ["s", "r", "t", "w", "x", "v"], weighted: false }],
  dfs: [
    { label: "สไลด์หน้า 39-54: เริ่มที่ A แล้วต่อที่ F", g: dfsG, pos: dfsPos, order: ["A", "F", "B", "C", "D", "E"], weighted: false },
    { label: "ของเรา: main loop เรียง A ถึง F (ได้ E ก่อน F)", g: dfsG, pos: dfsPos, order: ["A", "B", "C", "D", "E", "F"], weighted: false },
  ],
  cc: [{ label: "สไลด์หน้า 56: 3 components", g: ccG, pos: ccPos, weighted: false }],
  topo: [
    { label: "สไลด์หน้า 60-63: DFS เริ่มที่ C1", g: topoG, pos: topoPos, order: ["C1", "C2", "C3", "C4", "C5"], weighted: false },
    { label: "ของเรา: DFS เริ่มที่ C2 (ได้ลำดับอื่นที่ใช้ได้เหมือนกัน)", g: topoG, pos: topoPos, order: ["C2", "C1", "C3", "C4", "C5"], weighted: false },
  ],
  scc: [
    { label: "สไลด์หน้า 72-76: กราฟ a-h (รายการเพื่อนบ้านเรียงเองจากเวลา d/f)", g: sccBig, pos: sccBigPos, order: ["c", "b", "a", "d", "e", "f", "g", "h"], weighted: false, note: "สไลด์ไม่ได้พิมพ์รายการเพื่อนบ้านของกราฟนี้ เราเรียงให้ได้เวลา d/f ตรงกับหน้า 72" },
    { label: "สไลด์หน้า 66: 6 vertex", g: sccSmall, pos: sccSmallPos, weighted: false },
  ],
  prim: [
    { label: "สไลด์หน้า 83-90: root = a (MST น้ำหนัก 37)", g: primA, pos: primAPos, order: ["a"], weighted: true },
    { label: "สไลด์หน้า 93-96: root = 1 (MST น้ำหนัก 50)", g: prim6, pos: prim6Pos, order: ["1"], weighted: true },
  ],
  dijkstra: [{ label: "สไลด์หน้า 102-103: source = s", g: dijG, pos: dijPos, order: ["s"], weighted: true }],
  bf: [{ label: "สไลด์หน้า 110-111: source = s", g: bfG, pos: dijPos, order: ["s"], edges: bfEdges, weighted: true, note: "สไลด์ไม่ได้บอกลำดับ edge ในแต่ละรอบ เราเลือกลำดับที่ให้ผลแต่ละรอบตรงกับภาพ" }],
};
