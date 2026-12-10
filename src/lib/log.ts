import { getCollection, type CollectionEntry } from 'astro:content';

export const SITE = {
  title: 'LLM log',
  author: 'Abhiram N J',
  description: 'Lab notebook of LLM experiments: hypotheses, runs, results, and the failures too.',
  timeZone: 'Asia/Kolkata',
  // Fill these in and the buttons on /why/ appear. Leave empty to hide them.
  support: {
    coffee: 'https://buymeacoffee.com/abhiramnj', // donation link
    twitter: 'https://x.com/TwilightyAbhi', // Twitter/X profile URL
  },
};

export type Note = CollectionEntry<'notes'>;
export type Experiment = CollectionEntry<'experiments'>;

const DAY = /^\d{4}-\d{2}-\d{2}$/;

/** All daily notes, newest first. Files not named YYYY-MM-DD.md are rejected at build. */
export async function getNotes(): Promise<Note[]> {
  const notes = await getCollection('notes');
  for (const n of notes) {
    if (!DAY.test(n.id)) throw new Error(`Daily note "${n.id}.md" must be named YYYY-MM-DD.md`);
  }
  return notes.sort((a, b) => b.id.localeCompare(a.id));
}

export async function getExperiments(): Promise<Experiment[]> {
  const all = await getCollection('experiments', (e) => !e.data.draft);
  return all.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf() || (b.data.order ?? 0) - (a.data.order ?? 0));
}

/** Experiment number: 1 = oldest. Stable as long as entries are only added going forward. */
export function expNumber(all: Experiment[], exp: Experiment): string {
  const oldestFirst = [...all].sort((a, b) => a.data.date.valueOf() - b.data.date.valueOf() || (a.data.order ?? 0) - (b.data.order ?? 0) || a.id.localeCompare(b.id));
  return String(oldestFirst.findIndex((e) => e.id === exp.id) + 1).padStart(3, '0');
}

export function tally(experiments: Experiment[]) {
  const t = { running: 0, worked: 0, mixed: 0, failed: 0 };
  for (const e of experiments) t[e.data.status]++;
  return t;
}

/** Brief shown in lists: the `summary` field, else the first line of the note, plain text. */
export function noteSummary(note: Note, max = 220): string {
  if (note.data.summary) return note.data.summary;
  const line = (note.body ?? '').split('\n').map((l) => l.trim()).find((l) => l && !l.startsWith('#')) ?? '';
  const text = line.replace(/^[-*\d.]+\s+/, '').replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/[*_`]/g, '');
  return text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text;
}

export const toDate = (day: string) => new Date(`${day}T00:00:00Z`);
export const toDay = (d: Date) => d.toISOString().slice(0, 10);

export function today(): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: SITE.timeZone }).format(new Date());
}

export function fmtDay(day: string | Date, opts: Intl.DateTimeFormatOptions = {}): string {
  const d = typeof day === 'string' ? toDate(day) : day;
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC', ...opts,
  }).format(d);
}

export const weekday = (day: string) =>
  new Intl.DateTimeFormat('en-GB', { weekday: 'short', timeZone: 'UTC' }).format(toDate(day));

export const wordCount = (body = '') => body.split(/\s+/).filter(Boolean).length;

/** Consecutive days logged, counting back from today (or yesterday if today is empty). */
export function streak(notes: Note[]): number {
  const days = new Set(notes.map((n) => n.id));
  const cursor = toDate(today());
  if (!days.has(toDay(cursor))) cursor.setUTCDate(cursor.getUTCDate() - 1);
  let count = 0;
  while (days.has(toDay(cursor))) {
    count++;
    cursor.setUTCDate(cursor.getUTCDate() - 1);
  }
  return count;
}

export interface Cell { day: string; level: 0 | 1 | 2 | 3; words: number; future: boolean }

/** Week columns (Mon..Sun) ending with the current week, for the activity grid. */
export function heatmap(notes: Note[], weeks = 52): Cell[][] {
  const words = new Map(notes.map((n) => [n.id, wordCount(n.body)]));
  const now = today();
  const start = toDate(now);
  const dow = (start.getUTCDay() + 6) % 7; // Monday = 0
  start.setUTCDate(start.getUTCDate() - dow - (weeks - 1) * 7);
  const cols: Cell[][] = [];
  for (let w = 0; w < weeks; w++) {
    const col: Cell[] = [];
    for (let d = 0; d < 7; d++) {
      const date = new Date(start);
      date.setUTCDate(start.getUTCDate() + w * 7 + d);
      const day = toDay(date);
      const n = words.get(day);
      const level = n === undefined ? 0 : n < 80 ? 1 : n < 250 ? 2 : 3;
      col.push({ day, level, words: n ?? 0, future: day > now });
    }
    cols.push(col);
  }
  return cols;
}

export function allTags(notes: Note[], experiments: Experiment[]): [string, number][] {
  const counts = new Map<string, number>();
  for (const t of [...notes, ...experiments].flatMap((e) => e.data.tags)) {
    counts.set(t, (counts.get(t) ?? 0) + 1);
  }
  return [...counts].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
}

export const STATUS: Record<Experiment['data']['status'], string> = {
  running: 'running',
  worked: 'worked',
  mixed: 'mixed',
  failed: 'failed',
};
