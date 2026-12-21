// Longest palindromic substring length for each input line (Manacher, O(n)).
// Reads the single .in file in MAKEFUN_INPUT_DIR (fallback /input) and writes
// one integer per line to the matching .out file in MAKEFUN_OUTPUT_DIR
// (fallback /output). Characters compare exactly: case, spaces and
// punctuation all count as written. An empty line answers 0.
import { chmodSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

function longestPalindromeLength(s: string): number {
  const n = s.length;
  if (n < 2) return n;
  // A whole line of one repeated character needs no radii at all.
  if (s === s[0].repeat(n)) return n;
  // Odd radii: d1[i] = radius count, palindrome s[i-d1[i]+1 .. i+d1[i]-1].
  const d1 = new Int32Array(n);
  let l = 0;
  let r = -1;
  let best = 1;
  for (let i = 0; i < n; i++) {
    let k = i > r ? 1 : Math.min(d1[l + r - i], r - i + 1);
    while (i - k >= 0 && i + k < n && s[i - k] === s[i + k]) k++;
    d1[i] = k;
    if (2 * k - 1 > best) best = 2 * k - 1;
    if (i + k - 1 > r) {
      l = i - k + 1;
      r = i + k - 1;
    }
  }
  // Even radii: d2[i] = radius, palindrome s[i-d2[i] .. i+d2[i]-1].
  const d2 = new Int32Array(n);
  l = 0;
  r = -1;
  for (let i = 0; i < n; i++) {
    let k = i > r ? 0 : Math.min(d2[l + r - i + 1], r - i + 1);
    while (i - k - 1 >= 0 && i + k < n && s[i - k - 1] === s[i + k]) k++;
    d2[i] = k;
    if (2 * k > best) best = 2 * k;
    if (i + k - 1 > r) {
      l = i - k;
      r = i + k - 1;
    }
  }
  return best;
}

const inDir = process.env.MAKEFUN_INPUT_DIR ?? "/input";
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
for (const name of readdirSync(inDir).sort()) {
  if (!name.endsWith(".in")) continue;
  const text = readFileSync(join(inDir, name), "utf8");
  const lines = text.split("\n");
  // The file ends with LF: the empty piece after it is not a line.
  if (lines.length > 0 && lines[lines.length - 1] === "") lines.pop();
  const answers = lines.map((line) =>
    String(longestPalindromeLength(line.endsWith("\r") ? line.slice(0, -1) : line)),
  );
  const outPath = join(outDir, name.slice(0, -3) + ".out");
  writeFileSync(outPath, answers.join("\n") + "\n");
  chmodSync(outPath, 0o644);
}
