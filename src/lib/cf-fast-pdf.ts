// Isolated Cloudflare-only experiment. The full renderer remains the fallback.
import data from "./cf-fast-pdf-font.generated";

const staticFont = data.objects.map(s => Buffer.from(s, "base64"));
const glyphs = data.glyphs as Record<string, [string, number]>;
const ascii = (s: string) => Buffer.from(s, "ascii");
const pack = (s: string) => "FEFF" + s.split("").map(c => c.charCodeAt(0).toString(16).padStart(4, "0")).join("");
const glyphText = (s: string) => Array.from(s, c => glyphs[c][0]).join("");

/** Small Latin-script-only PDFs use precompiled TrueType objects; never silently replace glyphs. */
export function fastTextPDF(title: string, lines: string[]): Buffer | undefined {
  if (lines.length > 600 || title.length > 1024) return;
  let remaining = 24000;
  for (const s of [title, ...lines]) {
    remaining -= s.length;
    if (remaining < 0) return;
  }
  const all = [title, "", ...lines].flatMap(s => s.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "").replaceAll("\t", "    ").split("\n"));
  const pages: string[][] = [];
  let y = 0, page: string[] = [];
  const draw = (glyphsHex: string, x: number, posY: number, size: number, color="0 0 0") =>
    page.push("BT " + color + " rg /F1 " + size + " Tf 1 0 0 1 " + x + " " + posY + " Tm <" + glyphsHex + "> Tj ET\n");
  function startPage() {
    page = [];
    pages.push(page);
    y = 745;
    draw(glyphText("AEROTECH"), 45, 797, 16, "0.025 0.086 0.247");
    draw(glyphText(String(pages.length)), 535, 30, 9);
  }
  function row(hex: string) {
    if (y < 55) startPage();
    if (hex) draw(hex, 45, y, 10);
    y -= 15;
  }
  startPage();
  for (const line of all) {
    let hex = "", width = 0;
    for (const char of line) {
      const glyph = glyphs[char];
      if (!glyph) return; // includes combining characters, RTL and unsupported scripts.
      const [cid, advance] = glyph;
      if (hex && width + advance > 50500) { row(hex); hex = ""; width = 0; }
      hex += cid;
      width += advance;
    }
    row(hex);
  }
  const objects: Buffer[] = [
    ascii("<< /Type /Catalog /Pages 2 0 R >>"),
    ascii("<< /Type /Pages /Kids [" + pages.map((_, i) => (10 + 2*i) + " 0 R").join(" ") + "] /Count " + pages.length + " >>"),
    ...staticFont,
    ascii("<< /Title <" + pack(title) + "> /Author (Aerotech) >>"),
  ];
  pages.forEach((content, i) => {
    objects.push(ascii("<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R >> >> /Contents " + (11 + 2*i) + " 0 R >>"));
    const body = content.join("");
    objects.push(ascii("<< /Length " + body.length + " >>\nstream\n" + body + "endstream"));
  });
  const begin = Buffer.from("%PDF-1.7\n%\xE2\xE3\xCF\xD3\n", "latin1");
  const parts = [begin];
  let at = begin.length;
  const xrefs = ["0000000000 65535 f \n"];
  objects.forEach((object, i) => {
    const first = ascii((i+1) + " 0 obj\n"), last = ascii("\nendobj\n");
    xrefs.push(String(at).padStart(10, "0") + " 00000 n \n");
    at += first.length + object.length + last.length;
    parts.push(first, object, last);
  });
  parts.push(ascii("xref\n0 " + (objects.length+1) + "\n" + xrefs.join("") +
    "trailer\n<< /Root 1 0 R /Info 9 0 R /Size " + (objects.length+1) + " >>\nstartxref\n" + at + "\n%%EOF\n"));
  return Buffer.concat(parts);
}
