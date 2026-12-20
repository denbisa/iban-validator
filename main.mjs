import { readFileSync, writeFileSync, readdirSync } from 'node:fs';

const inDir = process.env.MAKEFUN_INPUT_DIR || '/input';
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
let name = null;
try {
  const files = readdirSync(inDir);
  for (let i = 0; i < files.length; i++) {
    if (files[i].endsWith('.in')) { name = files[i]; break; }
  }
} catch {}
const data = name === null ? readFileSync(0) : readFileSync(inDir + '/' + name);

const n = data.length;
let cap = n > 2048 ? (n >> 1) : 1024;
let out = Buffer.allocUnsafe(cap);
let op = 0;
const buf = new Uint8Array(36);

let len = 0;      // stripped length of current line
let bad = 0;      // format violation flag
let c0 = 88, c1 = 88; // 'X','X' until two leading letters are seen
let lineStart = 0; // byte offset where current line began

for (let i = 0; i <= n; i++) {
  const b = i < n ? data[i] : 10;
  if (b !== 10) {
    if (b === 32) continue; // strip spaces
    if (b === 13 && (i + 1 >= n || data[i + 1] === 10)) continue; // CRLF
    let c = b;
    if (c >= 97 && c <= 122) c -= 32; // uppercase
    if (len < 36) buf[len] = c;
    if (len === 0) { if (c >= 65 && c <= 90) c0 = c; else bad = 1; }
    else if (len === 1) { if (c >= 65 && c <= 90) c1 = c; else bad = 1; }
    else if (len < 4) { if (c < 48 || c > 57) bad = 1; }
    else if (!((c >= 48 && c <= 57) || (c >= 65 && c <= 90))) bad = 1;
    len++;
    continue;
  }
  // End of line. A trailing newline does not create an extra line,
  // and empty input produces empty output.
  if (i === n && lineStart === n) break;
  let valid = 0;
  if (!bad && len >= 15 && len <= 34) {
    let rem = 0;
    for (let j = 4; j < len; j++) {
      const c = buf[j];
      rem = c <= 57 ? (rem * 10 + c - 48) % 97 : (rem * 100 + c - 55) % 97;
    }
    for (let j = 0; j < 4; j++) {
      const c = buf[j];
      rem = c <= 57 ? (rem * 10 + c - 48) % 97 : (rem * 100 + c - 55) % 97;
    }
    valid = rem === 1;
  }
  if (op + 11 > cap) {
    const bigger = Buffer.allocUnsafe(cap * 2);
    out.copy(bigger, 0, 0, op);
    out = bigger;
    cap *= 2;
  }
  // Fewer than two leading ASCII letters -> XX.
  if (len < 2 || buf[0] < 65 || buf[0] > 90 || buf[1] < 65 || buf[1] > 90) {
    c0 = 88; c1 = 88;
  }
  out[op++] = c0;
  out[op++] = c1;
  out[op++] = 32;
  if (valid) {
    out[op++] = 86; out[op++] = 65; out[op++] = 76; out[op++] = 73; out[op++] = 68;
  } else {
    out[op++] = 73; out[op++] = 78; out[op++] = 86; out[op++] = 65;
    out[op++] = 76; out[op++] = 73; out[op++] = 68;
  }
  out[op++] = 10;
  len = 0; bad = 0; c0 = 88; c1 = 88;
  lineStart = i + 1;
}

if (name === null) writeFileSync(1, out.subarray(0, op));
else writeFileSync(outDir + '/' + name.slice(0, -3) + '.out', out.subarray(0, op));
