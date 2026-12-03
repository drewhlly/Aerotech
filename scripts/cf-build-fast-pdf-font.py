"""Isolated Cloudflare experiment: move TrueType parsing and compression to build time."""
import base64, io, json, struct, zlib
from pathlib import Path
from fontTools import subset

source = "assets/fonts/DejaVuSans.ttf"
opts = subset.Options()
opts.layout_features = []
opts.hinting = False
font = subset.load_font(source, opts)
available = font.getBestCmap()
# Simple left-to-right glyphs only. Combining/script shaping stays on the full renderer.
wanted = [*range(32, 127), *range(160, 384), 0x0192, 0x01CD, 0x01CE,
          *range(0x2010, 0x2016), *range(0x2018, 0x201F), 0x2022, 0x2026,
          0x20A6, 0x20AC, 0x2122]
codepoints = [ch for ch in sorted(set(wanted)) if ch in available]
subsetter = subset.Subsetter(options=opts)
subsetter.populate(unicodes=codepoints)
subsetter.subset(font)
out = io.BytesIO()
font.save(out)
font_bytes = out.getvalue()
metric = lambda n: round(n * 1000 / font["head"].unitsPerEm)
cmap, hmtx = font.getBestCmap(), font["hmtx"]
glyphs = {chr(ch): [f"{i:04X}", metric(hmtx[cmap[ch]][0])] for i, ch in enumerate(codepoints, 1)}
gids = b"".join(struct.pack(">H", font.getGlyphID(cmap[ch])) for ch in codepoints)
entries = [f"<{i:04X}> <{ch:04X}>" for i, ch in enumerate(codepoints, 1)]
groups = [entries[i:i + 100] for i in range(0, len(entries), 100)]
unicode_map = ("/CIDInit /ProcSet findresource begin\n12 dict begin\nbegincmap\n"
    "/CIDSystemInfo << /Registry (Adobe) /Ordering (UCS) /Supplement 0 >> def\n"
    "/CMapName /Adobe-Identity-UCS def\n/CMapType 2 def\n"
    "1 begincodespacerange\n<0000> <FFFF>\nendcodespacerange\n"
    + "\n".join(f"{len(g)} beginbfchar\n" + "\n".join(g) + "\nendbfchar" for g in groups)
    + "\nendcmap\nCMapName currentdict /CMap defineresource pop\nend\nend\n").encode("ascii")
def stream(data, length1=None):
    packed = zlib.compress(data, 9)
    suffix = "" if length1 is None else f" /Length1 {length1}"
    return (f"<< /Length {len(packed)} /Filter /FlateDecode{suffix} >>\nstream\n".encode()
            + packed + b"\nendstream")
h, v = font["head"], font["hhea"]
bbox = " ".join(str(metric(n)) for n in (h.xMin,h.yMin,h.xMax,h.yMax))
widths = " ".join(str(glyphs[chr(c)][1]) for c in codepoints)
names = font["name"]
# Reuse the licensed original's naming; the PDF's six-letter tag marks this font's subset.
ps = names.getDebugName(6)
assert ps == "DejaVuSans"
base = "ACFOPT+" + ps
objects = [
  f"<< /Type /Font /Subtype /Type0 /BaseFont /{base} /Encoding /Identity-H /DescendantFonts [4 0 R] /ToUnicode 7 0 R >>".encode(),
  (f"<< /Type /Font /Subtype /CIDFontType2 /BaseFont /{base} /CIDSystemInfo << /Registry (Adobe) /Ordering (Identity) /Supplement 0 >> "
   f"/FontDescriptor 5 0 R /W [1 [{widths}]] /CIDToGIDMap 8 0 R >>").encode(),
  (f"<< /Type /FontDescriptor /FontName /{base} /Flags 4 /FontBBox [{bbox}] /ItalicAngle 0 /Ascent {metric(v.ascent)} "
   f"/Descent {metric(v.descent)} /CapHeight {metric(font['glyf'][cmap[ord('H')]].yMax)} /StemV 80 /FontFile2 6 0 R >>").encode(),
  stream(font_bytes, len(font_bytes)), stream(unicode_map), stream(b"\0\0" + gids),
]
out_data = {"glyphs": glyphs, "objects": [base64.b64encode(data).decode() for data in objects]}
assert all(x in glyphs for x in ["₦","é","Ń","À","—","₦","ç"])
Path("src/lib/cf-fast-pdf-font.generated.ts").write_text(
    "// Generated from the checked-in licensed DejaVu Sans font. Staging only.\nexport default "
    + json.dumps(out_data, ensure_ascii=True, separators=(",", ":")) + ";\n", encoding="ascii")
print(f"Precomputed PDF glyph metrics and streams: {len(glyphs)} glyphs, {len(font_bytes)} font bytes")
