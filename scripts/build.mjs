import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const locales = JSON.parse(readFileSync(join(root, 'scripts/locales.json'), 'utf8'));
const origin = 'https://ziontechgroup.com';
const base = '/feedback-loop-ai/';
const file = code => code === 'en' ? 'index.html' : 'index-' + locales[code].lang.toLowerCase() + '.html';
const route = code => base + (code === 'en' ? '' : file(code));
const escape = value => value.replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
const anchor = (href, label, attrs = '') => `<a href="${escape(href)}"${attrs}>${escape(label)}</a>`;
const hub = origin + '/zion-app-network/';
const source = 'https://github.com/Zion-support/feedback-loop-ai';
const related = {
  'voice-of-customer-hub':'Voice of Customer Hub', 'nps-insight-engine':'NPS Insight Engine',
  'knowledge-base-gen':'Knowledge Base Gen', 'support-sentiment-monitor':'Support Sentiment Monitor',
  'churn-signal-radar':'Churn Signal Radar', 'customer-health-scorer':'Customer Health Scorer',
  'upsell-signal-scout':'Upsell Signal Scout', 'support-copilot-ai':'Support Copilot AI',
};
const styles = `body{font-family:Inter,system-ui,Arial,sans-serif;margin:0;background:#0b1220;color:#e6edf7;line-height:1.6}
header{padding:32px 24px 24px;max-width:960px;margin:auto}
h1{font-size:2.2rem;margin:0 0 12px}.lead{font-size:1.15rem;color:#a8b8d0;max-width:760px}
main{max-width:960px;margin:auto;padding:0 24px}section{margin-bottom:16px}
.card{background:#121c30;border:1px solid #22304d;border-radius:12px;padding:24px}
a{color:#90c0ff}a:focus-visible{outline:3px solid #fff;outline-offset:3px}
.btn{display:inline-block;background:#2b6cb0;color:#fff;padding:12px 22px;border-radius:8px;text-decoration:none;font-weight:600;margin:8px 8px 0 0}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px;list-style:none;padding:0}
.grid li{background:#0f1830;border:1px solid #22304d;border-radius:8px;padding:12px}
.lang{display:flex;gap:12px;flex-wrap:wrap;margin-bottom:18px}.lang a[aria-current=page]{font-weight:700;text-decoration-thickness:3px}
table{border-collapse:collapse;width:100%}th,td{text-align:left;padding:.5rem;border-bottom:1px solid #51637f}
footer{max-width:960px;margin:auto;padding:24px;color:#a8b8d0;font-size:.9rem}
.skip{position:absolute;left:12px;top:-200px;background:#fff;color:#111;padding:8px}.skip:focus{top:12px}
@media(max-width:420px){.card{padding:14px}main{padding:0 12px}th,td{padding:.3rem}}`;

function render(code) {
  const d = locales[code]; const canonical = origin + route(code);
  const alternate = Object.keys(locales).map(c =>
    `<link rel="alternate" hreflang="${locales[c].lang}" href="${origin + route(c)}">`).join('\n');
  const nav = Object.keys(locales).map(c => anchor(route(c) + '#feedback-example', locales[c].language,
    ` lang="${locales[c].lang}" hreflang="${locales[c].lang}"${c === code ? ' aria-current="page"' : ''}`)).join(' ');
  const discovery = origin + (code === 'pt' ? '' : '/' + code) + '/discovery/#dq';
  const table = `<table><tbody>${d.labels.map((label, n) =>
    `<tr><th scope="row">${escape(label)}</th><td>${[12,3,9][n]}</td></tr>`).join('\n')}</tbody></table>`;
  return `<!DOCTYPE html>
<html lang="${d.lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escape(d.app)} | ${escape(d.title)} | Zion Tech Group</title>
<meta name="description" content="${escape(d.lead)}">
<link rel="canonical" href="${canonical}">
${alternate}
<link rel="alternate" hreflang="x-default" href="${origin + route('en')}">
<style>${styles}</style>
</head>
<body>
<a class="skip" href="#main">${escape(d.skip)}</a>
<header>
<nav class="lang" aria-label="${escape(d.switch)}">${nav}</nav>
<p>${anchor(origin + '/', 'Zion Tech Group')} / ${anchor(hub, d.network, ' hreflang="en"')} / ${escape(d.app)}</p>
<h1>${escape(d.app)} · ${escape(d.title)}</h1>
<p class="lead">${escape(d.lead)}</p>
${anchor(discovery, d.discovery, ` class="btn" hreflang="${d.lang}"`)}
${anchor(origin + '/en/plans/', d.plans, ' class="btn" hreflang="en"')}
<p>${anchor(origin + '/discovery/', d.legacy, ' hreflang="pt-BR"')}</p>
</header>
<main id="main" tabindex="-1">
<section class="card"><h2>${escape(d.questionsTitle)}</h2><ul class="grid">${d.questions.map(x => `<li>${escape(x)}</li>`).join('')}</ul></section>
<section class="card" aria-labelledby="feedback-example"><h2 id="feedback-example" tabindex="-1">${escape(d.example)}</h2>
<p>${escape(d.intro)}</p>
${table}
<p>${escape(d.decision)}</p></section>
<section class="card"><h2>${escape(d.related)}</h2><p>${escape(d.relatedIntro)}</p>
<ul class="grid">${Object.entries(related).map(([slug,label]) => `<li>${anchor(origin + '/' + slug + '/', label)}</li>`).join('')}</ul>
<p>${anchor(hub, d.back, ' hreflang="en"')} · ${anchor(source, d.source)}</p></section>
</main>
<footer>&copy; 2026 Zion Tech Group · ${anchor(origin + '/', d.home)}</footer>
</body>
</html>
`;
}

const check = process.argv.includes('--check');
for (const code of Object.keys(locales)) {
  const path = join(root, file(code)); const expected = render(code);
  if (check) {
    if (readFileSync(path, 'utf8') !== expected) throw new Error('Generated page differs: ' + file(code));
  } else writeFileSync(path, expected, 'utf8');
}
console.log('Verified/generated ' + Object.keys(locales).length + ' standalone language pages.');
