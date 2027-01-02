import { PRODUCTS, type Product, type Category } from './products';

// Products Google Sheet se aate hain. Sheet na khule to products.ts wali list chalti hai.
const URL_CSV = 'https://docs.google.com/spreadsheets/d/19sDyxFCyRDIPmkQt6XOwVA_Vi6dAevjUmLBYsaaAsmM/gviz/tq?tqx=out:csv&headers=1';

function parseCsv(text: string): string[][] {
  const rows: string[][] = [[]];
  let cell = '', quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c !== '"') cell += c;
      else if (text[i + 1] === '"') { cell += '"'; i++; }
      else quoted = false;
    } else if (c === '"') quoted = true;
    else if (c === ',') { rows[rows.length - 1].push(cell); cell = ''; }
    else if (c === '\n') { rows[rows.length - 1].push(cell); cell = ''; rows.push([]); }
    else if (c !== '\r') cell += c;
  }
  rows[rows.length - 1].push(cell);
  return rows;
}

export async function loadSheet() {
  try {
    const res = await fetch(URL_CSV, { signal: AbortSignal.timeout(5000) });
    if (!res.ok) return;
    const [head, ...rows] = parseCsv(await res.text());
    const keys = head.map((h) => h.replace('\ufeff', '').trim().toLowerCase());
    const old = new Map(PRODUCTS.map((p) => [p.id, p]));
    const next: Product[] = [];
    for (const row of rows) {
      const r: Record<string, string> = {};
      keys.forEach((k, i) => { r[k] = (row[i] ?? '').trim(); });
      const price = Number(r.price?.replace(/[^\d.]/g, ''));
      if (!r.id || !r.name || !price || r.in_stock?.toLowerCase() === 'no') continue;
      const base = old.get(r.id) ?? { rating: 0, reviews: 0, gradient: 'from-cocoa-800 to-cocoa-900' };
      next.push({ ...base, id: r.id, name: r.name, price, category: r.category as Category, tagline: r.tagline ?? '', image: r.image ?? '', ...{ weight_g: r.weight_g } });
    }
    if (next.length) PRODUCTS.splice(0, PRODUCTS.length, ...next);
  } catch {
    // sheet na mile to purani list
  }
}
