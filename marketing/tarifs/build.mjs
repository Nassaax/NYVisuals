// Flyer « Tarifs » : A4 en PDF (à envoyer aux prospects) + carré 1080 pour Instagram.
// Les prix viennent de config/studio.json (tarifs) : changer un prix là, puis relancer.
// Usage : node marketing/tarifs/build.mjs  → marketing/tarifs/out/
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const cfg = JSON.parse(fs.readFileSync(path.join(root, 'config/studio.json'), 'utf8'));
const { papier: P, nuit: N, accent: A } = cfg.couleurs;
const T = cfg.tarifs;
const out = path.join(root, 'marketing/tarifs/out');
fs.mkdirSync(out, { recursive: true });

const b64 = (f, type) => `data:${type};base64,` + fs.readFileSync(path.join(root, f)).toString('base64');
const font = (f) => b64('node_modules/' + f, 'font/woff2');
const svg = (f, cls, id) => fs.readFileSync(path.join(root, f), 'utf8').replace('<svg', `<svg class="${cls}"`).replace(/id="h"/g, `id="${id}"`).replace(/url\(#h\)/g, `url(#${id})`);
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;');
const eur = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' €';
const ig = '@' + cfg.contact.instagram;
const heb = T.abonnements.find((a) => a.obligatoire);
const suivi = T.abonnements.find((a) => !a.obligatoire);
const pro = T.formules.find((f) => f.conseil) || T.formules[0];

const ic = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const check = ic('<path d="m5 12.5 4.5 4.5L19 7.5"/>');
const lock = ic('<rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/>');
const igIco = ic('<rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.3" cy="6.7" r=".6" fill="currentColor"/>');

const css = `
@font-face{font-family:J;font-weight:800;src:url(${font('@fontsource/plus-jakarta-sans/files/plus-jakarta-sans-latin-800-normal.woff2')})}
@font-face{font-family:I;font-weight:400;src:url(${font('@fontsource/inter/files/inter-latin-400-normal.woff2')})}
@font-face{font-family:I;font-weight:600;src:url(${font('@fontsource/inter/files/inter-latin-600-normal.woff2')})}
@font-face{font-family:I;font-weight:700;src:url(${font('@fontsource/inter/files/inter-latin-700-normal.woff2')})}
*{box-sizing:border-box;margin:0;padding:0}
html,body{background:${P}}
body{width:var(--w);height:var(--h);color:${N};font-family:I;position:relative;overflow:hidden;-webkit-print-color-adjust:exact;print-color-adjust:exact}
ul{list-style:none}
.k{font:700 var(--k,11px)/1 I;letter-spacing:.14em;text-transform:uppercase;color:#B4361A}
.top{background:${N};color:${P};position:relative;overflow:hidden}
.top .ghost{position:absolute;opacity:.07}
.logo{display:block;height:auto}
h1{font:800 var(--h1)/.95 J;letter-spacing:-.05em}
h1 em{font-style:normal;color:${A}}
.step{display:flex;align-items:baseline;gap:10px;font:800 var(--st)/1 J;letter-spacing:-.04em}
.step span{font:700 var(--k,11px)/1 I;letter-spacing:.12em;color:#B4361A}
.plans{display:grid;grid-template-columns:repeat(3,1fr);gap:var(--g)}
.plan{background:#fff;border:1px solid rgba(11,19,36,.12);border-radius:var(--r);padding:var(--pp);display:flex;flex-direction:column;gap:var(--pg);position:relative}
.plan.best{background:${N};color:${P};border-color:${N}}
.badge{position:absolute;top:-.9em;left:var(--pp);background:${A};color:${N};font:700 var(--bd)/1 I;padding:.45em .8em;border-radius:99px}
.plan h3{font:800 var(--ph)/1 J;letter-spacing:-.04em}
.plan .ph{color:#5b6475;font-size:var(--sm);line-height:1.35}
.plan.best .ph,.plan.best .u{color:#a9b0bf}
.price{font:800 var(--pr)/1 J;letter-spacing:-.04em;padding:var(--pg) 0;border-block:1px solid rgba(11,19,36,.12)}
.plan.best .price{border-color:rgba(245,243,238,.16)}
.price .from{display:block;font:700 calc(var(--k,11px) * .9)/1 I;letter-spacing:.12em;text-transform:uppercase;margin-bottom:.5em;color:inherit;opacity:.75}
.price .u{display:block;font:400 var(--xs)/1.2 I;letter-spacing:0;color:#5b6475;margin-top:.45em}
.plan li,.sub li{display:flex;gap:.5em;align-items:flex-start;font:400 var(--sm)/1.3 I}
.plan ul{display:grid;gap:var(--lg)}
.plan li svg,.sub li svg{width:1.15em;height:1.15em;flex:none;color:${A};margin-top:.05em}
.subs{display:grid;gap:var(--g)}
.sub{display:grid;grid-template-columns:auto 1fr auto;gap:0 var(--g);align-items:start;padding:var(--pp);border-radius:var(--r);background:#fff;border:1px solid rgba(11,19,36,.12)}
.sub .ico{width:var(--ic);height:var(--ic);border-radius:50%;display:grid;place-items:center;background:#FFEDE6;color:#B4361A}
.sub .ico svg{width:52%;height:52%}
.sub h4{font:800 var(--sh)/1.15 J;letter-spacing:-.03em;margin:.35em 0 .3em}
.sub p.t{font:400 var(--sm)/1.35 I;color:#5b6475}
.sub ul{display:grid;gap:.35em;margin-top:.6em}
.sub .pr{font:800 var(--sp)/1 J;letter-spacing:-.03em;text-align:right;white-space:nowrap}
.sub .pr small{display:block;font:400 var(--xs)/1 I;color:#5b6475;margin-top:.4em;letter-spacing:0}
.sub.must{background:${N};color:${P};border:2px solid ${A}}
.sub.must .ico{background:${A};color:${N}}
.sub.must .k{color:${A}}
.sub.must p.t,.sub.must .pr small{color:#a9b0bf}
.must-tag{display:inline-flex;align-items:center;gap:.4em}
.ex{border-radius:var(--r);border:1.5px dashed rgba(11,19,36,.3);padding:var(--pp);display:flex;justify-content:space-between;align-items:center;gap:var(--g)}
.ex .ext{margin-top:.5em;font:400 var(--sm)/1.4 I}
.ex b{font:800 var(--sp)/1 J;letter-spacing:-.03em}
.supp{display:flex;flex-wrap:wrap;align-items:center;gap:.6em 1em}
.supp ul{display:flex;flex-wrap:wrap;gap:.45em}
.supp li{padding:.45em .9em;border-radius:99px;background:#FFEDE6;color:#B4361A;font:600 var(--sm)/1 I}
.supp .sn{font:400 var(--sm)/1 I;color:#5b6475}
.foot{background:${N};color:${P};display:flex;align-items:center;justify-content:space-between}
.foot .c{display:flex;align-items:center;gap:.5em;font:700 var(--fc)/1 I}
.foot .c svg{width:1.3em;height:1.3em;color:${A}}
.foot small{display:block;font:400 var(--xs)/1.35 I;color:#a9b0bf;margin-top:.5em;text-align:right}
`;

const planCards = (opts = {}) => `<div class="plans">${T.formules.map((f) => `<article class="plan${f.conseil ? ' best' : ''}">${f.conseil ? '<span class="badge">Mon conseil</span>' : ''}
  <div><h3>${esc(f.nom)}</h3>${opts.phrase === false ? '' : `<p class="ph" style="margin-top:.4em">${esc(f.phrase)}</p>`}</div>
  <p class="price">${f.aPartirDe ? '<span class="from">À partir de</span>' : ''}${eur(f.prix)}${opts.unit === false ? '' : '<span class="u">Paiement unique pour la création</span>'}</p>
  <ul>${(opts.items ? f.items.slice(0, opts.items) : f.items).map((t) => `<li>${check}<span>${esc(t)}</span></li>`).join('')}</ul>
</article>`).join('')}</div>`;

const subCards = (opts = {}) => `<div class="subs">${T.abonnements.map((a) => `<article class="sub${a.obligatoire ? ' must' : ''}">
  <span class="ico">${a.obligatoire ? lock : check}</span>
  <div><p class="k">${a.obligatoire ? 'Obligatoire' : 'Conseillé'}</p><h4>${esc(a.nom)}</h4>${opts.texte === false || (opts.texteSiPoints === false && a.points) ? '' : `<p class="t">${esc(a.texte)}</p>`}${a.points && opts.points !== false ? `<ul>${a.points.map((t) => `<li>${check}<span>${esc(t)}</span></li>`).join('')}</ul>` : ''}</div>
  <p class="pr">${eur(a.prix)}<small>par an</small></p>
</article>`).join('')}</div>`;

const startPro = pro.prix + heb.prix + suivi.prix;
const yearPro = heb.prix + suivi.prix;

const example = () => `<div class="ex"><div><p class="k">Exemple</p><p class="ext">${esc(pro.nom)} (${eur(pro.prix)}) + hébergement (${eur(heb.prix)}/an) + suivi (${eur(suivi.prix)}/an)</p></div>
    <div style="display:flex;gap:1.6em;text-align:right"><div><p class="k" style="color:#5b6475">Au départ</p><b style="display:block;margin-top:.35em">${eur(startPro)}</b></div><div><p class="k" style="color:#5b6475">Puis par an</p><b style="display:block;margin-top:.35em">${eur(yearPro)}</b></div></div></div>`;

const S = T.supplements;
const supp = () => `<div class="supp"><p class="k">${esc(S.titre)}</p><ul>${S.items.map((t) => `<li>${esc(t)}</li>`).join('')}</ul><p class="sn">${esc(S.note)}</p></div>`;

const formats = {
  a4: {
    w: 794, h: 1123, pdf: true,
    vars: '--h1:40px;--st:20px;--g:10px;--r:14px;--pp:14px;--pg:8px;--lg:4px;--ph:20px;--pr:28px;--sm:10.8px;--xs:10px;--bd:10px;--sh:15px;--sp:22px;--ic:36px;--fc:15px',
    body: `
<header class="top" style="padding:26px 44px 20px">
  ${svg('logo/final/symbole-fonce.svg', 'ghost', 'g1').replace('class="ghost"', 'class="ghost" style="right:-40px;top:-30px;width:260px"')}
  ${svg('logo/final/logo-horizontal-fonce.svg', 'logo', 'l1').replace('class="logo"', 'class="logo" style="width:190px"')}
  <h1 style="margin-top:20px">Des prix clairs,<br><em>dès le départ.</em></h1>
  <p style="margin-top:10px;font-size:12.5px;color:#a9b0bf;max-width:620px;line-height:1.45">Logo, site web et visuels pour entrepreneurs, indépendants et startups. Trois formules pour votre site, puis un abonnement annuel pour qu’il reste en ligne.</p>
</header>
<main style="padding:18px 44px 0;display:grid;gap:11px">
  <section><h2 class="step" style="margin-bottom:18px"><span>01</span>Votre site</h2>${planCards()}</section>
  <section><h2 class="step" style="margin-bottom:10px"><span>02</span>Les abonnements</h2>${subCards({ texteSiPoints: false })}</section>
  ${example()}
  ${supp()}
</main>
<footer class="foot" style="position:absolute;left:0;right:0;bottom:0;height:62px;padding:0 44px">
  <div class="c">${igIco}${esc(ig)}</div>
  <div><small style="font-size:13px">${esc(cfg.zone)}</small></div>
</footer>`,
  },
  carre: {
    w: 1080, h: 1080,
    vars: '--k:15px;--h1:62px;--st:30px;--g:14px;--r:24px;--pp:20px;--pg:10px;--lg:8px;--ph:30px;--pr:42px;--sm:17px;--xs:14px;--bd:14px;--sh:21px;--sp:32px;--ic:50px;--fc:26px',
    body: `
<header class="top" style="padding:38px 56px 30px">
  ${svg('logo/final/symbole-fonce.svg', 'ghost', 'g2').replace('class="ghost"', 'class="ghost" style="right:-60px;top:-40px;width:360px"')}
  ${svg('logo/final/logo-horizontal-fonce.svg', 'logo', 'l2').replace('class="logo"', 'class="logo" style="width:250px"')}
  <h1 style="margin-top:26px">Des prix clairs, <em>dès le départ.</em></h1>
</header>
<main style="padding:36px 56px 0;display:grid;gap:18px">
  ${planCards({ phrase: false, unit: false, items: 3 })}
  ${subCards({ texte: false, points: false })}
  ${example()}
  ${supp()}
</main>
<footer class="foot" style="position:absolute;left:0;right:0;bottom:0;height:96px;padding:0 56px">
  <div class="c">${igIco}${esc(ig)}</div>
  <div><small style="font-size:16px">Création : paiement unique · Abonnements : par an</small></div>
</footer>`,
  },
};

const req = createRequire(import.meta.url);
const { chromium } = req(req.resolve('playwright', { paths: [root, '/opt/node-tools/node_modules'] }));
const browser = await chromium.launch();
for (const [name, f] of Object.entries(formats)) {
  const page = await browser.newPage({ viewport: { width: f.w, height: f.h }, deviceScaleFactor: 2 });
  const html = `<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>Tarifs ${esc(cfg.nom)}</title><style>@page{size:A4;margin:0}:root{--w:${f.w}px;--h:${f.h}px;${f.vars}}${css}</style></head><body>${f.body}</body></html>`;
  await page.setContent(html, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  const over = await page.evaluate(() => { const m = document.querySelector('main').getBoundingClientRect(); const ft = document.querySelector('.foot').getBoundingClientRect(); return Math.round(m.bottom - ft.top); });
  if (over > -8) console.warn(`ATTENTION ${name} : le contenu touche le pied de page (${over}px)`);
  await page.screenshot({ path: path.join(out, `tarifs-${name}.png`) });
  if (f.pdf) await page.pdf({ path: path.join(out, `tarifs-${name}.pdf`), format: 'A4', printBackground: true, pageRanges: '1' });
  else await page.screenshot({ path: path.join(out, `tarifs-${name}.jpg`), type: 'jpeg', quality: 92 });
  await page.close();
  console.log(`OK : marketing/tarifs/out/tarifs-${name}${f.pdf ? '.pdf + .png' : '.png + .jpg'}`);
}
await browser.close();
