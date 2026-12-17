import { readdirSync, readFileSync, writeFileSync } from "node:fs";

// The three patterns only mention ASCII characters, and \b without the u
// flag only treats [A-Za-z0-9_] as word characters. So decoding the log
// as latin1 (one char per byte) gives exactly the same matches as UTF-8,
// while every other byte round-trips unchanged and the string stays
// one-byte even when the log is full of multi-byte UTF-8 text.
//
// Keys and cards use the brief's regular expressions directly; V8 scans
// for them quickly. The email pattern is the slow one as a regex: at
// every word it greedily eats the local part and backtracks looking for
// "@". Instead the email pass jumps from "@" to "@" with indexOf and
// checks each candidate by hand, which is the same leftmost,
// non-overlapping, greedy match the regex would find:
//   local part  = the run of local chars ending at the "@", not starting
//                 before the end of the previous match;
//   domain part = the run of domain chars after the "@"; the regex
//                 backtracks it to the last "." that has at least two
//                 letters after it (and at least one domain char
//                 before it), and the match ends after those letters.
const LOCAL = new Uint8Array(256);
const DOMAIN = new Uint8Array(256);
const LETTER = new Uint8Array(256);
for (let c = 48; c <= 57; c++) LOCAL[c] = DOMAIN[c] = 1; // 0-9
for (let c = 65; c <= 90; c++) LOCAL[c] = DOMAIN[c] = LETTER[c] = 1; // A-Z
for (let c = 97; c <= 122; c++) LOCAL[c] = DOMAIN[c] = LETTER[c] = 1; // a-z
for (const c of [46, 95, 37, 43, 45]) LOCAL[c] = 1; // . _ % + -
DOMAIN[46] = DOMAIN[45] = 1; // . -

function redactEmails(s: string): string {
  const n = s.length;
  const parts: string[] = [];
  let resume = 0;
  let last = 0;
  let at = s.indexOf("@");
  while (at !== -1) {
    let start = at;
    while (start > resume && LOCAL[s.charCodeAt(start - 1)]) start--;
    if (start < at) {
      let e = at + 1;
      let good = -1;
      let prev2 = 0;
      let prev1 = 0;
      while (e < n) {
        const c = s.charCodeAt(e);
        if (!DOMAIN[c]) break;
        if (prev2 === 46 && LETTER[prev1] && LETTER[c] && e - 2 >= at + 2) {
          good = e - 2;
        }
        prev2 = prev1;
        prev1 = c;
        e++;
      }
      if (good !== -1) {
        let end = good + 3;
        while (end < e && LETTER[s.charCodeAt(end)]) end++;
        parts.push(s.slice(last, start), "[EMAIL]");
        last = end;
        resume = end;
        at = s.indexOf("@", end);
        continue;
      }
    }
    at = s.indexOf("@", at + 1);
  }
  if (parts.length === 0) return s;
  parts.push(s.slice(last));
  return parts.join("");
}

const inDir = process.env.MAKEFUN_INPUT_DIR || "/input";
const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
const name = readdirSync(inDir).find((n) => n.endsWith(".in")) as string;
const text = readFileSync(inDir + "/" + name).toString("latin1");
const out = redactEmails(
  text.replace(/(?:mfk|[sp]k)_[A-Za-z0-9_-]{12,}/g, "[KEY]"),
).replace(/\b\d{4}(?:[- ]?\d{4}){3}\b/g, "[CARD]");
writeFileSync(outDir + "/" + name.slice(0, -3) + ".out", out, "latin1");
