const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { test } = require('node:test');
const root = join(__dirname, '..');
const locales = require('../scripts/locales.json');
const origin = 'https://ziontechgroup.com';
const base = '/feedback-loop-ai/';
const files = { en: 'index.html', pt: 'index-pt-br.html', es: 'index-es.html', fr: 'index-fr.html', de: 'index-de.html' };
const routes = Object.fromEntries(Object.entries(files).map(([c,f]) => [c,base + (c === 'en' ? '' : f)]));
const originalLinks = [
  'https://github.com/Zion-support/feedback-loop-ai', 'https://ziontechgroup.com/',
  'https://ziontechgroup.com/churn-signal-radar/', 'https://ziontechgroup.com/customer-health-scorer/',
  'https://ziontechgroup.com/discovery/', 'https://ziontechgroup.com/en/plans/',
  'https://ziontechgroup.com/knowledge-base-gen/', 'https://ziontechgroup.com/nps-insight-engine/',
  'https://ziontechgroup.com/support-copilot-ai/', 'https://ziontechgroup.com/support-sentiment-monitor/',
  'https://ziontechgroup.com/upsell-signal-scout/', 'https://ziontechgroup.com/voice-of-customer-hub/',
  'https://ziontechgroup.com/zion-app-network/',
];
const gates = {
  en: ['links each copy to its original record', '9 records remain for review', '9 distinct people, 9 distinct issues or 9 accepted requests', 'Additional unverified duplicates may remain', 'do not infer a priority or approve work from the count alone'],
  pt: ['vincula cada cópia ao registro original', '9 registros permanecem para revisão', '9 pessoas distintas, 9 problemas distintos nem 9 solicitações aceitas', 'Outras duplicidades ainda não verificadas podem permanecer', 'não deduza uma prioridade nem aprove trabalhos apenas pela contagem'],
  es: ['vincula cada copia a su registro original', '9 registros quedan pendientes de revisión', '9 personas distintas, 9 problemas distintos ni 9 solicitudes aceptadas', 'Pueden quedar otros duplicados sin verificar', 'no deduzcas una prioridad ni apruebes trabajos solo por el recuento'],
  fr: ['relie chaque copie à son enregistrement d’origine', '9 enregistrements restent à examiner', '9 personnes distinctes, de 9 problèmes distincts ni de 9 demandes acceptées', 'D’autres doublons non vérifiés peuvent subsister', 'ne déduisez aucune priorité et n’approuvez aucun travail sur le seul décompte'],
  de: ['verknüpft jede Kopie mit ihrem Originaldatensatz', '9 Datensätze bleiben zur Prüfung', '9 unterschiedliche Personen noch 9 unterschiedliche Probleme oder 9 angenommene Anfragen', 'Weitere ungeprüfte Duplikate können enthalten sein', 'leiten Sie aus der Anzahl allein keine Priorität ab und geben Sie keine Arbeiten frei'],
};
assert.deepEqual(Object.keys(locales), Object.keys(files));
for (const [code,file] of Object.entries(files)) {
  test('native static feedback review in ' + code, () => {
    const s = readFileSync(join(root,file),'utf8'); const d=locales[code];
    const lang=code==='pt'?'pt-BR':code;
    assert.equal(d.lang,lang);
    assert.ok(s.includes('<html lang="' + lang + '">'));
    assert.ok(s.includes('<h1>Feedback Loop AI · '));
    assert.ok(s.includes('<link rel="canonical" href="' + origin + routes[code] + '">'));
    assert.equal((s.match(/rel="canonical"/g)||[]).length,1);
    assert.equal((s.match(/rel="alternate"/g)||[]).length,6);
    assert.ok(s.includes('<link rel="alternate" hreflang="x-default" href="' + origin + routes.en + '">'));
    for (const [other,route] of Object.entries(routes)) {
      const tag=other==='pt'?'pt-BR':other;
      assert.ok(s.includes('<link rel="alternate" hreflang="' + tag + '" href="' + origin + route + '">'));
      assert.ok(s.includes('href="' + route + '#feedback-example" lang="' + tag + '" hreflang="' + tag + '"' +
        (other===code?' aria-current="page"':'') + '>'));
    }
    assert.equal((s.match(/aria-current="page"/g)||[]).length,1);
    assert.equal((s.match(/id="feedback-example"/g)||[]).length,1);
    assert.ok(s.includes('<h2 id="feedback-example" tabindex="-1">' + d.example + '</h2>'));
    assert.equal((s.match(/<form\b|<script\b|<input\b|<textarea\b/gi)||[]).length,0);
    const hrefs=[...s.matchAll(/<a href="([^"]+)"/g)].map(m=>m[1]);
    for(const href of originalLinks) assert.ok(hrefs.includes(href),'missing original href '+href);
    assert.ok(s.includes('href="' + origin + '/discovery/" hreflang="pt-BR"'));
    const discovery=origin+(code==='pt'?'':'/'+code)+'/discovery/#dq';
    assert.ok(s.includes('href="' + discovery + '" class="btn" hreflang="' + lang + '"'));
    assert.ok(s.includes('href="' + origin + '/en/plans/" class="btn" hreflang="en"'));
    const panel=s.split('id="feedback-example"')[1].split('</section>')[0];
    assert.deepEqual([...panel.matchAll(/<td>(\d+)<\/td>/g)].map(m=>Number(m[1])),[12,3,9]);
    assert.equal(12-3,9);
    assert.ok(panel.includes('12 − 3 = 9'));
    assert.ok(panel.includes(d.intro) && panel.includes(d.decision));
    for(const required of gates[code]) assert.ok(panel.includes(required),required);
    assert.ok(s.includes(d.lead));
  });
}
