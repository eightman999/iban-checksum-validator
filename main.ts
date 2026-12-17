// IBAN checksum validator (ISO 13616).
//
// For every `<id>.in` file found in the input directory, each line is checked
// as a candidate IBAN and a corresponding line `<CC> VALID|INVALID` is written
// to `<id>.out` in the output directory. Lines lacking two leading ASCII
// letters are reported as `XX INVALID`.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const INPUT_DIR = process.env.MAKEFUN_INPUT_DIR || "/input";
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR || "/output";

const SPACE = 32;
const DIGIT_0 = 48;
const DIGIT_9 = 57;
const UPPER_A = 65;
const UPPER_Z = 90;
const LOWER_A = 97;
const LOWER_Z = 122;
const MIN_LEN = 15;
const MAX_LEN = 34;
const MODULUS = 97;
const HEAD_LEN = 4; // two-letter country code + two check digits

const isDigit = (c: number): boolean => c >= DIGIT_0 && c <= DIGIT_9;
const isLetter = (c: number): boolean => c >= UPPER_A && c <= UPPER_Z;

// Strip spaces and fold ASCII lower-case letters to upper-case in a single
// pass, returning the raw character codes of what remains.
function toCodes(line: string): number[] {
  const codes: number[] = [];
  for (let i = 0; i < line.length; i++) {
    let c = line.charCodeAt(i);
    if (c === SPACE) continue;
    if (c >= LOWER_A && c <= LOWER_Z) c -= 32;
    codes.push(c);
  }
  return codes;
}

// ISO 13616: move the four leading characters to the end, expand letters to
// their two-digit values (A=10 ... Z=35), and accumulate digit by digit.
function passesMod97(codes: number[]): boolean {
  const n = codes.length;
  let remainder = 0;
  for (let k = 0; k < n; k++) {
    const c = codes[(k + HEAD_LEN) % n];
    if (isDigit(c)) {
      remainder = (remainder * 10 + (c - DIGIT_0)) % MODULUS;
    } else {
      const v = c - 55;
      remainder = (remainder * 10 + ((v / 10) | 0)) % MODULUS;
      remainder = (remainder * 10 + (v % 10)) % MODULUS;
    }
  }
  return remainder === 1;
}

// Returns the country code to report (or "XX") and whether the candidate is
// a valid IBAN.
function validate(codes: number[]): { cc: string; ok: boolean } {
  const n = codes.length;
  if (n < 2 || !isLetter(codes[0]) || !isLetter(codes[1])) {
    return { cc: "XX", ok: false };
  }
  const cc = String.fromCharCode(codes[0], codes[1]);
  if (
    n < MIN_LEN ||
    n > MAX_LEN ||
    !isDigit(codes[2]) ||
    !isDigit(codes[3])
  ) {
    return { cc, ok: false };
  }
  for (let i = HEAD_LEN; i < n; i++) {
    const c = codes[i];
    if (!isDigit(c) && !isLetter(c)) return { cc, ok: false };
  }
  return { cc, ok: passesMod97(codes) };
}

mkdirSync(OUTPUT_DIR, { recursive: true });

for (const name of readdirSync(INPUT_DIR)) {
  if (!name.endsWith(".in")) continue;
  const lines = readFileSync(join(INPUT_DIR, name), "utf8").split("\n");
  if (lines.length && lines[lines.length - 1] === "") lines.pop();
  const results = lines.map((line) => {
    const { cc, ok } = validate(toCodes(line));
    return `${cc} ${ok ? "VALID" : "INVALID"}`;
  });
  writeFileSync(
    join(OUTPUT_DIR, name.slice(0, -3) + ".out"),
    results.join("\n") + "\n",
  );
}
