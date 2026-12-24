// Longest palindromic substring length, one answer per input line —
// make.fun "First to pass: Longest Palindromic Substring".
//
// Contract (per the competition's grader rules): the program starts with
// no arguments, reads the only file in the input directory (/input, or
// MAKEFUN_INPUT_DIR when the local process driver sets it), and writes
// one answer per line to the output directory (/output, or
// MAKEFUN_OUTPUT_DIR) under the same file id with an .out extension.
//
// Each input line is printable ASCII ending in LF (the last line too);
// an empty line's answer is 0. Characters compare exactly as written —
// case, spaces and punctuation all count. For every line the answer is
// the length of its longest palindromic substring (consecutive
// characters, not a subsequence).
//
// Algorithm: Manacher's, in its two-array form. d1[i] is the number of
// odd-length palindromes centred at i (the longest has length
// 2*d1[i]-1); d2[i] is the number of even-length palindromes centred
// just before i (the longest has length 2*d2[i]). Both arrays are
// computed in linear time, so a 5,000-character line of one repeated
// character — the worst case for centre expansion — stays trivially
// inside the time limits.

import { readdirSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

function longestPalindromeLength(s: string): number {
  const n = s.length;
  if (n === 0) return 0; // an empty line's answer is 0 by the brief
  let best = 1;

  const d1 = new Int32Array(n);
  let l = 0;
  let r = -1;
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

function main(): void {
  const inputDir = process.env.MAKEFUN_INPUT_DIR ?? "/input";
  const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  const names = readdirSync(inputDir).filter((n) => n.endsWith(".in"));
  if (names.length === 0) throw new Error(`no .in file in ${inputDir}`);
  const name = names[0];
  const text = readFileSync(join(inputDir, name), "utf8");

  const lines = text.split("\n");
  // The file ends with LF, so the piece after the last LF is not a line.
  if (lines.length > 0 && lines[lines.length - 1] === "") lines.pop();

  const answers = lines.map((line) => String(longestPalindromeLength(line)));
  mkdirSync(outputDir, { recursive: true });
  writeFileSync(
    join(outputDir, name.replace(/\.in$/, ".out")),
    answers.join("\n") + "\n",
  );
}

main();
