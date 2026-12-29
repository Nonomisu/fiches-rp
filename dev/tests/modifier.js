// Mode modification (modifier.js), avec un faux GitHub en mémoire : rien ne part en ligne.
// Usage : python3 -m http.server 8766 (à la racine du dépôt), puis node dev/tests/modifier.js [largeur]
// CAPTURES=dossier : enregistre des images. KHURDAN=dossier du dépôt khurdan (par défaut à côté) : vérifie « Reprendre ma fiche RP ».
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '../..'), W = +(process.argv[2] || 420), OUT = process.env.CAPTURES, KH = process.env.KHURDAN || path.join(ROOT, '../khurdan');
const ok = (c, l) => { console.log((c ? '  ok  ' : '  ÉCHEC ') + l); if (!c) process.exitCode = 1; };
const CLE = 'github_pat_' + 'essai0'.repeat(6), SITE = 'http://localhost:8766/';
(async () => {
  const b = await chromium.launch(), ctx = await b.newContext({ viewport: { width: W, height: 900 }, ...(OUT ? { deviceScaleFactor: 2 } : {}) });
  if (!OUT) await ctx.route(/fonts\.(googleapis|gstatic)\.com/, r => r.fulfill({ body: '', contentType: 'text/css' }));
  await ctx.route('https://firestore.googleapis.com/**', r => r.fulfill({ json: { documents: [{ name: 'x/tamachag', fields: { mood: { stringValue: 'Serein' }, updatedAt: { timestampValue: new Date().toISOString() } } }] } }));
  // Faux dépôt
  const read = f => fs.readFileSync(path.join(ROOT, f)), blobs = {}, trees = {}, commits = {}; let n = 0, head, deny = 0, race = null;
  const sha = p => p + (++n), blob = buf => { const s = sha('b'); blobs[s] = buf; return s; };
  trees.t0 = { 'index.html': blob(read('index.html')), 'eoor-portrait.jpg': 'x', 'galerie/eoor-1.jpg': 'x' }; commits.c0 = { tree: 't0' }; head = 'c0';
  const page = () => blobs[trees[commits[head].tree]['index.html']].toString('utf8');
  const push = src => { const t = sha('t'), c = sha('c'); trees[t] = { ...trees[commits[head].tree], 'index.html': blob(Buffer.from(src)) }; commits[c] = { tree: t }; head = c; };
  const cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*, authorization', 'access-control-allow-methods': '*' };
  await ctx.route('https://api.github.com/**', async r => { const q = r.request(), p = q.url().replace(/^.*\/repos\/Nonomisu\/fiches-rp\/git\//, ''), send = (json, status = 200) => r.fulfill({ json, status, headers: cors });
    if (q.method() === 'OPTIONS') return r.fulfill({ status: 204, headers: cors });
    if (q.headers().authorization !== 'Bearer ' + CLE) return send({}, 401); if (deny) return send({}, deny);
    const d = q.postDataJSON?.();
    if (p === 'ref/heads/main') return send({ object: { sha: head } });
    if (p === 'blobs') return send({ sha: blob(Buffer.from(d.content, d.encoding === 'base64' ? 'base64' : 'utf8')) }, 201);
    if (p === 'trees') { const t = sha('t'); trees[t] = { ...trees[d.base_tree] }; for (const e of d.tree) if (e.sha) trees[t][e.path] = e.sha; else delete trees[t][e.path]; return send({ sha: t }, 201); }
    if (p === 'commits') { const c = sha('c'); commits[c] = { ...d }; return send({ sha: c }, 201); }
    if (p === 'refs/heads/main') { if (race) { const f = race; race = null; f(); } if (commits[d.sha].parents[0] !== head) return send({}, 422); head = d.sha; return send({}); }
    if (p.startsWith('commits/')) return send({ tree: { sha: commits[p.slice(8)].tree } });
    if (p.startsWith('trees/')) return send({ tree: Object.entries(trees[p.slice(6)]).map(([path, sha]) => ({ path, sha })) });
    if (p.startsWith('blobs/')) return send({ content: blobs[p.slice(6)].toString('base64').replace(/(.{60})/g, '$1\n') });
    return send({}, 404); });
  const p = await ctx.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error' && !/40[13]|422/.test(m.text())) errs.push(m.text()); });
  const shot = async (name, full) => { if (OUT) { await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(400); await p.screenshot({ path: path.join(OUT, `${name}-${W}.png`), fullPage: !!full }); } };
  const large = () => p.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
  const dit = () => p.textContent('.ed-dit'), pub = async () => { await p.click('[data-ed-pub]'); await p.waitForFunction(() => document.querySelector('#editeur').hidden || !/en cours/.test(document.querySelector('.ed-dit').textContent), null, { timeout: 20000 }); };
  const ouvrir = async id => { await p.evaluate(i => document.querySelector(`.cast a[data-char="${i}"]`).click(), id); await p.click('.edit-btn'); await p.waitForSelector('[data-ed-pub]'); };
  const deplie = () => p.evaluate(() => document.querySelectorAll('#editeur details').forEach(d => { d.open = true; }));
  const val = (l, i, c) => `[data-ed-l="${l}"][data-ed-i="${i}"][data-ed-c="${c}"]`;

  console.log('Connexion'); await p.goto(SITE + '#tamachag'); await p.waitForTimeout(500);
  ok(!await p.isVisible('.edit-btn') && await p.isVisible('.edit-link'), 'visiteur : seulement le petit lien du pied de page'); await shot('0-pied');
  await p.click('.edit-link'); await p.waitForSelector('#ed-cle'); ok(await large(), 'écran de la clé : pas de débordement'); await shot('1-cle', true);
  await p.fill('#ed-cle', 'ghp_' + 'a'.repeat(36)); await p.click('[data-ed-connexion]'); ok(/trop de choses/.test(await dit()), 'clé trop large refusée');
  await p.fill('#ed-cle', 'github_pat_' + 'faux'.repeat(8)); await p.click('[data-ed-connexion]'); await p.waitForTimeout(300); ok(/plus valable/.test(await dit()), 'mauvaise clé : message clair');
  await p.fill('#ed-cle', CLE); await p.click('[data-ed-connexion]'); await p.waitForSelector('[data-ed-pub]'); ok(await p.isDisabled('[data-ed-pub]'), 'formulaire ouvert, rien à publier');

  console.log('Lecture et réécriture des neuf fiches');
  const src0 = page(), kh = fs.existsSync(path.join(KH, 'dev/apercu.html')) ? fs.readFileSync(path.join(KH, 'dev/apercu.html'), 'utf8') : '';
  const lire = kh && [/const FP_STATS = [\s\S]*?\nconst FP_LISTS = [\s\S]*?\n};/, /const fpStr = .*/, /const fpFull = .*/, /const fpUrl = .*/, /const FP_RP_NOIMG = .*/, /const FP_RP_LISTS = [\s\S]*?};/, /const fpSig = [\s\S]*?\n  return out; };/].map(x => x.exec(kh)[0]).join('\n');
  const rt = await p.evaluate(({ src, lire }) => { const E = EDITEUR, ids = [...document.querySelectorAll('.fiche')].map(f => f.dataset.char), R = lire && new Function(lire + '; return fpReadRP;')(), out = { n: ids.length, bad: [], iloh: [], bytes: [], inconnues: [] };
    const js = v => JSON.stringify(v, (k, x) => k[0] === '_' ? undefined : x);
    for (const id of ids) { const c = src.slice(...E.ficheSpan(src, id)), a = E.readAll(c);
      if (Object.values(a).some(v => Array.isArray(v) && v.some(r => r.ic === 'autrement'))) out.inconnues.push(id);
      const same = E.apply(src, id, a), force = E.apply(src, id, JSON.parse(js(a)));   // force : toutes les lignes regénérées
      const strip = x => x.replace(/\s+/g, '');
      for (const [k, v] of Object.entries(E.readAll(force.slice(...E.ficheSpan(force, id))))) if (js(v) !== js(a[k])) out.bad.push(id + ':' + k + ' ' + js(a[k]).slice(0, 200) + ' → ' + js(v).slice(0, 200));
      const c2 = same.slice(...E.ficheSpan(same, id)); for (const k of E.KEYS.filter(k => E.span(c, k))) { const x = strip(c.slice(...E.span(c, k))), y = strip(c2.slice(...E.span(c2, k))); if (x !== y) out.bytes.push(id + ':' + k); }
      const o = E.ficheSpan(src, id), o2 = E.ficheSpan(force, id); if (src.slice(0, o[0]) !== force.slice(0, o2[0]) || src.slice(o[1]) !== force.slice(o2[1])) out.bad.push(id + ' : une autre fiche a bougé');
      if (R && js(R(src, id)) !== js(R(force, id))) out.iloh.push(id, js(R(src, id)).slice(0, 3000), js(R(force, id)).slice(0, 3000)); }
    return out; }, { src: src0, lire });
  ok(rt.n === 9 && !rt.bad.length, 'chaque rubrique relue après réécriture est identique ' + rt.bad.join('\n')); ok(!rt.inconnues.length, 'toutes les icônes sont reconnues ' + rt.inconnues); console.log('      réécrites autrement :', rt.bytes.join(', ') || 'aucune');
  ok(lire && !rt.iloh.length, 'Iloh Khurdan lit la même chose avant et après ' + rt.iloh.join('\n'));
  const ics = await p.evaluate(({ src, lire }) => { const E = EDITEUR, ks = E.ICONS.flatMap(g => g[1].map(x => x[0])), s = E.apply(src, 'tamachag', { passions: ks.map(ic => ({ n: ic, ic })) });
    const lu = new Function(lire + '; return fpReadRP;')()(s, 'tamachag').passions; return ks.filter((k, i) => lu[i]?.ic !== k); }, { src: src0, lire });
  ok(!ics.length, 'chaque icône proposée ici est reconnue par Iloh Khurdan ' + ics);

  const ti = await p.evaluate(({ src, lire }) => { const E = EDITEUR, ids = [...document.querySelectorAll('.fiche')].map(f => f.dataset.char), avec = ids.filter(i => E.readAll(src.slice(...E.ficheSpan(src, i))).titres), T = [{ n: 'Gardien <b>du</b> feu', d: 'Reçu au Naadam.\nDeux fois.', ic: 'honneur' }, { n: 'Voix', d: '', ic: '' }];
    const s = E.apply(src, 'davaajav', { titres: T }), c = s.slice(...E.ficheSpan(s, 'davaajav')), D = new DOMParser().parseFromString(c, 'text/html'), t = D.querySelector('#d-titres');
    return { avec: avec.join(), lu: E.readAll(c).titres.map(r => [r.n, r.d, r.ic]), iloh: new Function(lire + '; return fpReadRP;')()(s, 'davaajav').titres, place: t.nextElementSibling.id, b: t.querySelectorAll('li b').length }; }, { src: src0, lire });
  ok(ti.avec === 'tamachag,khokkutsai,ankhbayar,tengis,davaajav' && ti.place === 'd-fiche', '« Titres » sur les cinq fiches reliées à Iloh Khurdan seulement, au-dessus de « Fiche de jeu » : ' + ti.avec);
  ok(JSON.stringify(ti.lu) === JSON.stringify([['Gardien <b>du</b> feu', 'Reçu au Naadam.\nDeux fois.', 'honneur'], ['Voix', '', '']]) && !ti.b, 'titres relus après écriture, texte protégé');
  ok(JSON.stringify(ti.iloh) === JSON.stringify([{ ic: 'honneur', n: 'Gardien <b>du</b> feu', d: 'Reçu au Naadam.\nDeux fois.' }, { n: 'Voix' }]), 'titres repris par Iloh Khurdan ' + JSON.stringify(ti.iloh));

  console.log('Saisie (Tamachag)'); await deplie(); ok(await large(), 'formulaire : pas de débordement'); await shot('2-formulaire', true); await p.evaluate(() => scrollTo(0, 0)); await shot('2-haut');
  const avant = await p.evaluate(() => scrollY); const petits = await p.evaluate(() => [...document.querySelectorAll('#editeur button, #editeur input[type=text], #editeur select')].filter(x => x.offsetHeight && x.offsetHeight < 43).map(x => x.outerHTML.slice(0, 80)));
  ok(!petits.length, 'touches assez grandes pour le doigt ' + petits);
  await p.fill('#ed-apparence', 'Grand, <b>large</b> d\'épaules & calme.\nCicatrice.\n\nSecond paragraphe à $1 & $&.'); await p.fill('[data-ed-c="a"]', '40');
  await p.click('[data-ed-plus="aime"]'); await p.fill(val('aime', 0, 'n'), 'Les matins de brume');
  for (const [k, fam, ic] of [['aime', 'Qualités', 'joie'], ['aimepas', 'Défauts', 'colere']]) { if (k === 'aimepas') { await p.click('[data-ed-plus="aimepas"]'); await p.fill(val(k, 0, 'n'), 'Attendre'); }
    await p.click(`[data-ed-ic="${k}"]`); const t = await p.textContent('#ed-icones h3'); await p.click(`[data-ed-pose="${ic}"]`); ok(t === fam && await p.locator(`[data-ed-ic="${k}"] svg`).count() === 1, `goûts (${k}) : icône au choix`); }
  await p.click('[data-ed-plus="titres"]'); await p.fill(val('titres', 0, 'n'), 'Père de la tribu'); await p.fill(val('titres', 0, 'd'), 'Première ligne.\nSeconde ligne.');
  await p.click('[data-ed-plus="froid"]'); await p.fill(val('froid', 0, 'n'), 'Un marchand †'); await p.fill(val('froid', 0, 'd'), 'Dispute');
  await p.click('[data-ed-ic="froid"]'); await p.waitForSelector('#ed-icones[open]'); ok((await p.textContent('#ed-icones h3')) === 'Liens' && await p.evaluate(() => { const r = document.querySelector('#ed-icones').getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth && r.bottom <= innerHeight; }), 'fenêtre des icônes : rien ne dépasse'); await shot('3-icones');
  await p.locator('[data-ed-ic="froid"]').evaluate(e => e.scrollIntoView({ block: 'center' })); const y0 = await p.evaluate(() => scrollY); await p.click('[data-ed-pose="brise"]'); ok(Math.abs(await p.evaluate(() => scrollY) - y0) < 3, 'pas de saut de page');
  const fin = async k => await p.locator(`[data-ed-l="${k}"][data-ed-c="n"]`).count() - 1;   // dernière ligne : la fiche en a peut-être déjà
  await p.click('[data-ed-plus="inv"]'); const ni = await fin('inv'); await p.fill(val('inv', ni, 'n'), 'Potion'); await p.fill(val('inv', ni, 'v'), '3');
  await p.click('[data-ed-haut="compagnons"][data-ed-i="1"]'); await p.click('[data-ed-ote="passions"][data-ed-i="0"]'); await p.fill(val('stats', 2, 'p'), '1 + 1 pts'); await p.fill(val('malus', 0, 'n'), 'Tribu'); await p.selectOption(val('armes', 2, 'd'), 'Spécialiste · 3 pts'); await p.click('[data-ed-plus="resist"]'); const nr = await fin('resist'); await p.fill(val('resist', nr, 'n'), 'Froid'); await p.selectOption(val('resist', nr, 'd'), '(+)');
  await p.setInputFiles('#ed-galerie', [path.join(ROOT, 'eoor-portrait.jpg')]); await p.waitForSelector('[data-ed-prive="7"]'); await p.fill(val('gallery', 7, 'alt'), 'Au coin "du feu"'); await p.check('[data-ed-prive="7"]'); await p.click('[data-ed-ote="gallery"][data-ed-i="0"]');
  ok(await large(), 'formulaire rempli : pas de débordement');
  console.log('Brouillon'); await p.waitForTimeout(500); await p.evaluate(() => document.querySelector('.cast a[data-char="echo"]').click()); ok(await p.evaluate(() => document.querySelector('#editeur').hidden && document.querySelectorAll('.fiche:not([hidden])').length === 1), 'changer de personnage ferme le formulaire');
  await ouvrir('tamachag'); ok(/retrouvées/.test(await dit()) && (await p.inputValue('#ed-apparence')).startsWith('Grand'), 'textes retrouvés après fermeture'); await deplie();
  await p.setInputFiles('#ed-galerie', [path.join(ROOT, 'eoor-portrait.jpg')]); await p.waitForSelector('[data-ed-prive="6"]'); await p.check('[data-ed-prive="6"]'); await shot('4-rempli', true);

  console.log('Publication');
  // Pendant l'envoi, quelqu'un d'autre publie sur une autre fiche : les deux changements doivent rester.
  race = () => push(page().replace('Calme et bonnes vibes', 'Calme et très bonnes vibes')); await pub(); const s1 = page(), t1 = trees[commits[head].tree];
  ok(await p.isHidden('#editeur') && s1.includes('Calme et très bonnes vibes') && s1.includes('Les matins de brume'), 'publié, sans écraser un changement fait en même temps ailleurs');
  ok(commits[head].author.email.endsWith('@users.noreply.github.com') && commits[head].author.email === commits[head].committer.email, 'adresse masquée dans l\'historique'); console.log('     ', commits[head].message);
  const img = Object.keys(t1).find(x => /^galerie\/tamachag-\w{6,}\.jpg$/.test(x)); ok(img && blobs[t1[img]].subarray(0, 2).toString('hex') === 'ffd8' && s1.includes(`<a href="${img}" data-iloh="non">`), 'image envoyée avec la page, marquée « pas dans Iloh »');
  ok(s1.includes('Grand, &lt;b&gt;large&lt;/b&gt; d\'épaules &amp; calme.<br>Cicatrice.</p>') && s1.includes('à $1 &amp; $&amp;.'), 'texte protégé et paragraphes gardés'); ok(!s1.includes('tamachag-1.jpg') && s1.includes('Dextérité</dt><dd>+100<small>1 + 1 pts</small></dd>') && /Bouclier<small>Spécialiste · 3 pts<\/small><\/dt><dd>\+300</.test(s1) && s1.includes('<dt>Froid<small class="niv">(+)</small></dt><dd>+100</dd>') && s1.includes('−300</span><span>') && s1.includes('Tribu.</b>'), 'retraits pris en compte, bonus calculés');
  const v = await p.evaluate(() => { const f = document.querySelector('.fiche[data-char="tamachag"]'); return { age: f.querySelector('.age').textContent, mood: f.querySelector('.today-mood').textContent, vis: !f.hidden, blob: !![...f.querySelectorAll('.gallery img')].find(i => i.src.startsWith('data:')), dead: !!f.querySelector('.dead') }; });
  ok(v.age === '40' && /Serein/.test(v.mood) && v.vis && v.blob && v.dead, 'fiche affichée à jour aussitôt ' + JSON.stringify(v)); ok(await large(), 'fiche : pas de débordement'); await p.click('.fiche:not([hidden]) .gallery a'); ok(await p.isVisible('#lightbox'), 'agrandissement des images'); await p.click('.lb-close'); await shot('5-publie', true);
  if (lire) { const R = await p.evaluate(({ s, lire }) => new Function(lire + '; return fpReadRP;')()(s, 'tamachag'), { s: s1, lire }); ok(R.aime[0].n === 'Les matins de brume' && R.aime[0].ic === 'joie' && R.aimepas[0].ic === 'colere' && R.froid[0].ic === 'brise' && R.inv.at(-1).q === '3' && R.apparence.includes('\n\nSecond') && R.compagnons[0].n === 'Ayanga' && !R.gallery.some(g => g.u === img || g.u.includes('-2.')), 'reprise dans Iloh : nouveaux textes et icônes, sans les images de couple'); }

  await p.evaluate(() => { document.querySelector('#t-titres').open = true; }); ok(await p.isVisible('#t-titres li') && (await p.textContent('#t-titres li')).includes('Père de la tribu') && s1.includes('<small>Première ligne.<br>Seconde ligne.</small>') && await large(), 'titre publié, rubrique dépliable'); await p.evaluate(() => document.querySelector('#t-titres').scrollIntoView({ block: 'center' })); await shot('5-titres');

  console.log("Âge : avance d'un an à chaque anniversaire");
  const dates = []; for (const [n, v] of [['complète', { j: '16', m: '11', a: '35' }], ['« 35 ans »', { j: '16', m: '11', a: '35 ans' }], ['sans jour', { j: '', m: '11', a: '35' }], ['29 février', { j: '29', m: '2', a: '35' }], ['âge incertain', { j: '16', m: '11', a: 'Environ 35 ans' }]]) {
    const [veille, jour] = v.m === '2' ? ['2027-02-27', '2027-02-28'] : v.j ? ['2027-11-15', '2027-11-16'] : ['2027-10-31', '2027-11-01'];
    dates.push([n, ...await p.evaluate(({ src, v, veille, jour }) => { const E = EDITEUR, V = Date; const le = (d, f) => { const t = new V(d + 'T12:00').getTime(); window.Date = class extends V { constructor(...a) { a.length ? super(...a) : super(t); } }; try { return f(); } finally { window.Date = V; } };
      const s = le('2027-01-10', () => E.apply(src, 'tamachag', { ...E.readAll(src.slice(...E.ficheSpan(src, 'tamachag'))), naissance: v })), c = s.slice(...E.ficheSpan(s, 'tamachag'));
      const age = () => { const d = new DOMParser().parseFromString(c, 'text/html'); window.calculerAges(d); return [...d.querySelectorAll('.facts dt, dt')].find(x => x.textContent === 'Âge').nextElementSibling.firstChild.textContent + '/' + E.readAll(c).naissance.a; };
      return [le(veille, age), le(jour, age)]; }, { src: src0, v, veille, jour })]); }
  const attendu = { 'âge incertain': ['Environ 35 ans/Environ 35 ans', 'Environ 35 ans/Environ 35 ans'] }; for (const [n, a, c] of dates) ok(a === (attendu[n]?.[0] || '35/35') && c === (attendu[n]?.[1] || '36/36'), `${n} : ${a} la veille, ${c} le jour même`);

  console.log('Conflit et erreurs'); await ouvrir('tamachag'); await p.fill('#ed-race', 'Xaela de la steppe'); push(page().replace(/(<div class="fiche" data-char="tamachag"[\s\S]*?<dt>Race<\/dt><dd>)Xaela/, '$1Au Ra')); await pub(); ok(/Entre-temps/.test(await dit()) && page().includes('<dd>Au Ra</dd>'), 'même rubrique modifiée ailleurs : prévenu avant de remplacer');
  deny = 403; await pub(); ok(/pas le droit/.test(await dit()) && await p.inputValue('#ed-race') === 'Xaela de la steppe', 'refus de GitHub : message, saisie gardée'); deny = 0; await pub(); ok(page().includes('Xaela de la steppe'), 'deuxième appui : publié');
  await ouvrir('unegen'); await p.setInputFiles('#ed-portrait', [path.join(ROOT, 'viggo-portrait.jpg')]); await p.waitForSelector('.ed-portrait img'); await pub(); ok(/src="unegen-portrait-\w+\.jpg" alt="Portrait d'Unegen"/.test(page()), 'portrait ajouté');
  await ouvrir('unegen'); await p.click('[data-ed-sansportrait]'); await pub(); ok(page().includes("Capture d'écran d'Unegen") && !Object.keys(trees[commits[head].tree]).some(x => x.startsWith('unegen-portrait')), 'portrait retiré, fichier compris');
  await ouvrir('eoor'); await p.fill('#ed-epithet', 'x'); await p.click('[data-ed-annuler]'); await p.click('[data-ed-annuler]'); ok(await p.isDisabled('[data-ed-pub]') && (await p.inputValue('#ed-epithet')).startsWith('Écrire'), 'tout annuler'); await deplie(); ok(await p.inputValue(val('resist', 0, 'n')) === "Mental d'acier" && await p.inputValue(val('famille', 1, 'n')) === 'Wendel Silvershard †', 'particularités d\'Eoor gardées');
  await p.click('[data-ed-oublier]'); ok(await p.isVisible('#ed-cle') && !await p.evaluate(() => localStorage.getItem('fiches-rp-cle')), 'clé retirée de l\'appareil');
  for (const id of ['eoor', 'viggo', 'echo']) { await p.evaluate(i => document.querySelector(`.cast a[data-char="${i}"]`).click(), id); ok(await large() && await p.evaluate(() => document.querySelectorAll('.fiche:not([hidden])').length === 1), id + ' : affichage normal'); }
  ok(!errs.length, 'aucune erreur ' + errs.join('\n')); await b.close();
})().catch(e => { console.error(e); process.exit(1); });
