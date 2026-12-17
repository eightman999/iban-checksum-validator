// Bulk IBAN validator implementing the ISO 13616 mod-97 checksum.
//
// Scans the input directory for `<id>.in` files, classifies each line as a
// candidate IBAN, and emits one `<CC> VALID|INVALID` line per input line into
// `<id>.out` in the output directory. Candidates without two leading ASCII
// letters are reported as `XX INVALID`.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const inputDir = process.env.MAKEFUN_INPUT_DIR || "/input";
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

// Removes ASCII spaces and folds a-z to A-Z. Anything else (tabs, control
// characters, non-ASCII code units) is preserved as-is.
function normalize(line: string): string {
  let out = "";
  for (let i = 0; i < line.length; i++) {
    let c = line.charCodeAt(i);
    if (c === 0x20) continue;
    if (c >= 0x61 && c <= 0x7a) c -= 0x20;
    out += String.fromCharCode(c);
  }
  return out;
}

const isDigitCode = (c: number) => c >= 0x30 && c <= 0x39;
const isUpperCode = (c: number) => c >= 0x41 && c <= 0x5a;

// ISO 13616: rotate the first four characters to the end, expand letters to
// two digits (A=10 ... Z=35), and reduce digit by digit modulo 97. A valid
// IBAN yields remainder 1. Callers must have already established that every
// character is a digit or an upper-case letter.
function mod97(s: string): number {
  const n = s.length;
  let rem = 0;
  for (let k = 0; k < n; k++) {
    const c = s.charCodeAt((k + 4) % n);
    if (isDigitCode(c)) {
      rem = (rem * 10 + (c - 0x30)) % 97;
    } else {
      const v = c - 55;
      rem = (rem * 10 + ((v / 10) | 0)) % 97;
      rem = (rem * 10 + (v % 10)) % 97;
    }
  }
  return rem;
}

// Produces the output line for one candidate, e.g. "DE VALID".
function classify(line: string): string {
  const s = normalize(line);
  const n = s.length;
  if (n < 2 || !isUpperCode(s.charCodeAt(0)) || !isUpperCode(s.charCodeAt(1))) {
    return "XX INVALID";
  }
  const cc = s[0] + s[1];
  if (
    n < 15 ||
    n > 34 ||
    !isDigitCode(s.charCodeAt(2)) ||
    !isDigitCode(s.charCodeAt(3))
  ) {
    return `${cc} INVALID`;
  }
  for (let i = 4; i < n; i++) {
    const c = s.charCodeAt(i);
    if (!isDigitCode(c) && !isUpperCode(c)) return `${cc} INVALID`;
  }
  return `${cc} ${mod97(s) === 1 ? "VALID" : "INVALID"}`;
}

mkdirSync(outputDir, { recursive: true });

for (const entry of readdirSync(inputDir)) {
  if (!entry.endsWith(".in")) continue;
  const lines = readFileSync(join(inputDir, entry), "utf8").split("\n");
  if (lines[lines.length - 1] === "") lines.pop();
  writeFileSync(
    join(outputDir, entry.slice(0, -3) + ".out"),
    lines.map(classify).join("\n") + "\n",
  );
}
