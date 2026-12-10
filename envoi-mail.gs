function doPost(e) {
  const d = JSON.parse(e.postData.contents);
  MailApp.sendEmail(Session.getEffectiveUser().getEmail(), 'CSV Whatnot ' + d.nom, 'CSV en pièce jointe.',
    { attachments: [Utilities.newBlob(d.csv, 'text/csv', d.nom)] });
  return ContentService.createTextOutput('ok');
}
