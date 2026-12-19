import katex from "katex";

// สูตรเรนเดอร์ฝั่ง server ได้ HTML + MathML ไม่ต้องส่ง KaTeX ไปที่ browser
export function M({ tex, block }: { tex: string; block?: boolean }) {
  const html = katex.renderToString(tex, { displayMode: block, throwOnError: true, output: "htmlAndMathml" });
  return <span className={block ? "block overflow-x-auto py-2" : undefined} dangerouslySetInnerHTML={{ __html: html }} />;
}
