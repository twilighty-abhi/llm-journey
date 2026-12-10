#!/usr/bin/env node
// Usage:
//   npm run note -- [--date YYYY-MM-DD] [--title "..."] [--summary "..."] [--tags a,b] [--models x,y] [--body-file file.md | --body "text"]
//   npm run experiment -- --title "..." --summary "..." [--slug x] [--status running|worked|mixed|failed]
//        [--hypothesis "..."] [--verdict "..."] [--tags a,b] [--models x,y] [--link url] [--order N] [--date YYYY-MM-DD] [--body-file f.md]
// Notes: if a note for the date already exists, the body is APPENDED (tags/models merged), never overwritten.
import fs from 'node:fs';
import path from 'node:path';

const [kind, ...rest] = process.argv.slice(2);
if (!['note', 'experiment'].includes(kind)) {
  console.error('First argument must be "note" or "experiment".');
  process.exit(1);
}
const args = {};
for (let i = 0; i < rest.length; i++) {
  if (!rest[i].startsWith('--')) continue;
  const key = rest[i].slice(2);
  const val = rest[i + 1] && !rest[i + 1].startsWith('--') ? rest[++i] : 'true';
  args[key] = val;
}
const list = (s) => (s ? s.split(',').map((x) => x.trim()).filter(Boolean) : []);
const q = (s) => JSON.stringify(String(s));
const arr = (a) => `[${a.map(q).join(', ')}]`;
const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date());
const date = args.date ?? today;
if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) { console.error('--date must be YYYY-MM-DD'); process.exit(1); }
const body = args['body-file'] ? fs.readFileSync(args['body-file'], 'utf8').trim()
  : args.body ? args.body.replace(/\\n/g, '\n').trim() : '';

const slugify = (s) => s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60);
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');

if (kind === 'note') {
  const file = path.join(root, 'src/content/notes', `${date}.md`);
  const tags = list(args.tags), models = list(args.models);
  const stub = '### Tried\n\n### Saw\n\n### Next\n';
  if (fs.existsSync(file)) {
    const old = fs.readFileSync(file, 'utf8');
    const m = old.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
    let fm = m[1];
    const merge = (field, add) => {
      if (!add.length) return;
      const re = new RegExp(`^${field}: \\[(.*)\\]$`, 'm');
      const cur = (fm.match(re)?.[1] ?? '').split(',').map((x) => x.trim().replace(/^"|"$/g, '')).filter(Boolean);
      const merged = [...new Set([...cur, ...add])];
      fm = re.test(fm) ? fm.replace(re, `${field}: ${arr(merged)}`) : `${fm}\n${field}: ${arr(merged)}`;
    };
    merge('tags', tags); merge('models', models);
    fs.writeFileSync(file, `---\n${fm}\n---\n${m[2].trimEnd()}\n\n${body || stub}\n`);
    console.log(`Appended to ${path.relative(root, file)}`);
  } else {
    const fm = ['---', args.title ? `title: ${q(args.title)}` : null, args.summary ? `summary: ${q(args.summary)}` : null, `tags: ${arr(tags)}`, `models: ${arr(models)}`, '---']
      .filter(Boolean).join('\n');
    fs.writeFileSync(file, `${fm}\n\n${body || stub}\n`);
    console.log(`Created ${path.relative(root, file)}`);
  }
} else {
  if (!args.title || !args.summary) { console.error('--title and --summary are required for an experiment.'); process.exit(1); }
  const slug = args.slug ?? slugify(args.title);
  const file = path.join(root, 'src/content/experiments', `${slug}.md`);
  if (fs.existsSync(file)) { console.error(`${path.relative(root, file)} exists; edit it directly.`); process.exit(1); }
  const status = args.status ?? 'running';
  if (!['running', 'worked', 'mixed', 'failed'].includes(status)) { console.error('Bad --status'); process.exit(1); }
  const fm = [
    '---', `title: ${q(args.title)}`, `date: ${date}`, `summary: ${q(args.summary)}`,
    args.hypothesis ? `hypothesis: ${q(args.hypothesis)}` : null,
    args.verdict ? `verdict: ${q(args.verdict)}` : null,
    args.order ? `order: ${Number(args.order)}` : null,
    `status: ${status}`, `tags: ${arr(list(args.tags))}`, `models: ${arr(list(args.models))}`,
    args.link ? `link: ${q(args.link)}` : null, '---',
  ].filter(Boolean).join('\n');
  fs.writeFileSync(file, `${fm}\n\n${body || '## Setup\n\n## What happened\n\n## Takeaways\n'}\n`);
  console.log(`Created ${path.relative(root, file)}`);
}
