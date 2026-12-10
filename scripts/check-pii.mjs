#!/usr/bin/env node
// Blocks the build if an entry looks like it contains personal or sensitive details.
// Runs automatically before `npm run build` (and therefore on every deploy).
// Optional local file `.pii-denylist` (gitignored): one name per line, case-insensitive,
// for real names that must never appear. It is NOT committed, so the names stay out of the repo.
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const walk = (d) => fs.existsSync(d)
  ? fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)])
  : [];
const files = walk(path.join(root, 'src/content')).filter((f) => /\.(md|mdx)$/.test(f));

const rules = [
  ['email address', /[\w.+-]+@[\w-]+\.[\w.-]+/],
  ['phone number', /(?<!\d)(?:\+?\d[\s-]?){10,13}(?!\d)/],
  ['12-digit ID number', /(?<!\d)\d{4}\s?\d{4}\s?\d{4}(?!\d)/],
  ['IP address', /\b\d{1,3}(?:\.\d{1,3}){3}\b/],
  ['local file path', /(?:\/Users\/|\/home\/|C:\\Users\\)[\w.-]+/],
  ['API key or token', /\b(?:sk-[A-Za-z0-9_-]{16,}|ghp_[A-Za-z0-9]{20,}|AKIA[0-9A-Z]{12,}|xox[bp]-[\w-]{10,})/],
];

const denyFile = path.join(root, '.pii-denylist');
const deny = fs.existsSync(denyFile)
  ? fs.readFileSync(denyFile, 'utf8').split('\n').map((l) => l.trim()).filter((l) => l && !l.startsWith('#'))
  : [];

const problems = [];
for (const f of files) {
  const text = fs.readFileSync(f, 'utf8');
  const rel = path.relative(root, f);
  text.split('\n').forEach((line, i) => {
    for (const [label, re] of rules) if (re.test(line)) problems.push(`${rel}:${i + 1}  ${label}`);
    for (const name of deny) if (line.toLowerCase().includes(name.toLowerCase())) problems.push(`${rel}:${i + 1}  blocked name (from .pii-denylist)`);
  });
}

if (problems.length) {
  console.error('\nPII check failed. Redact these, then tell the owner what was redacted:\n');
  for (const p of problems) console.error('  ' + p);
  console.error('');
  process.exit(1);
}
console.log(`PII check passed (${files.length} entries${deny.length ? `, ${deny.length} blocked names` : ''}).`);
