const path = require('node:path');
function bestandspad(map, urlpad) {
  const naam = decodeURIComponent(urlpad);
  if (naam.includes('\\') || naam.includes('\0') || naam.split('/').includes('..')) throw new Error('Ongeldig pad');
  const basis = path.resolve(map);
  const bestand = path.resolve(basis, '.' + (naam.startsWith('/') ? naam : '/' + naam));
  if (!bestand.startsWith(basis + path.sep)) throw new Error('Ongeldig pad');
  return bestand;
}
module.exports = { bestandspad };
