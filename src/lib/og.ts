import fs from 'node:fs';
import path from 'node:path';
import satori from 'satori';
import { Resvg } from '@resvg/resvg-js';

const W = 1200;
const H = 630;
const PAD = 72;
const C = { bg: '#1f2024', text: '#e6e4df', muted: '#9b9ea6', accent: '#6fd39b', line: '#35373d' };
const STATUS_COLOR: Record<string, string> = {
  running: '#e0b45c',
  worked: '#6fd39b',
  mixed: '#d8a06a',
  failed: '#e07a7a',
};

const fontDir = (pkg: string) => path.join(process.cwd(), 'node_modules/@fontsource', pkg, 'files');
let fontsCache: any[] | null = null;
function fonts() {
  if (!fontsCache) {
    const read = (pkg: string, f: string) => fs.readFileSync(path.join(fontDir(pkg), f));
    fontsCache = [
      { name: 'Plex Mono', data: read('ibm-plex-mono', 'ibm-plex-mono-latin-500-normal.woff'), weight: 500, style: 'normal' },
      { name: 'Source Serif', data: read('source-serif-4', 'source-serif-4-latin-600-normal.woff'), weight: 600, style: 'normal' },
      { name: 'Source Serif', data: read('source-serif-4', 'source-serif-4-latin-400-normal.woff'), weight: 400, style: 'normal' },
    ];
  }
  return fontsCache;
}

export interface CardInput {
  kicker: string;
  kickerColor?: string;
  /** Optional trailing part of the kicker, coloured separately (e.g. status). */
  kickerTail?: string;
  tailColor?: string;
  title: string;
  body?: string;
}

function truncate(s: string, max: number) {
  s = s.replace(/\s+/g, ' ').trim();
  if (s.length <= max) return s;
  return s.slice(0, max - 1).replace(/\s+\S*$/, '').replace(/[.,;:\s]+$/, '') + '…';
}

/** Pick the largest title size that fits in `maxLines` lines (estimated), truncating as a last resort. */
function fitTitle(title: string, maxLines: number) {
  const width = W - PAD * 2;
  const charW = 0.52; // average serif glyph width in em (conservative)
  for (const size of [80, 70, 62, 54, 48]) {
    const perLine = Math.floor(width / (size * charW));
    if (Math.ceil(title.length / perLine) <= maxLines - (size > 54 ? 0 : 0)) return { size, text: title };
  }
  const size = 48;
  const perLine = Math.floor(width / (size * charW));
  return { size, text: truncate(title, perLine * maxLines - 6) };
}

const el = (type: string, style: Record<string, any>, children?: any) => ({
  type,
  props: { style, ...(children !== undefined ? { children } : {}) },
});

export function cardTree(c: CardInput) {
  const maxLines = c.body ? 3 : 4;
  const { size, text } = fitTitle(c.title.replace(/\s+/g, ' ').trim(), maxLines);
  const body = c.body ? truncate(c.body, 180) : '';

  const kickerKids: any[] = [el('div', { color: c.kickerColor ?? C.muted }, c.kicker)];
  if (c.kickerTail) {
    kickerKids.push(el('div', { color: C.line, margin: '0 14px' }, '·'));
    kickerKids.push(el('div', { color: c.tailColor ?? C.accent }, c.kickerTail));
  }

  const main = [
    el('div', { display: 'flex', fontFamily: 'Plex Mono', fontWeight: 500, fontSize: 26, letterSpacing: 2, textTransform: 'uppercase' }, kickerKids),
    el('div', {
      display: 'flex', marginTop: 36, fontFamily: 'Source Serif', fontWeight: 600, fontSize: size,
      lineHeight: 1.12, color: C.text, letterSpacing: -1, lineClamp: maxLines,
    }, text),
  ];
  if (body) {
    main.push(el('div', {
      display: 'flex', marginTop: 28, fontFamily: 'Source Serif', fontWeight: 400, fontSize: 30,
      lineHeight: 1.35, color: C.muted, lineClamp: 3,
    }, body));
  }

  return el('div', {
    display: 'flex', flexDirection: 'column', justifyContent: 'space-between', width: W, height: H, boxSizing: 'border-box',
    background: C.bg, padding: `${PAD - 12}px ${PAD}px ${PAD - 20}px`,
    borderLeft: `8px solid ${C.accent}`,
  }, [
    el('div', { display: 'flex', flexDirection: 'column', width: W - PAD * 2 - 8 }, main),
    el('div', {
      display: 'flex', alignItems: 'center', width: W - PAD * 2 - 8, borderTop: `1px solid ${C.line}`, paddingTop: 26,
      fontFamily: 'Plex Mono', fontWeight: 500, fontSize: 26, color: C.muted,
    }, [
      el('div', { width: 14, height: 14, borderRadius: 7, background: C.accent, marginRight: 16 }),
      el('div', {}, 'llm.abhiramnj.com'),
    ]),
  ]);
}

export async function renderCard(c: CardInput): Promise<Uint8Array> {
  const svg = await satori(cardTree(c) as any, { width: W, height: H, fonts: fonts() as any });
  return new Resvg(svg, { fitTo: { mode: 'width', value: W } }).render().asPng();
}

export { STATUS_COLOR, C as OG_COLORS };
