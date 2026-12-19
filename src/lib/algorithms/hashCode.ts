// listing ของ hash table
// hashInsert, hashSearch: คัดจาก CN203-Lec04-HashTables หน้า 19-20 (สไลด์ไม่มีเลขบรรทัด เลขในที่นี้เป็นของเรา index 0 = หัวฟังก์ชัน
// บรรทัดคอมเมนต์ล้วนในสไลด์ ยุบรวมไว้ท้ายบรรทัดที่เกี่ยวข้อง)
// chainInsert, chainSearch: สไลด์หน้า 16 มีแค่ภาพและคำอธิบาย ไม่มี pseudocode ตัวนี้เป็นของเราเรียบเรียงจากคำอธิบายนั้น
export const hashCode = {
  hashInsert: [
    "Algorithm hashInsert(T, k)   // insert the new key k into a hash table T",
    "i ← 0",
    "do",
    "    j ← h'(k, i)   // hash the key k and a value i to an array index j",
    "    if (T[j] == null)",
    "        T[j] ← k   // find an available cell, insert key k",
    "        return j   // return the index at which the key k is inserted",
    "    else",
    "        i ← i + 1   // try to rehash with the next value of i",
    "while (i != N)",
    "error(\"hash table overflow\")",
  ],
  hashSearch: [
    "Algorithm hashSearch(T, k)   // search the key k in a hash table T",
    "i ← 0",
    "do",
    "    j ← h'(k, i)   // hash the key k and a value i to an array index j",
    "    if (T[j] == k)",
    "        return j   // search is successful, return the index j",
    "    else",
    "        i ← i + 1   // find the next cell that may contain k",
    "while (T[j] != null) && (i != N)",
    "return null   // search is unsuccessful",
  ],
  chainInsert: [
    "Algorithm chainInsert(T, k)   // separate chaining (listing ของเรา)",
    "j ← h(k)",
    "insert k at the head of the linked list T[j]",
    "return j",
  ],
  chainSearch: [
    "Algorithm chainSearch(T, k)   // separate chaining (listing ของเรา)",
    "j ← h(k)",
    "for each item x in the linked list T[j], from the head",
    "    if (x == k) return j   // search is successful",
    "return null   // search is unsuccessful",
  ],
} as const;
export type HCode = keyof typeof hashCode;
