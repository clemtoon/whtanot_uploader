// node build.js [ancien.csv] : télécharge les cartes, écrit index.html et catalogue.csv
const fs = require('fs'), assert = require('assert');
const core = fs.readFileSync('core.js', 'utf8');
const { ligne, csv, chercher, produitWhatnot, SETS_WHATNOT, RARETES_WHATNOT } = new Function(core + 'return { ligne, csv, chercher, produitWhatnot, SETS_WHATNOT, RARETES_WHATNOT };')();

const SETS = [['base1','BASE'],['base2','JUNGLE'],['base3','FOSSIL'],['base5','ROCKET'],['neo1','NEOGEN'],['neo2','NEODIS'],['neo3','NEOREV'],['neo4','NEODES']];
const CORRECTIONS = { 'Élector': 'Électhor' };
const get = async u => { const r = await fetch('https://api.tcgdex.net/v2/fr/' + u); assert(r.ok, u + ' ' + r.status); return r.json(); };

(async () => {
  const cartes = [];
  for (const [id, code] of SETS) {
    const set = await get('sets/' + id);
    for (let k = 0; k < set.cards.length; k += 10) {
      cartes.push(...await Promise.all(set.cards.slice(k, k + 10).map(async x => {
        const d = await get('cards/' + x.id);
        return { n: CORRECTIONS[d.name] || d.name, s: set.name, c: code, i: +d.localId, t: set.cardCount.official, h: d.variants.holo && !d.variants.normal, img: d.image, r: d.rarity };
      })));
    }
    console.log(set.name, set.cards.length, 'cartes,', cartes.filter(c => c.c === code && c.h).length, 'holo');
  }

  const ecto = chercher(cartes, 'ectoplasma fos');
  assert.deepStrictEqual(ecto.map(c => [c.i, c.h]), [[5, true], [20, false]]);
  assert(chercher(cartes, 'ELECTHOR').length >= 2);
  const { tarif } = new Function(core + 'return { tarif };')();
  assert.deepStrictEqual([tarif(ecto[0], false), tarif(ecto[0], true), tarif(ecto[1], true), tarif(ecto[1], false)], [15, 15, 5, 3]);
  assert(ligne(ecto[0], true)[3].includes('\nLangue : Français · Rareté : Rare Holo · Ensemble : Fossile\n'));
  assert(!ligne({ ...ecto[1], r: undefined }, false)[3].includes('Rareté'));
  const pw = produitWhatnot(ligne(ecto[0], true, 15, ['https://i.ibb.co/a.jpg', 'https://i.ibb.co/b.jpg']), cartes);
  assert(pw.sku === 'PKM-FOSSIL-ED1-005' && pw.prix === '15' && pw.photos.length === 2);
  assert(JSON.stringify(pw.attributs) === JSON.stringify([{ id: '936', value: 'Fossil' }, { id: '937', value: 'French' }, { id: '893', value: 'Card' }, { id: '894', value: 'Rare' }, { id: '197', value: '05/62' }]), JSON.stringify(pw.attributs));
  assert(cartes.every(c => SETS_WHATNOT[c.c] && RARETES_WHATNOT[c.r]), 'set ou rareté sans équivalent Whatnot');
  assert(csv([['a,b', 'c"d']]).includes('"a,b","c""d"'));

  if (process.argv[2]) { // les lignes ED1 doivent redonner l'ancien CSV
    const anciennes = fs.readFileSync(process.argv[2], 'utf8').trim().split(/\r?\n/).slice(1);
    const neuves = new Map(cartes.map(c => ligne(c, true, 5)).map(l => [l[12], l.join(',')]));
    const diff = anciennes.filter(a => neuves.get(a.split(',')[12]) !== a);
    console.log('ancien CSV :', anciennes.length, 'lignes,', diff.length, 'différentes', diff.map(a => a.split(',')[2]));
  }

  const html = fs.readFileSync('template.html', 'utf8')
    .replace('/*CORE*/', () => core)
    .replace("/*VERSION*/'dev'", () => JSON.stringify(new Date().toISOString()))
    .replace('/*CARTES*/[]', () => JSON.stringify(cartes).replace(/</g, '\\u003c'));
  fs.writeFileSync('index.html', html);
  fs.writeFileSync('catalogue.csv', csv(cartes.flatMap(c => [ligne(c, true), ligne(c, false)])));
  console.log('raretés', JSON.stringify(cartes.reduce((o, c) => (o[(c.h ? 'holo:' : '') + c.r] = (o[(c.h ? 'holo:' : '') + c.r] || 0) + 1, o), {})));
  console.log('OK', cartes.length, 'cartes,', cartes.length * 2, 'lignes');
})();
