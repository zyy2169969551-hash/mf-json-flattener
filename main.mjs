// Nested JSON -> dotted CSV, sorted columns, RFC4180 quoting, least CPU.
import fs from 'node:fs';

function readInput() {
  try {
    const files = fs.readdirSync('/input').filter(f => f.endsWith('.in')).sort();
    if (files.length) return { text: fs.readFileSync('/input/' + files[0], 'utf8'), out: '/output/' + files[0].slice(0, -3) + '.out' };
  } catch {}
  return { text: fs.readFileSync(0, 'utf8'), out: null };
}

function flatten(obj, prefix, row, cols) {
  for (const k in obj) {
    const key = prefix ? prefix + '.' + k : k;
    const v = obj[k];
    if (v !== null && typeof v === 'object' && !Array.isArray(v)) flatten(v, key, row, cols);
    else { row[key] = v; cols.add(key); }
  }
}

function cell(v) {
  if (v === undefined || v === null) return '';
  let s = Array.isArray(v) ? JSON.stringify(v) : String(v);
  if (s.includes(',') || s.includes('"') || s.includes('\n') || s.includes('\r'))
    s = '"' + s.replaceAll('"', '""') + '"';
  return s;
}

const { text, out } = readInput();
const rowsIn = text.trim() ? JSON.parse(text) : [];
const cols = new Set(); const rows = [];
for (const r of rowsIn) { const row = {}; flatten(r, '', row, cols); rows.push(row); }
const columns = [...cols].sort(); // lexicographic header order
let result = columns.map(cell).join(',') + '\n';
for (const row of rows) result += columns.map(c => cell(row[c])).join(',') + '\n';
if (out) { fs.mkdirSync('/output', { recursive: true }); fs.writeFileSync(out, result); }
else process.stdout.write(result);
