# Heap Algorithms (step engine) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** `src/lib/algorithms/heap.ts` returns slide-exact steps for maxHeapify, buildMaxHeap, insert, removeMax and heapSort. Tests check those steps against the slides, Hw01, Hw02 and the midterms.

**Architecture:** Pure functions with no React. Each one takes an input array and returns `Step<HeapState>[]` (see `docs/ARCHITECTURE.md`). The player, the quizzes and the tests all read these same steps. Each step names the pseudocode listing it belongs to and the line on that listing. Nested calls (heapSort → buildMaxHeap → maxHeapify) emit the callee's steps inline, so the player can switch listings.

**Tech Stack:** TypeScript, Vitest (`tests/**/*.test.ts`, alias `@` → `src`).

**Spec:** `docs/TASKS.md` phase 1 items 2–3, `docs/ARCHITECTURE.md` ("หัวใจ: อัลกอริทึมคืนค่าเป็น step"), slides `docs/source/CN203-Lec01-Heaps-PriorityQueues.pdf` p.7, 12, 16, 17, 22–26.

This plan covers only the algorithm core. The player, the `/learn/heap` lessons, the quizzes and progress tracking get their own plans after brainstorming.

## Global Constraints

- Names, indexing and line text follow the slides exactly. 0-indexed. `parent(i) = (i-1)/2` (integer division), `leftChild(i) = 2i+1`, `rightChild(i) = 2i+2`.
- `insert` follows slide 12: it **shifts parents down** (`A[p] = A[parent(p)]`) and writes the new item once at the end. It does not swap.
- Comparisons are strict `>` / `<` as on the slides, so equal keys do not move.
- `explain` is Thai in the voice CLAUDE.md sets ("เพื่อนมานั่งอธิบาย"). Technical terms stay in English. Avoid "ทำการ".
- `state` is a fresh copy at every step. Never mutate the caller's array.
- Do not commit. The project owner commits (CLAUDE.md).

## Decisions fixed by this plan

```ts
// src/lib/algorithms/step.ts
export interface Step<S> {
  code: string;      // which pseudocode listing is active, e.g. "maxHeapify"
  line: number;      // 0-based index into that listing; 0 = the "Algorithm ..." header line
  state: S;
  vars: Record<string, string | number>;
  focus: (string | number)[];
  explain: string;
}
export type Algorithm<I, S> = (input: I) => Step<S>[];
```
`code` is new compared with ARCHITECTURE.md. Task 1 updates the doc.

```ts
// src/lib/algorithms/heap.ts
export interface HeapState { a: number[]; n: number }   // n = heap size; a[n..] is the sorted tail in heapSort
export type HeapFn = "maxHeapify" | "buildMaxHeap" | "insert" | "removeMax" | "heapSort";
export const heapCode: Record<HeapFn, string[]>;        // slide text line by line, header at [0]
```

`vars` always carries the cumulative counters `comparisons` (key comparisons actually evaluated, with `&&` short-circuiting) and `calls` (maxHeapify calls, recursive ones included). It also carries every pseudocode variable that is in scope at that point (`i`, `l`, `r`, `largest`, `p`, `max`, `n`).

`heapCode.maxHeapify` (slide 16; the comment lines stay as their own lines):
```
Algorithm maxHeapify(A, i)
l = leftChild(i);
r = rightChild(i);
// find the item that has the greater
// key value among nodes at index i, r and l
if ( (l < n) && (key(A[l]) > key(A[i])) )
    largest = l;
else
    largest = i;
if ( (r < n) && (key(A[r]) > key(A[largest])) )
    largest = r;
if (largest != i)
{
    swap(A[i], A[largest]);
    maxHeapify(A, largest);
}
```
Copy the other four listings from the slides the same way: insert from p.12, removeMax from p.17, buildMaxHeap from p.22 and heapSort from p.26.

## Review Focus

1. Empty input or n = 1 should give a valid result with no crash: buildMaxHeap/heapSort of `[]` and `[x]`, and removeMax on an empty heap. The last one ends on the `error("heap is empty")` line and does not throw.
2. Duplicate keys should never move because of `>` (strict), and heapSort must still come out sorted.
3. The caller's array must stay unchanged, and no two steps may share a `state.a` object.
4. When maxHeapify runs inside heapSort with n < a.length, the sorted tail `a[n..]` must not be touched.
5. Random arrays: heapSort's final state must equal `[...a].sort((x,y)=>x-y)`, and buildMaxHeap's final state must pass `isMaxHeap`.

---

### Task 1: Step type, listings, maxHeapify, isMaxHeap

**Files:**
- Create: `src/lib/algorithms/step.ts`, `src/lib/algorithms/heap.ts`
- Test: `tests/heap.test.ts`
- Modify: `docs/ARCHITECTURE.md` (add `code` to the Step interface; mark `src/lib/algorithms/` "มีบท Heap แล้ว")

**Interfaces:**
- Produces: `Step`, `HeapState`, `heapCode`, `maxHeapify(a: number[], i: number, n?: number): Step<HeapState>[]` (n defaults to a.length), `isMaxHeap(a: number[], n?: number): boolean`, `finalState(steps): HeapState` (returns the last step's state).

- [ ] **Step 1: Failing tests**
  - `maxHeapify([1,7,6,2,5], 0)` (slide 15–16): final `a` = `[7,5,6,2,1]`; `vars.calls` at the end = 3; `vars.comparisons` = 4.
  - The steps' `line` values inside the first call include the swap line (index 13) and the recursive-call line (index 14).
  - Review Focus 3: the input stays `[1,7,6,2,5]`, and every `state.a` is a different object.
  - Review Focus 4: `maxHeapify([1,9,8,100], 0, 3)` leaves `a[3] === 100`.
  - `isMaxHeap([16,14,10,8,7,9,3,2,4,1])` is true; `isMaxHeap([1,4,3])` is false; `isMaxHeap([])` is true.
- [ ] **Step 2:** `npx vitest run tests/heap.test.ts` → FAIL (module not found)
- [ ] **Step 3:** Implement. Every evaluated line of the listing gets one step. The `if` lines with a short-circuited `l < n` still get a step, but they do not add to `comparisons`.
- [ ] **Step 4:** `npx vitest run tests/heap.test.ts` → PASS

### Task 2: buildMaxHeap

**Interfaces:**
- Consumes: maxHeapify's step emitter (call it internally so the counters carry across calls)
- Produces: `buildMaxHeap(a: number[]): Step<HeapState>[]`

- [ ] **Step 1: Failing tests**
  - Hw02 Q1 / Midterm 2/2560 Q1 (1ก), `[4,1,3,2,16,9,10,14,8,7]`: take the state at each step where `code === "buildMaxHeap"` that comes right after the maxHeapify call for i returns. The states for i = 4,3,2,1,0 must be:
    `[4,1,3,2,16,9,10,14,8,7]`, `[4,1,3,14,16,9,10,2,8,7]`, `[4,1,10,14,16,9,3,2,8,7]`, `[4,16,10,14,7,9,3,2,8,1]`, `[16,14,10,8,7,9,3,2,4,1]`.
  - Slide 23, `[1,2,7,14,8,16]` → after i=2 `[1,2,16,14,8,7]`, i=1 `[1,14,16,2,8,7]`, i=0 `[16,14,7,2,8,1]`.
  - Midterm 2/2565 Q2, `[6,3,5,4,18,11,12,16,10,9]` → final `[18,16,12,10,9,11,5,4,6,3]`, `comparisons` 14, `calls` 12 (worked out by hand from the slide pseudocode).
  - Review Focus 1: `buildMaxHeap([])` and `buildMaxHeap([5])` give final states `[]` and `[5]` with `calls` 0.
  - Review Focus 5: 200 random arrays (length 0–20, values 0–9) all end in a state that passes `isMaxHeap`.
- [ ] **Step 2:** run → FAIL
- [ ] **Step 3:** Implement following slide 22: `for (i=(n/2)-1; i>=0; i--)`.
- [ ] **Step 4:** run → PASS

### Task 3: insert and removeMax

**Interfaces:**
- Produces: `insert(a: number[], key: number): Step<HeapState>[]` (`a` is a valid heap; the state grows by one) and `removeMax(a: number[]): Step<HeapState>[]` (`vars.max` holds the removed key on the last step).

- [ ] **Step 1: Failing tests**
  - Slides 9–12: `insert([9,7,6,2,5], 10)` → `[10,7,9,2,5,6]`.
  - Slides 13 and 17: `removeMax([9,7,6,2,5,1])` → `[7,5,6,2,1]`, `max` 9.
  - Hw02 sol Q1 (1ข): `removeMax([16,14,10,8,7,9,3,2,4,1])` → `[14,8,10,4,7,9,3,2,1]`.
  - Hw02 Q2: inserting 1, 2, 3 one at a time into an empty heap gives `[3,1,2]`, while `buildMaxHeap([1,2,3])` gives `[3,2,1]`.
  - Hw01 Q7 (sol: x ∈ {8..14}): with `H = [26,25,18,12,21,14,11,1,2,8,7,x]`, `removeMax(H)` gives `[25,21,18,12,x,14,11,1,2,8,7]` for every x from 8 to 14, and does not for x = 7.
  - Hw01 Q6 (sol: x ∈ {11,13,18}): with `H = [20,18,19,10,13,15,1,5,9,8,11]`, the x values on the path from the last node to the root are 11, 13, 18 and 20. For each one, undo the insert to get the earlier heap. Check that `insert(prev, x)` gives back H, and that `isMaxHeap(prev)` holds exactly when x ∈ {11,13,18}.
  - Review Focus 1: `removeMax([])` ends on the `error("heap is empty")` line and does not throw. `removeMax([5])` → `[]`, max 5.
- [ ] **Step 2:** run → FAIL
- [ ] **Step 3:** Implement following slides 12 and 17.
- [ ] **Step 4:** run → PASS

### Task 4: heapSort, then mark the work done

**Interfaces:**
- Produces: `heapSort(a: number[]): Step<HeapState>[]`. `state.n` shrinks from step to step; `a[n..]` is the sorted tail.

- [ ] **Step 1: Failing tests**
  - Slides 24–25, `[1,2,7,14,8,16]`: take the states right after each `maxHeapify(A, 0)` returns. They must be `[14,8,7,2,1,16]`, `[8,2,7,1,14,16]`, `[7,2,1,8,14,16]`, `[2,1,7,8,14,16]`, `[1,2,7,8,14,16]`, ending at `n` 1.
  - Review Focus 2 and 5: 200 random arrays with duplicates must end equal to `[...a].sort((x,y)=>x-y)`.
  - Review Focus 1: `heapSort([])` and `heapSort([3])` do not crash.
- [ ] **Step 2:** run → FAIL
- [ ] **Step 3:** Implement following slide 26.
- [ ] **Step 4:** `npm run check` → lint, typecheck, test and build all pass
- [ ] **Step 5:** Tick phase 1 items 2 and 3 in `docs/TASKS.md`. Do not commit; the project owner commits.

## Not covered here (noted for later plans)
- Hw02 Q4 (heapsort is not stable, with `[3,4,2A,2B]`) needs items with labels. Add that when the quiz needs it, by widening items to `{key,label}`.
- The min-heap homework questions (Hw01 Q1ข, Q2, Q3, Q5) are not in the slides' pseudocode. They are lesson and quiz content, not part of this engine.
- Midterm 2/2565 Q1 (where the smallest key sits: indices n/2 … n-1, and finding it takes n − n/2 − 1 comparisons) is lesson content and needs no code.
