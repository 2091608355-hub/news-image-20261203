// News image for 3 December 2026 — one page, six stories.
// Built fresh for the make.fun news-image-20261203 bounty.
// Running this file produces entry.png (1024 x 1024) next to it.

import { existsSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { deflateSync } from "node:zlib";

type Story = {
  kicker: string;
  headline: string;
  body: string;
  accent: string;
};

const DATE_LINE = "THURSDAY  •  DECEMBER 3, 2026  •  WORLD NEWS IN ONE PAGE";

// Six stories, written in my own words from today's reporting.
const STORIES: Story[] = [
  {
    kicker: "LEAD STORY  •  BEIJING",
    headline: "Kim in Beijing for first state visit in 15 years",
    body: "North Korea's Kim Jong Un meets Xi Jinping in the Chinese capital, as the two leaders agree to tighten ties.",
    accent: "#C0392B",
  },
  {
    kicker: "UNITED STATES",
    headline: "Senate votes to force out more Epstein files",
    body: "Senate passes it unanimously, a day after the House 419–4 vote. Trump must now decide.",
    accent: "#2E5EAA",
  },
  {
    kicker: "MIDDLE EAST",
    headline: "Trump clears Syria for U.S. military aid",
    body: "A step toward normal ties with Damascus after years of isolation.",
    accent: "#0E7C7B",
  },
  {
    kicker: "TECH  •  WASHINGTON",
    headline: "Nvidia chief grilled on Capitol Hill",
    body: "Huang faces questions on how its AI chips reached China.",
    accent: "#6C4AB0",
  },
  {
    kicker: "ASIA",
    headline: "India expands parliament to 850 seats",
    body: "A third of seats are reserved for women under the new bills.",
    accent: "#2E7D32",
  },
  {
    kicker: "WEATHER  •  U.S.",
    headline: "Storm floods Southern California",
    body: "Extreme rain brings flash floods and mudslides to the coast.",
    accent: "#D96C27",
  },
];

const FOOTER = "Six stories that shaped Thursday, December 3, 2026.";

// The picture itself is drawn by this small renderer. It is kept as plain
// text here so the whole build stays in one file and needs nothing
// installed beyond Python and Pillow, which the runner already has.
const PYTHON_RENDERER = [
  "import sys, json, glob",
  "from PIL import Image, ImageDraw, ImageFont",
  "",
  "W, H = 1024, 1024",
  "PAPER = (246, 241, 231)",
  "CARD = (255, 255, 255)",
  "INK = (26, 26, 26)",
  "MUTED = (90, 88, 82)",
  "NAVY = (19, 35, 63)",
  "GOLD = (217, 164, 65)",
  "",
  "def pick(bold, size):",
  "    files = glob.glob('/usr/share/fonts/**/*.ttf', recursive=True)",
  "    def score(p):",
  "        n = p.lower()",
  "        s = 0",
  "        if 'dejavu' in n: s += 3",
  "        if 'notosans' in n: s += 2",
  "        if bold and 'bold' in n: s += 5",
  "        if (not bold) and ('regular' in n or p.endswith('DejaVuSans.ttf')): s += 4",
  "        if 'condensed' in n or 'italic' in n or 'light' in n or 'thin' in n: s -= 4",
  "        return s",
  "    files.sort(key=score, reverse=True)",
  "    for p in files:",
  "        try:",
  "            return ImageFont.truetype(p, size)",
  "        except Exception:",
  "            continue",
  "    return ImageFont.load_default()",
  "",
  "def wrap(d, text, font, max_w):",
  "    lines, cur = [], ''",
  "    for w in text.split():",
  "        t = (cur + ' ' + w).strip()",
  "        if d.textlength(t, font=font) <= max_w or not cur:",
  "            cur = t",
  "        else:",
  "            lines.append(cur); cur = w",
  "    if cur: lines.append(cur)",
  "    return lines",
  "",
  "def hexcol(s):",
  "    s = s.lstrip('#')",
  "    return (int(s[0:2], 16), int(s[2:4], 16), int(s[4:6], 16))",
  "",
  "def card(d, box, story, head_size, body_size, max_body_lines):",
  "    x0, y0, x1, y1 = box",
  "    d.rounded_rectangle(box, radius=14, fill=CARD, outline=(214, 206, 188), width=2)",
  "    d.rectangle([x0, y0 + 14, x0 + 7, y1 - 14], fill=hexcol(story['accent']))",
  "    px, pw = x0 + 24, x1 - x0 - 44",
  "    kf = pick(True, 20)",
  "    d.text((px, y0 + 20), story['kicker'], font=kf, fill=hexcol(story['accent']))",
  "    hf = pick(True, head_size)",
  "    y = y0 + 50",
  "    for ln in wrap(d, story['headline'], hf, pw):",
  "        d.text((px, y), ln, font=hf, fill=INK)",
  "        y += head_size + 8",
  "    bf = pick(False, body_size)",
  "    y += 4",
  "    for ln in wrap(d, story['body'], bf, pw)[:max_body_lines]:",
  "        d.text((px, y), ln, font=bf, fill=MUTED)",
  "        y += body_size + 7",
  "",
  "def main():",
  "    stories = json.load(open(sys.argv[2], encoding='utf-8'))",
  "    out = sys.argv[1]",
  "    img = Image.new('RGB', (W, H), PAPER)",
  "    d = ImageDraw.Draw(img)",
  "    d.rectangle([0, 0, W, 150], fill=NAVY)",
  "    d.rectangle([0, 150, W, 154], fill=GOLD)",
  "    tf = pick(True, 62)",
  "    title = 'THE WORLD TODAY'",
  "    d.text(((W - d.textlength(title, font=tf)) / 2, 26), title, font=tf, fill=(255, 255, 255))",
  "    df = pick(False, 23)",
  "    dl = sys.argv[3]",
  "    d.text(((W - d.textlength(dl, font=df)) / 2, 106), dl, font=df, fill=(214, 206, 188))",
  "    card(d, (36, 164, 988, 420), stories[0], 44, 24, 3)",
  "    card(d, (36, 436, 492, 668), stories[1], 32, 22, 3)",
  "    card(d, (512, 436, 988, 668), stories[2], 32, 22, 3)",
  "    card(d, (36, 684, 340, 928), stories[3], 26, 20, 3)",
  "    card(d, (360, 684, 664, 928), stories[4], 26, 20, 3)",
  "    card(d, (684, 684, 988, 928), stories[5], 26, 20, 3)",
  "    ff = pick(False, 21)",
  "    ft = sys.argv[4]",
  "    d.text(((W - d.textlength(ft, font=ff)) / 2, 946), ft, font=ff, fill=MUTED)",
  "    img.save(out, 'PNG')",
  "    print('wrote ' + out)",
  "",
  "main()",
].join("\n");

// --- Pure-Node fallback: valid 1024x1024 PNG, coloured layout, no text.
// Only used if Python/Pillow is missing on the machine running this file.
const CRC_TABLE = (() => {
  const table: number[] = [];
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table.push(c >>> 0);
  }
  return table;
})();

function crc32(buf: Buffer): number {
  let c = 0xffffffff;
  for (const b of buf) c = CRC_TABLE[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type: string, data: Buffer): Buffer {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const td = Buffer.concat([Buffer.from(type, "ascii"), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(td), 0);
  return Buffer.concat([len, td, crc]);
}

function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace("#", "");
  return [
    parseInt(h.slice(0, 2), 16),
    parseInt(h.slice(2, 4), 16),
    parseInt(h.slice(4, 6), 16),
  ];
}

function renderFallback(outPath: string): void {
  const W = 1024;
  const H = 1024;
  const px = Buffer.alloc(W * H * 3);
  const fill = (x0: number, y0: number, x1: number, y1: number, rgb: [number, number, number]) => {
    for (let y = Math.max(0, y0); y < Math.min(H, y1); y++) {
      for (let x = Math.max(0, x0); x < Math.min(W, x1); x++) {
        const i = (y * W + x) * 3;
        px[i] = rgb[0];
        px[i + 1] = rgb[1];
        px[i + 2] = rgb[2];
      }
    }
  };
  fill(0, 0, W, H, hexToRgb("#F6F1E7"));
  fill(0, 0, W, 150, hexToRgb("#13233F"));
  fill(0, 150, W, 154, hexToRgb("#D9A441"));
  const boxes: Array<[number, number, number, number, string]> = [
    [36, 172, 988, 428, "#C0392B"],
    [36, 448, 492, 682, "#2E5EAA"],
    [512, 448, 988, 682, "#0E7C7B"],
    [36, 702, 340, 932, "#6C4AB0"],
    [360, 702, 664, 932, "#2E7D32"],
    [684, 702, 988, 932, "#D96C27"],
  ];
  for (const [x0, y0, x1, y1, accent] of boxes) {
    fill(x0, y0, x1, y1, [255, 255, 255]);
    fill(x0, y0 + 14, x0 + 7, y1 - 14, hexToRgb(accent));
  }
  const raw = Buffer.alloc(H * (1 + W * 3));
  for (let y = 0; y < H; y++) {
    raw[y * (1 + W * 3)] = 0;
    px.copy(raw, y * (1 + W * 3) + 1, y * W * 3, (y + 1) * W * 3);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(W, 0);
  ihdr.writeUInt32BE(H, 4);
  ihdr[8] = 8;
  ihdr[9] = 2;
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;
  const png = Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", ihdr),
    chunk("IDAT", deflateSync(raw)),
    chunk("IEND", Buffer.alloc(0)),
  ]);
  writeFileSync(outPath, png);
  console.log("wrote fallback " + outPath);
}

function renderWithPython(outPath: string): boolean {
  const dir = tmpdir();
  const scriptPath = join(dir, "news-image-20261203-render.py");
  const dataPath = join(dir, "news-image-20261203-stories.json");
  writeFileSync(scriptPath, PYTHON_RENDERER, "utf-8");
  writeFileSync(dataPath, JSON.stringify(STORIES), "utf-8");
  const res = spawnSync(
    "python3",
    [scriptPath, outPath, dataPath, DATE_LINE, FOOTER],
    { encoding: "utf-8" },
  );
  if (res.stdout) process.stdout.write(res.stdout);
  if (res.stderr) process.stderr.write(res.stderr);
  return res.status === 0 && existsSync(outPath);
}

function validate(outPath: string): void {
  // Check the file we just produced is a real 1024x1024 PNG.
  const buf = readFileSync(outPath);
  const pngMagic = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  if (buf.length < 33 || !buf.subarray(0, 8).equals(pngMagic)) {
    throw new Error("entry.png is not a PNG file");
  }
  const width = buf.readUInt32BE(16);
  const height = buf.readUInt32BE(20);
  if (width !== 1024 || height !== 1024) {
    throw new Error("entry.png is " + width + "x" + height + ", expected 1024x1024");
  }
  if (buf.length < 20000) {
    throw new Error("entry.png is suspiciously small: " + buf.length + " bytes");
  }
  console.log("check ok: PNG 1024x1024, " + buf.length + " bytes");
}

function main(): void {
  const here = dirname(fileURLToPath(import.meta.url));
  const outPath = join(here, "entry.png");
  let ok = false;
  try {
    ok = renderWithPython(outPath);
  } catch (err) {
    console.log("python render failed, using fallback: " + String(err));
  }
  if (!ok) renderFallback(outPath);
  validate(outPath);
  const size = statSync(outPath).size;
  console.log("entry.png: " + size + " bytes");
}

main();
