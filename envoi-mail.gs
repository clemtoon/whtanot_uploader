// Script Google de Whatupload : envoi du CSV par mail, et relais vers l'API Whatnot
// (Whatnot refuse les appels venant d'une page web ; le script, lui, appelle l'API côté serveur).
// Jeton Whatnot : Paramètres du projet > Propriétés du script > WHATNOT_TOKEN (droits write:inventory et write:merchandising)
const API = 'https://api.whatnot.com/seller-api/rest/v2';

function appel(methode, chemin, corps) {
  const jeton = PropertiesService.getScriptProperties().getProperty('WHATNOT_TOKEN');
  if (!jeton) throw new Error('jeton Whatnot manquant (propriété WHATNOT_TOKEN du script)');
  const r = UrlFetchApp.fetch(API + chemin, {
    method: methode, contentType: 'application/json', muteHttpExceptions: true,
    headers: { Authorization: 'Bearer ' + jeton },
    payload: corps ? JSON.stringify(corps) : undefined
  });
  const code = r.getResponseCode(), texte = r.getContentText();
  if (code >= 300) {
    // Réponse d'erreur Whatnot rendue lisible : champ fautif + raison
    let info = texte.slice(0, 500);
    try {
      const j = JSON.parse(texte);
      info = Array.isArray(j.detail) ? j.detail.map(function (x) { return x.loc.slice(1).join('.') + ' : ' + x.msg; }).join(' ; ')
        : [j.title, j.detail, j.param && '(champ ' + j.param + ')'].filter(Boolean).join(' – ');
    } catch (e) {}
    throw new Error(methode.toUpperCase() + ' ' + chemin + ' ' + code + ' ' + info);
  }
  return texte ? JSON.parse(texte) : {};
}

// p : { titre, description, prix, sku, photos, attributs } préparé par l'app (produitWhatnot dans core.js)
function whatnot(p) {
  const props = PropertiesService.getScriptProperties();
  let profil = props.getProperty('PROFIL');
  const creer = function () {
    return appel('post', '/products', {
      category: { id: '2' }, // Trading Card Games > Pokémon Cards
      // Colis d'une carte (≈ profil « De 20 g à <100 g ») : créé au premier envoi puis réutilisé
      dimension_profile: profil ? { id: profil } : { name: 'Carte', weight: { value: 20, unit: 'gram' }, dimensions: { length: 18, width: 13, height: 1, unit: 'centimeter' } },
      title: p.titre, description: p.description, external_id: p.sku, hazardous_material: 'not_hazardous',
      media: p.photos.map(function (url) { return { url: url }; }),
      attributes: p.attributs
    });
  };
  let produit;
  try { produit = creer(); }
  catch (err) {
    if (!profil || !/dimension_profile/.test(err.message)) throw err;
    props.deleteProperty('PROFIL'); profil = null; // profil enregistré disparu chez Whatnot : on en recrée un
    produit = creer();
  }
  if (!profil && produit.dimension_profile && produit.dimension_profile.id) props.setProperty('PROFIL', produit.dimension_profile.id);
  try {
    const v = appel('get', '/products/' + produit.id + '/variants').data[0];
    appel('patch', '/products/' + produit.id + '/variants', { variants: [{ id: v.id, price: { amount: p.prix, currency: 'EUR' }, sku: p.sku }] });
    appel('post', '/inventory/set', { items: [{ variant_id: v.id, quantity: 1, idempotency_key: p.sku + '-' + produit.id }] });
    appel('post', '/merchandising/products/' + produit.id, { transaction_type: 'auction' });
  } catch (err) {
    try { appel('delete', '/products/' + produit.id); } catch (e) {} // produit à moitié créé : on l'efface pour éviter un doublon au prochain essai
    throw err;
  }
  return produit.url || produit.id;
}

function doPost(e) {
  const d = JSON.parse(e.postData.contents);
  if (d.whatnot) {
    let rep;
    try { rep = 'ok ' + whatnot(d.whatnot); } catch (err) { rep = 'erreur ' + err.message; }
    console.log(d.whatnot.sku + ' → ' + rep); // visible dans Exécutions si l'iPhone perd la réponse
    return ContentService.createTextOutput(rep);
  }
  MailApp.sendEmail({ to: Session.getEffectiveUser().getEmail(), subject: d.sujet || 'CSV Whatnot ' + d.nom,
    body: 'CSV en pièce jointe.', htmlBody: d.html, attachments: [Utilities.newBlob(d.csv, 'text/csv', d.nom)] });
  return ContentService.createTextOutput('ok');
}
