// Builds crawlable SEO pages for byzlo.com from live public data.
//   /ad/<title-slug>-<id8>.html      one page per live ad (JSON-LD Product/Offer)
//   /in/<city>/index.html            all ads in a city
//   /in/<city>/<category>/index.html ads in a city + top-level category
//   /c/<category>/index.html         a category across India
//   /sitemap.xml, /robots.txt
// Uses only the public (anon) API — the same data the website shows.
// Run: node tools/build-seo.mjs   (GitHub Action runs it every 6 hours)
import { mkdir, writeFile, rm } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SITE = 'https://byzlo.com';
const API = 'https://yxrpeqeehwaztwdxxumg.supabase.co/rest/v1';
const KEY =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inl4cnBlcWVlaHdhenR3ZHh4dW1nIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODAyODM0NTUsImV4cCI6MjA5NTg1OTQ1NX0.NVcGpYjVoJmmD9paZmRbCKMLBd6R8I8VCS6QE0SFdDM';
const PLAY = 'https://play.google.com/store/apps/details?id=com.abhaykumar.soko';
const APPSTORE = 'https://apps.apple.com/app/id6788152276';

async function api(path) {
  const out = [];
  for (let from = 0; ; from += 1000) {
    const r = await fetch(`${API}/${path}`, {
      headers: { apikey: KEY, Authorization: `Bearer ${KEY}`, Range: `${from}-${from + 999}` },
    });
    if (!r.ok) throw new Error(`${path}: ${r.status} ${await r.text()}`);
    const rows = await r.json();
    out.push(...rows);
    if (rows.length < 1000) return out;
  }
}

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const slug = (s) =>
  String(s ?? '')
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\d{6,}/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
const inr = (n) => (n == null || Number(n) === 0 ? 'Free / on request' : '₹' + Number(n).toLocaleString('en-IN'));
const cityName = (c) => String(c ?? '').trim().replace(/\s+/g, ' ').replace(/\b\w/g, (m) => m.toUpperCase());
const clip = (s, n) => {
  const t = String(s ?? '').replace(/\s+/g, ' ').trim();
  return t.length > n ? t.slice(0, n - 1).trimEnd() + '…' : t;
};

const CSS = `*{box-sizing:border-box}body{margin:0;font:15px/1.5 Inter,system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#0f172a;background:#f5f7fb}
a{color:#1b6ef3;text-decoration:none}.wrap{max-width:1100px;margin:0 auto;padding:0 16px}
header{background:#fff;border-bottom:1px solid #e6e9f0}header .wrap{display:flex;align-items:center;gap:12px;height:60px}
.logo{display:flex;align-items:center;gap:8px;font-weight:800;font-size:20px;color:#0f172a}.logo i{display:grid;place-items:center;width:32px;height:32px;border-radius:9px;background:#1b6ef3;color:#fff;font-style:normal}
.sp{flex:1}.btn{display:inline-block;background:#1b6ef3;color:#fff;border-radius:10px;padding:9px 14px;font-weight:700}
.crumbs{font-size:13px;color:#64748b;margin:16px 0 4px}.crumbs a{color:#64748b}
h1{font-size:24px;margin:4px 0 6px}.sub{color:#64748b;margin:0 0 16px}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:14px}
.card{background:#fff;border:1px solid #e6e9f0;border-radius:14px;overflow:hidden;color:inherit}.card img{width:100%;aspect-ratio:4/3;object-fit:cover;background:#eef1f6;display:block}
.card div{padding:10px 12px}.card b{display:block;font-size:17px}.card span{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.card small{color:#64748b}
.chips{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 18px}.chips a{background:#fff;border:1px solid #e6e9f0;border-radius:99px;padding:6px 12px;color:#0f172a;font-size:14px}
.ad{display:grid;grid-template-columns:1.4fr 1fr;gap:20px}.ad .ph{display:grid;gap:8px}.ad .ph img{width:100%;border-radius:14px;background:#eef1f6}
.box{background:#fff;border:1px solid #e6e9f0;border-radius:14px;padding:16px;margin-bottom:14px}.price{font-size:28px;font-weight:800}
.desc{white-space:pre-line}.specs{display:grid;grid-template-columns:auto 1fr;gap:4px 14px;font-size:14px}.specs dt{color:#64748b}
.cta{display:flex;flex-wrap:wrap;gap:8px}.cta a{flex:1;text-align:center}.cta .ghost{background:#eef4ff;color:#1b6ef3}
.safe{font-size:13px;color:#475569}footer{margin:40px 0 0;padding:20px 0;border-top:1px solid #e6e9f0;font-size:13px;color:#64748b;background:#fff}
footer a{color:#64748b;margin-right:12px}@media(max-width:800px){.ad{grid-template-columns:1fr}}`;

function page({ title, desc, path, body, jsonld, image }) {
  const url = SITE + path;
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="${esc(desc)}"><link rel="canonical" href="${url}">
<meta property="og:type" content="website"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${url}">${image ? `<meta property="og:image" content="${esc(image)}">` : ''}
<link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'><rect width='64' height='64' rx='14' fill='%231b6ef3'/><text x='32' y='45' font-size='38' font-family='Arial' font-weight='900' fill='white' text-anchor='middle'>B</text></svg>">
<style>${CSS}</style>${jsonld ? `<script type="application/ld+json">${JSON.stringify(jsonld).replace(/</g, '\\u003c')}</script>` : ''}</head>
<body><header><div class="wrap"><a class="logo" href="/"><i>B</i>Byzlo</a><span class="sp"></span><a class="btn" href="/#/post">Post an ad</a></div></header>
<main class="wrap">${body}</main>
<footer><div class="wrap"><a href="/">Byzlo home</a><a href="/about">About</a><a href="/business">For business</a><a href="/terms">Terms</a><a href="/privacy">Privacy</a><a href="/contact">Contact</a><br>Byzlo — buy and sell nearby across India. Free to post.<br>Byzlo is a brand of <b>SEVEN KEYS</b> (Proprietor: Abhay Kumar), 8/331 Sirchand Nawada, Jamui, Bihar 811307. Udyam: UDYAM-BR-14-0035549. Contact: <a href="mailto:sairam.abhay1@gmail.com">sairam.abhay1@gmail.com</a></div></footer></body></html>`;
}

const photoOf = (l) => (l.listing_photos ?? []).filter((p) => p.media_type !== 'video').sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0))[0]?.url;
const card = (l) =>
  `<a class="card" href="${l._path}">${photoOf(l) ? `<img loading="lazy" src="${esc(photoOf(l))}" alt="${esc(l.title)}">` : '<img alt="">'}<div><b>${esc(inr(l.price))}</b><span>${esc(l.title)}</span><small>${esc([l.locality, cityName(l.city)].filter(Boolean).join(', '))}</small></div></a>`;

async function main() {
  const [cats, listings] = await Promise.all([
    api('categories?select=id,slug,name,hi,parent_id'),
    api(
      'listings?select=id,title,description,price,city,locality,area,category_id,created_at,specs,listing_photos(url,sort_order,media_type)&status=eq.active&review_status=in.(approved,auto_approved)&order=created_at.desc',
    ),
  ]);
  const byId = new Map(cats.map((c) => [c.id, c]));
  const rootOf = (id) => {
    let c = byId.get(id);
    for (let i = 0; c && c.parent_id && i < 10; i++) c = byId.get(c.parent_id);
    return c;
  };

  for (const dir of ['ad', 'in', 'c']) await rm(join(ROOT, dir), { recursive: true, force: true });
  const write = async (rel, html) => {
    const f = join(ROOT, rel);
    await mkdir(dirname(f), { recursive: true });
    await writeFile(f, html);
  };
  const urls = [];
  const today = new Date().toISOString().slice(0, 10);

  for (const l of listings) {
    l._root = rootOf(l.category_id);
    l._cat = byId.get(l.category_id);
    l._city = slug(l.city);
    l._path = `/ad/${slug(l.title) || 'ad'}-${l.id.slice(0, 8)}.html`;
  }

  // ---- ad pages
  for (const l of listings) {
    const photos = (l.listing_photos ?? []).filter((p) => p.media_type !== 'video').sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));
    const where = [l.locality, cityName(l.city)].filter(Boolean).join(', ');
    const catName = l._cat?.name ?? 'Ads';
    const specs = l.specs && typeof l.specs === 'object' ? Object.entries(l.specs).filter(([, v]) => v != null && v !== '' && typeof v !== 'object').slice(0, 12) : [];
    const crumbs = [`<a href="/">Byzlo</a>`];
    if (l._root) crumbs.push(`<a href="/c/${l._root.slug}/">${esc(l._root.name)}</a>`);
    if (l._city && l._root) crumbs.push(`<a href="/in/${l._city}/${l._root.slug}/">${esc(l._root.name)} in ${esc(cityName(l.city))}</a>`);
    const body = `<div class="crumbs">${crumbs.join(' › ')}</div>
<div class="ad"><div class="ph">${photos.slice(0, 6).map((p, i) => `<img ${i ? 'loading="lazy" ' : ''}src="${esc(p.url)}" alt="${esc(l.title)} photo ${i + 1}">`).join('') || ''}</div>
<div><div class="box"><h1>${esc(l.title)}</h1><div class="price">${esc(inr(l.price))}</div><p class="sub">${esc(where)} · ${esc(catName)} · posted ${new Date(l.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
<div class="cta"><a class="btn" href="/#/ad/${l.id}">Chat with seller</a><a class="btn ghost" href="${PLAY}">Get the app</a></div></div>
${l.description ? `<div class="box"><h2 style="margin-top:0;font-size:17px">Description</h2><div class="desc">${esc(clip(l.description, 3000))}</div></div>` : ''}
${specs.length ? `<div class="box"><dl class="specs">${specs.map(([k, v]) => `<dt>${esc(k.replace(/_/g, ' '))}</dt><dd style="margin:0">${esc(v)}</dd>`).join('')}</dl></div>` : ''}
<div class="box safe"><b>Stay safe:</b> meet in a public place, check the item before paying, and never share an OTP or scan a QR code to "receive" money. Byzlo never collects payment for items — pay the seller directly after you see the item.</div></div></div>`;
    const jsonld = {
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: l.title,
      description: clip(l.description || l.title, 500),
      image: photos.slice(0, 6).map((p) => p.url),
      category: catName,
      offers: {
        '@type': 'Offer',
        priceCurrency: 'INR',
        price: Number(l.price) || 0,
        availability: 'https://schema.org/InStock',
        itemCondition: 'https://schema.org/UsedCondition',
        url: SITE + l._path,
        areaServed: cityName(l.city) || 'India',
      },
    };
    await write(l._path.slice(1), page({
      title: `${clip(l.title, 60)} — ${inr(l.price)}${where ? ' in ' + where : ''} | Byzlo`,
      desc: clip(`${l.title} for ${inr(l.price)}${where ? ' in ' + where : ''}. ${l.description ?? ''}`, 155),
      path: l._path,
      body,
      jsonld,
      image: photos[0]?.url,
    }));
    urls.push([l._path, (l.created_at || '').slice(0, 10)]);
  }

  const listPage = async (path, h1, sub, rows, chips, crumbs) => {
    const body = `<div class="crumbs">${crumbs}</div><h1>${esc(h1)}</h1><p class="sub">${esc(sub)}</p>${chips ? `<div class="chips">${chips}</div>` : ''}<div class="grid">${rows.slice(0, 120).map(card).join('')}</div>
<div class="box" style="margin-top:20px"><b>Sell on Byzlo for free.</b> Post your ad in a minute — add a photo and AI fills in the rest. <a href="/#/post">Post an ad</a> · <a href="${PLAY}">Android app</a> · <a href="${APPSTORE}">iPhone app</a></div>`;
    await write((path.endsWith('/') ? path + 'index.html' : path).slice(1), page({
      title: `${h1} | Byzlo`,
      desc: clip(`${sub} Browse ${rows.length} ads on Byzlo — free classifieds in India.`, 155),
      path,
      body,
      image: rows.map(photoOf).find(Boolean),
      jsonld: {
        '@context': 'https://schema.org',
        '@type': 'ItemList',
        itemListElement: rows.slice(0, 30).map((l, i) => ({ '@type': 'ListItem', position: i + 1, url: SITE + l._path, name: l.title })),
      },
    }));
    urls.push([path, today]);
  };

  // ---- city pages
  const cities = new Map();
  for (const l of listings) if (l._city) (cities.get(l._city) ?? cities.set(l._city, []).get(l._city)).push(l);
  for (const [cs, rows] of cities) {
    const cn = cityName(rows[0].city);
    const byRoot = new Map();
    for (const l of rows) if (l._root) (byRoot.get(l._root.slug) ?? byRoot.set(l._root.slug, []).get(l._root.slug)).push(l);
    const chips = [...byRoot].sort((a, b) => b[1].length - a[1].length).map(([rs, r]) => `<a href="/in/${cs}/${rs}/">${esc(r[0]._root.name)} (${r.length})</a>`).join('');
    await listPage(`/in/${cs}/`, `Buy & sell in ${cn}`, `Used and new items, vehicles, property, jobs and services in ${cn}.`, rows, chips, `<a href="/">Byzlo</a> › ${esc(cn)}`);
    for (const [rs, r] of byRoot) {
      const name = r[0]._root.name;
      await listPage(`/in/${cs}/${rs}/`, `${name} in ${cn}`, `${name} for sale and rent in ${cn}, from local sellers.`, r, '', `<a href="/">Byzlo</a> › <a href="/in/${cs}/">${esc(cn)}</a> › ${esc(name)}`);
    }
  }

  // ---- category pages (India)
  const roots = new Map();
  for (const l of listings) if (l._root) (roots.get(l._root.slug) ?? roots.set(l._root.slug, []).get(l._root.slug)).push(l);
  for (const [rs, rows] of roots) {
    const name = rows[0]._root.name;
    const cityChips = [...new Set(rows.map((l) => l._city).filter(Boolean))].map((cs) => `<a href="/in/${cs}/${rs}/">${esc(cityName(rows.find((l) => l._city === cs).city))}</a>`).join('');
    await listPage(`/c/${rs}/`, `${name} — buy & sell in India`, `${name} from sellers across India. Pick your city:`, rows, cityChips, `<a href="/">Byzlo</a> › ${esc(name)}`);
  }

  // ---- sitemap + robots
  const staticPages = ['/', '/about', '/business', '/terms', '/privacy', '/contact', '/refund', '/shipping'];
  const sm = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${[...staticPages.map((p) => [p, today]), ...urls]
    .map(([p, d]) => `<url><loc>${SITE}${p}</loc>${d ? `<lastmod>${d}</lastmod>` : ''}</url>`)
    .join('\n')}\n</urlset>\n`;
  await writeFile(join(ROOT, 'sitemap.xml'), sm);
  await writeFile(join(ROOT, 'robots.txt'), `User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /test/\nSitemap: ${SITE}/sitemap.xml\n`);
  console.log(`ads ${listings.length}, cities ${cities.size}, categories ${roots.size}, urls ${urls.length + staticPages.length}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
