// Script Google de Whatupload : envoi du CSV par mail et création des produits Whatnot.
// Jeton Whatnot : Paramètres du projet > Propriétés du script > WHATNOT_TOKEN
const API = 'https://api.whatnot.com/seller-api/rest/v2';

function appel(methode, chemin, corps) {
  const r = UrlFetchApp.fetch(API + chemin, {
    method: methode, contentType: 'application/json', muteHttpExceptions: true,
    headers: { Authorization: 'Bearer ' + PropertiesService.getScriptProperties().getProperty('WHATNOT_TOKEN') },
    payload: corps ? JSON.stringify(corps) : undefined
  });
  const code = r.getResponseCode(), texte = r.getContentText();
  if (code >= 300) throw new Error(methode.toUpperCase() + ' ' + chemin + ' ' + code + ' ' + texte.slice(0, 300));
  return texte ? JSON.parse(texte) : {};
}

// l : une ligne du CSV (Titre = l[2], Description = l[3], Prix = l[6], SKU = l[12], photos = l[13..])
function whatnot(l) {
  const props = PropertiesService.getScriptProperties();
  const profil = props.getProperty('PROFIL');
  const p = appel('post', '/products', {
    category: { id: '2' }, // Trading Card Games > Pokémon Cards
    dimension_profile: profil ? { id: profil } : { name: 'Carte', weight: { value: 20, unit: 'gram' }, dimensions: { length: 18, width: 13, height: 1, unit: 'centimeter' } },
    title: l[2], description: l[3], external_id: l[12], hazardous_material: 'not_hazardous',
    media: l.slice(13).filter(String).map(function (url) { return { url: url }; }),
    attributes: [{ id: '937', value: 'French' }, { id: '893', value: 'Card' }]
  });
  if (!profil && p.dimension_profile && p.dimension_profile.id) props.setProperty('PROFIL', p.dimension_profile.id);
  try {
    const v = appel('get', '/products/' + p.id + '/variants').data[0];
    appel('patch', '/products/' + p.id + '/variants', { variants: [{ id: v.id, price: { amount: String(l[6]), currency: 'EUR' }, sku: l[12] }] });
    appel('post', '/inventory/set', { items: [{ variant_id: v.id, quantity: 1, idempotency_key: Utilities.getUuid() }] });
    appel('post', '/merchandising/products/' + p.id, { transaction_type: 'auction' });
  } catch (err) {
    try { appel('delete', '/products/' + p.id); } catch (e) {} // pas de doublon au prochain essai
    throw err;
  }
  return p.url || p.id;
}

function doPost(e) {
  const d = JSON.parse(e.postData.contents);
  if (d.ligne) {
    try { return ContentService.createTextOutput('ok ' + whatnot(d.ligne)); }
    catch (err) { return ContentService.createTextOutput('erreur ' + err.message); }
  }
  MailApp.sendEmail(Session.getEffectiveUser().getEmail(), 'CSV Whatnot ' + d.nom, 'CSV en pièce jointe.',
    { attachments: [Utilities.newBlob(d.csv, 'text/csv', d.nom)] });
  return ContentService.createTextOutput('ok');
}
