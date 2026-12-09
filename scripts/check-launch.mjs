// Pre-launch check: run AFTER `npm run build` with the production FORM_ENDPOINT set.
// Fails if any placeholder is still in the built site or the form endpoint is missing.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const dist = new URL('../dist/', import.meta.url).pathname;
const files = [];
const walk = (d) => readdirSync(d).forEach((f) => {
  const p = join(d, f);
  statSync(p).isDirectory() ? walk(p) : p.endsWith('.html') && files.push(p);
});
try { walk(dist); } catch { console.error('dist/ not found. Run `npm run build` first.'); process.exit(1); }

const problems = [];
for (const f of files) {
  const html = readFileSync(f, 'utf8');
  const rel = f.slice(dist.length);
  const ph = html.match(/\[(PLATZHALTER|YER TUTUCU)[^\]]*\]/g);
  if (ph) problems.push(`${rel}: ${ph.length} Platzhalter, z. B. ${ph[0]}`);
  if (html.includes('class="draft-banner"')) problems.push(`${rel}: ENTWURF-Hinweis noch sichtbar (draft-banner entfernen)`);
  if (html.includes('data-ab-form') && html.includes('data-endpoint=""')) problems.push(`${rel}: FORM_ENDPOINT ist beim Build nicht gesetzt`);
}
if (problems.length) {
  console.error('Noch nicht bereit für den Livegang:\n- ' + problems.join('\n- '));
  process.exit(1);
}
console.log(`OK: ${files.length} Seiten ohne Platzhalter; Formulare haben einen Endpoint oder sind ausgeschaltet.`);
