// node build.js : vérifie core.js sur tout le catalogue (cartes.js), puis écrit index.html
const fs = require('fs'), assert = require('assert');
const core = fs.readFileSync('core.js', 'utf8'), catalogue = fs.readFileSync('cartes.js', 'utf8');
const { CARTES, HEADER, ligne, csv, chercher, numero, tarif, sku, carteManuelle, reprendre } =
  new Function(catalogue + core + 'return { CARTES: deplier(CATALOGUE), HEADER, ligne, csv, chercher, numero, tarif, sku, carteManuelle, reprendre };')();
const fr = CARTES.filter(c => c.l === 'fr'), ja = CARTES.filter(c => c.l === 'ja');
const trouve = (cartes, q) => chercher(cartes, q).map(c => c.c + ' ' + c.i);

// Catalogue
assert(fr.length > 20000 && ja.length > 13000, `catalogue incomplet : ${fr.length} FR, ${ja.length} JAP`);
assert(CARTES.every(c => c.n && c.i && c.s));
assert.strictEqual(new Set(CARTES.map(c => sku(c, ''))).size, CARTES.length, 'deux cartes ont le même SKU');
for (const c of CARTES) for (const v of ['', 'ed1', 'rev']) { const l = ligne(c, v); assert(l.length === HEADER.length && !/undefined|null|NaN/.test(l.join()), l.join()); }

// Recherche
const ecto = chercher(fr, 'ectoplasma fos');
assert.deepStrictEqual(ecto.map(c => [c.i, c.h]), [['5', true], ['20', false]]);
assert(chercher(fr, 'ELECTHOR').length >= 2);
assert.deepStrictEqual(trouve(ja, 'sv2a 6'), ['SV2a 006']);
assert.deepStrictEqual(trouve(ja, 'dracaufeu 006/165'), ['SV2a 006']);
assert.deepStrictEqual(trouve(ja, 'リザードンex sv2a 6'), ['SV2a 006']);
assert.deepStrictEqual(trouve(fr, 'dracaufeu 151 6'), ['sv03.5 006']);
assert.deepStrictEqual(trouve(fr, 'tg12/tg30 astres'), ['swsh10tg TG12']);

// Numéros, prix, lignes CSV
const carte = (c, i) => CARTES.find(x => x.c === c && x.i === i);
assert.deepStrictEqual([['base3', '5'], ['swsh10tg', 'TG12'], ['g1', 'RC5'], ['SV2a', '006'], ['smp', 'SM01']].map(([c, i]) => numero(carte(c, i))), ['05/62', 'TG12/TG30', 'RC5', '006/165', 'SM01']);
assert.deepStrictEqual([tarif(ecto[0], ''), tarif(ecto[0], 'ed1'), tarif(ecto[1], 'ed1'), tarif(ecto[1], '')], [15, 15, 5, 3]);
assert.deepStrictEqual([['xy1', '1'], ['xy2', '107'], ['sma', 'SV1']].map(([c, i]) => tarif(carte(c, i), '')), [15, 15, 15]); // non marquées holo par TCGdex
const l = ligne(ecto[0], 'ed1');
assert.strictEqual(l[2], 'Ectoplasma 05/62 - Fossile - EDITION 1');
assert.strictEqual(l[12], 'PKM-FR-BASE3-ED1-5');
assert(l[3].includes('\nLangue : Français · Rareté : Rare Holo · Ensemble : Fossile\n'));
assert(!ligne({ ...ecto[1], r: '' }, '')[3].includes('Rareté'));
const j = ligne(carte('SV2a', '006'), '');
assert.strictEqual(j[2], 'Dracaufeu ex 006/165 - SV2a Pokémon Card 151 - JAP');
assert(j[3].includes('(リザードンex)') && j[3].includes('Langue : Japonais · Rareté : Double rare'));
assert(csv([['a,b', 'c"d']]).includes('"a,b","c""d"'));

// Carte saisie à la main, et liste enregistrée par l'ancienne version (lignes CSV seules)
assert.strictEqual(ligne(carteManuelle('ja', 'Dialga', 'DP1 Space-Time', ' 012 / 080'), 'ed1')[2], 'Dialga 012/080 - DP1 Space-Time - EDITION 1 - JAP');
assert.strictEqual(ligne(carteManuelle('fr', 'Mew', 'Promo', '8'), '')[12], 'PKM-FR-PROMO-8');
const { c, v } = reprendre(['', '', 'Ectoplasma 05/62 - Fossile - EDITION 1', 'Rareté : Rare Holo']);
assert.deepStrictEqual([c.n, numero(c), c.s, c.h, v], ['Ectoplasma', '05/62', 'Fossile', true, 'ed1']);

// ?v= : l'iPhone recharge cartes.js quand il change
const empreinte = require('crypto').createHash('sha256').update(catalogue).digest('hex').slice(0, 8);
fs.writeFileSync('index.html', fs.readFileSync('template.html', 'utf8')
  .replace('/*CORE*/', () => core)
  .replace('src="cartes.js"', `src="cartes.js?v=${empreinte}"`)
  .replace("/*VERSION*/'dev'", () => JSON.stringify(new Date().toISOString())));
console.log('OK', fr.length, 'cartes FR,', ja.length, 'cartes JAP');
