// Nested JSON flattener: dotted keys, sorted columns, RFC4180 CSV out.
import fs from 'node:fs';

function readInput() {
  try {
    const names = fs.readdirSync('/input').filter((f) => f.endsWith('.in')).sort();
    if (names.length) {
      return {
        text: fs.readFileSync('/input/' + names[0], 'utf8'),
        out: '/output/' + names[0].slice(0, -3) + '.out',
      };
    }
  } catch {}
  return { text: fs.readFileSync(0, 'utf8'), out: null };
}

function flatten(obj, prefix, row, cols) {
  for (const key of Object.keys(obj)) {
    const path = prefix ? prefix + '.' + key : key;
    const value = obj[key];
    if (value !== null && typeof value === 'object' && !Array.isArray(value)) {
      flatten(value, path, row, cols);
    } else {
      row[path] = value;
      cols.add(path);
    }
  }
}

function cell(value) {
  if (value === undefined || value === null) return '';
  const text = Array.isArray(value) ? JSON.stringify(value) : String(value);
  return /[",\n\r]/.test(text) ? '"' + text.replaceAll('"', '""') + '"' : text;
}

const { text, out } = readInput();
const records = text.trim() ? JSON.parse(text) : [];
const cols = new Set();
const rows = records.map((record) => {
  const row = {};
  flatten(record, '', row, cols);
  return row;
});
const columns = [...cols].sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
const lines = [columns.map(cell).join(',')];
for (const row of rows) lines.push(columns.map((c) => cell(row[c])).join(','));
const result = lines.join('\n') + '\n';
if (out) {
  fs.mkdirSync('/output', { recursive: true });
  fs.writeFileSync(out, result);
} else {
  process.stdout.write(result);
}
