// Partagé entre l'app (inliné dans index.html) et build.js
const HEADER = ['Catégorie','Sous-catégorie','Titre','Description','Quantité','Type','Prix','Profil de livraison','Offres Acceptées','Matières dangereuses','État','Coût par article','SKU',...[1,2,3,4,5,6,7,8].map(i => 'Image URL ' + i)];

// carte : { l: langue, c: code extension, s: extension, i: numéro, t: total, n: nom, j: nom japonais, h: holo, r: rareté, e: existe en Édition 1, v: existe en reverse, img, o: logo }
const LANGUES = { fr: 'Français', ja: 'Japonais' };

// Raretés qui existent sans brillant ; toutes les autres (EX, Shiny…) sont holo même si TCGdex oublie de le marquer
const PARFOIS_MATE = ['', 'Commune', 'Peu Commune', 'Rare', 'Rare Holo', 'Promo'];

// Déplie cartes.js : une extension = { l, c, s, j, a, t, o, e, img, cartes: [[numéro, nom, options, rareté, nom japonais]] }
const deplier = catalogue => catalogue.flatMap(({ cartes, img, a, j: sj, ...x }) => cartes.map(([i, n, o, r, j]) =>
  ({ ...x, i, n, r, j, a, sj, h: o.includes('h') || !PARFOIS_MATE.includes(r), v: o.includes('r'), img: o.includes('i') ? img + i : '' })));

// 05/62, TG12/TG30 ; pas de total pour les promos ni pour les sous-séries (RC5, H12)
const numero = c => {
  const i = /^\d$/.test(c.i) ? '0' + c.i : c.i, serie = i.match(/^\D*/)[0];
  return c.t && String(c.t).startsWith(serie) ? i + '/' + c.t : i;
};

// v : '' (normale), 'ed1' ou 'rev'. Holo 15 €, sinon édition 1 à 5 €, sinon 3 €
const tarif = (c, v) => c.h ? 15 : v === 'ed1' ? 5 : 3;

// Rareté TCGdex ; omise si inconnue
const infos = c => ['Langue : ' + LANGUES[c.l], c.r && 'Rareté : ' + (c.h && c.r === 'Rare' ? 'Rare Holo' : c.r), 'Ensemble : ' + c.s].filter(Boolean).join(' · ');

const sku = (c, v) => `PKM-${c.l}-${c.c}-${{ ed1: 'ED1-', rev: 'REV-' }[v] || ''}${c.i}`.toUpperCase();

function ligne(c, v, prix = tarif(c, v), photos = []) {
  return ['Trading Card Games', 'Cartes Pokémon',
    `${c.n} ${numero(c)} - ${c.s}${{ ed1: ' - EDITION 1', rev: ' - REVERSE' }[v] || ''}${c.l === 'ja' ? ' - JAP' : ''}`,
    `Carte Pokémon ${c.n}${c.j ? ` (${c.j})` : ''} n° ${numero(c)} de l’extension ${c.s}.\n${infos(c)}\nCarte à l’unité.\nÉtat vu en live & sur photos.`,
    1, 'Auction', prix, 'De 20 g à <100 g', 'TRUE', 'Not Hazmat', '', '', sku(c, v),
    ...[0,1,2,3,4,5,6,7].map(i => photos[i] || '')];
}

// Carte absente du catalogue, saisie à la main
function carteManuelle(l, n, s, num) {
  const [i, t = ''] = num.trim().split('/').map(x => x.trim());
  return { l, c: plat(s).replace(/[^\p{L}\d]/gu, '').slice(0, 12), s: s.trim(), i, t, n: n.trim(), e: 1, v: true };
}

// Avant le catalogue complet, la liste enregistrée ne gardait que la ligne CSV : la carte est relue dans le titre
function reprendre(x) {
  if (!Array.isArray(x)) return x;
  const [, n, i, t, s, ed1] = x[2].match(/^(.*) (\d+)\/(\d+) - (.*?)( - EDITION 1)?$/) || [, x[2], '', '', ''];
  return { l: x, c: { l: 'fr', c: s, n, i, t, s, h: x[3].includes('Rare Holo') }, v: ed1 ? 'ed1' : '' };
}

const csv = lignes => '﻿' + [HEADER, ...lignes].map(l => l.map(v => {
  v = String(v);
  return /[",\r\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v;
}).join(',')).join('\n') + '\n';

const plat = s => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
const mots = s => plat(s).split(/[\s\-'’]+/).filter(Boolean);
const sansZeros = s => s.replace(/(^|\D)0+(?=\d)/g, '$1');

// Mots cherchables d'une carte, préparés à la première recherche
const INDEX = new WeakMap();
const indexer = c => INDEX.get(c) || INDEX.set(c, {
  nom: plat(c.n), mots: mots([c.n, c.s, c.c, c.a, c.j, c.sj].filter(Boolean).join(' ')),
  num: sansZeros(plat(c.i)), complet: sansZeros(plat(c.i + '/' + (c.t || ''))),
}).get(c);

// Chaque mot doit être le début d'un mot (nom, extension, code) ou le numéro de la carte (6, 006, 006/165, TG12)
function chercher(cartes, q) {
  const cherches = mots(q);
  if (!cherches.length) return [];
  const score = c => indexer(c).nom.startsWith(cherches[0]) ? 0 : 1;
  return cartes.filter(c => {
    const x = indexer(c);
    return cherches.every(m => x.num === sansZeros(m) || (m.includes('/') ? x.complet === sansZeros(m) : x.mots.some(t => /^\d+$/.test(m) ? t === m : t.startsWith(m))));
  }).sort((a, b) => score(a) - score(b) || (indexer(a).nom < indexer(b).nom ? -1 : indexer(a).nom > indexer(b).nom ? 1 : 0));
}
