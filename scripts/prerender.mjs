// Build ke baad har page ka alag HTML aur poora sitemap banata hai
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { createServer } from 'vite';

const SITE = (process.env.SITE_URL || 'https://apna-mart-daska.vercel.app').replace(/\/$/, '');
const server = await createServer({ server: { middlewareMode: true }, appType: 'custom' });
const { PRODUCTS } = await server.ssrLoadModule('/src/data/products.ts');
const { BLOGS } = await server.ssrLoadModule('/src/data/blogs.ts');
await (await server.ssrLoadModule('/src/data/sheet.ts')).loadSheet();
const { FAQS } = await server.ssrLoadModule('/src/data/faqs.ts');
await server.close();

const base = readFileSync('dist/index.html', 'utf8');
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const link = (path, text) => `<li><a href="${path}">${esc(text)}</a></li>`;
const productPath = (p) => `/product/${encodeURIComponent(p.id)}`;
const urls = [];

// Title 60 characters tak (Bing/Google lamba title kaat dete hain)
function shortTitle(name) {
  for (const t of [`${name} Price in Daska | Apna Daska Mart`, `${name} Price in Daska`, `${name} | Daska`]) {
    if (t.length <= 60) return t;
  }
  return name.length <= 60 ? name : name.slice(0, 60).replace(/\s+\S*$/, '');
}

// Site load hone tak visitor ko saada text ke bajaye loading screen
const splash = '<div id="splash" style="position:fixed;inset:0;z-index:99;display:flex;align-items:center;justify-content:center;background:#0c0b09;color:#d4af37;font:700 24px system-ui,sans-serif">Apna Daska Mart…</div><noscript><style>#splash{display:none!important}</style></noscript>';

function page(path, title, desc, body, schema) {
  const head = `<link rel="canonical" href="${SITE}${path}" />` +
    (schema ? `<script type="application/ld+json">${JSON.stringify(schema).replace(/</g, '\\u003c')}</script>` : '');
  const html = base
    .replace(/<title>.*?<\/title>/s, () => `<title>${esc(title)}</title>`)
    .replace(/(<meta name="description" content=")[^"]*/, (_, a) => a + esc(desc))
    .replace('</head>', () => head + '</head>')
    .replace('<div id="root"></div>', () => `<div id="root">${splash}${body}</div>`);
  const dir = 'dist' + decodeURIComponent(path === '/' ? '' : path);
  mkdirSync(dir, { recursive: true });
  writeFileSync(`${dir}/index.html`, html);
  urls.push(SITE + path);
}

const list = PRODUCTS.map((p) => link(productPath(p), `${p.name} - Rs ${p.price}`)).join('');
page('/', 'Apna Daska Mart | Snacks, Chocolates & Grocery in Daska',
  'Imported aur local snacks, chocolates aur grocery, Daska. WhatsApp par order karein.',
  `<h1>Apna Daska Mart</h1><p>Snacks, chocolates aur grocery in Daska. WhatsApp: +92 305 6241497</p><ul>${[...new Set(PRODUCTS.map((p) => p.category))].map((c) => link('/category/' + c.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''), c)).join('')}</ul><ul>${list}</ul>`,
  { '@context': 'https://schema.org', '@type': 'GroceryStore', name: 'Apna Daska Mart', url: SITE, telephone: '+923056241497',
    address: { '@type': 'PostalAddress', addressLocality: 'Daska', addressRegion: 'Punjab', addressCountry: 'PK' } });

const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const cats = [...new Set(PRODUCTS.map((p) => p.category))];
for (const c of cats) {
  const items = PRODUCTS.filter((p) => p.category === c);
  page(`/category/${slug(c)}`, `${c} in Daska | Apna Daska Mart`,
    `${c} online order karein: ${items.length} items, Daska mein ghar tak delivery, cash on delivery.`,
    `<h1>${esc(c)} in Daska</h1><ul>${items.map((p) => link(productPath(p), `${p.name} - Rs ${p.price}`)).join('')}</ul>`);
}

for (const p of PRODUCTS) {
  page(productPath(p), shortTitle(p.name),
    `${p.name}: Rs ${p.price}. ${p.tagline}. Apna Daska Mart, Daska.`,
    `<h1>${esc(p.name)}</h1><p>${esc(p.tagline)}</p><p>Price: Rs ${p.price}</p><a href="/">All products</a>`,
    { '@context': 'https://schema.org', '@type': 'Product', name: p.name, description: p.tagline,
      image: new URL(p.image, SITE).href,
      offers: { '@type': 'Offer', priceCurrency: 'PKR', price: p.price, availability: 'https://schema.org/InStock' } });
}

for (const b of BLOGS) {
  page(`/blog/${b.slug}`, `${b.title} | Apna Daska Mart`, b.excerpt, `<h1>${esc(b.title)}</h1>${b.content}`);
}
page('/blog', 'Blog | Apna Daska Mart', 'Snacks aur grocery ke bare mein articles.',
  `<h1>Blog</h1><ul>${BLOGS.map((b) => link('/blog/' + b.slug, b.title)).join('')}</ul>`);
for (const [path, name] of [['/about', 'About Us'], ['/contact', 'Contact']]) {
  page(path, `${name} | Apna Daska Mart`, `${name} - Apna Daska Mart, Daska.`,
    `<h1>${name}</h1><p>Apna Daska Mart, Daska. WhatsApp: +92 305 6241497</p>`);
}

page('/faq', 'Delivery aur order ke sawal | Apna Daska Mart', 'Daska mein delivery charges, waqt, cash on delivery aur courier ke sawalon ke jawab.',
  `<h1>Aam sawal</h1>${FAQS.map((f) => `<h2>${esc(f.q)}</h2><p>${esc(f.a)}</p>`).join('')}`,
  { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: FAQS.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) });

writeFileSync('dist/sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  urls.map((u) => `<url><loc>${u}</loc></url>`).join('\n') + '\n</urlset>\n');
writeFileSync('dist/robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);
writeFileSync('dist/llms.txt', `# Apna Daska Mart\n\n> Snacks, chocolates and grocery store in Daska, Pakistan. WhatsApp orders: +92 305 6241497\n\n## Products\n` +
  PRODUCTS.map((p) => `- [${p.name}](${SITE}${productPath(p)}): Rs ${p.price}`).join('\n') + '\n');
console.log(`${urls.length} pages ready`);
