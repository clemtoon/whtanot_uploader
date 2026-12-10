// Partagé entre l'app (inliné dans index.html) et build.js
const HEADER = ['Catégorie','Sous-catégorie','Titre','Description','Quantité','Type','Prix','Profil de livraison','Offres Acceptées','Matières dangereuses','État','Coût par article','SKU',...[1,2,3,4,5,6,7,8].map(i => 'Image URL ' + i)];

// carte : { n: nom, s: extension, c: code SKU, i: numéro, t: total, h: holo, r: rareté }
const numero = c => String(c.i).padStart(2, '0') + '/' + c.t;

// Holo 15 €, sinon édition 1 à 5 €, sinon 3 €
const tarif = (c, ed1) => c.h ? 15 : ed1 ? 5 : 3;

// Rareté TCGdex (Commune, Peu Commune, Rare) ; omise si inconnue
const infos = c => ['Langue : Français', c.r && 'Rareté : ' + (c.h ? 'Rare Holo' : c.r), 'Ensemble : ' + c.s].filter(Boolean).join(' · ');

function ligne(c, ed1, prix = tarif(c, ed1), photos = []) {
  return ['Trading Card Games', 'Cartes Pokémon',
    `${c.n} ${numero(c)} - ${c.s}${ed1 ? ' - EDITION 1' : ''}`,
    `Carte Pokémon ${c.n} n° ${numero(c)} de l’extension ${c.s}.\n${infos(c)}\nCarte à l’unité.\nÉtat vu en live & sur photos.`,
    1, 'Auction', prix, 'De 20 g à <100 g', 'TRUE', 'Not Hazmat', '', '',
    `PKM-${c.c}-${ed1 ? 'ED1-' : ''}${String(c.i).padStart(3, '0')}`,
    ...[0,1,2,3,4,5,6,7].map(i => photos[i] || '')];
}

const csv = lignes => '﻿' + [HEADER, ...lignes].map(l => l.map(v => {
  v = String(v);
  return /[",\r\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v;
}).join(',')).join('\n') + '\n';

const plat = s => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

// Chaque mot doit être le début d'un mot (nom, extension) ou le numéro de la carte
function chercher(cartes, q) {
  const mots = plat(q).split(/\s+/).filter(Boolean);
  if (!mots.length) return [];
  const score = c => plat(c.n).startsWith(mots[0]) ? 0 : 1;
  return cartes.filter(c => {
    const texte = plat(`${c.n} ${c.s}`).split(/[\s-]+/);
    return mots.every(m => /^\d+$/.test(m) ? c.i === +m : texte.some(t => t.startsWith(m)));
  }).sort((a, b) => score(a) - score(b) || plat(a.n).localeCompare(plat(b.n)));
}
