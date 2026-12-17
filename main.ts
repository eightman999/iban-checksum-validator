// IBAN validation (ISO 13616):
//   1. In one pass, strip spaces and upper-case letters into a char-code buffer.
//   2. Check the length (15-34) and character pattern (letters/digits).
//   3. Compute the mod-97 remainder digit by digit over the rearranged string.
// A literal XX country code is validated like any other; only lines without two leading ASCII letters report XX.
import * as fs from "node:fs";
import * as path from "node:path";
const IN = process.env.MAKEFUN_INPUT_DIR || "/input";
const OUT = process.env.MAKEFUN_OUTPUT_DIR || "/output";
fs.mkdirSync(OUT, { recursive: true });
for (const f of fs.readdirSync(IN)) {
  if (!f.endsWith(".in")) continue;
  const text = fs.readFileSync(path.join(IN, f), "utf8");
  const lines = text.split("\n");
  if (lines.length && lines[lines.length - 1] === "") lines.pop();
  const out: string[] = [];
  const buf: number[] = [];
  for (const raw of lines) {
    buf.length = 0;
    for (let i = 0; i < raw.length; i++) {
      let c = raw.charCodeAt(i);
      if (c === 32) continue;
      if (c >= 97 && c <= 122) c -= 32;
      buf.push(c);
    }
    const n = buf.length;
    let cc = "XX"; let hasCC = false;
    if (n >= 2 && buf[0] >= 65 && buf[0] <= 90 && buf[1] >= 65 && buf[1] <= 90) {
      cc = String.fromCharCode(buf[0], buf[1]); hasCC = true;
    }
    let ok = false;
    if (hasCC && n >= 15 && n <= 34 && buf[2] >= 48 && buf[2] <= 57 && buf[3] >= 48 && buf[3] <= 57) {
      ok = true;
      for (let i = 4; i < n; i++) {
        const c = buf[i];
        if (!((c >= 48 && c <= 57) || (c >= 65 && c <= 90))) { ok = false; break; }
      }
      if (ok) {
        let rem = 0;
        for (let k = 0; k < n; k++) {
          const c = buf[(k + 4) % n];
          if (c >= 48 && c <= 57) rem = (rem * 10 + (c - 48)) % 97;
          else { const v = c - 55; rem = (rem * 10 + ((v / 10) | 0)) % 97; rem = (rem * 10 + (v % 10)) % 97; }
        }
        ok = rem === 1;
      }
    }
    out.push(cc + (ok ? " VALID" : " INVALID"));
  }
  fs.writeFileSync(path.join(OUT, f.slice(0, -3) + ".out"), out.join("\n") + "\n");
}
