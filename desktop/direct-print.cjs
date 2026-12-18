function printOpties(soort, keuzes, printers, maat) {
  if (!['label','a4'].includes(soort)) throw new Error('Dit printformaat wordt nog niet ondersteund.');
  const naam=keuzes[soort];
  if (!naam || !printers.some(p=>p.name===naam)) throw new Error('Kies eerst een beschikbare printer via het menu Printers.');
  let pageSize='A4';
  if (soort==='label') {
    if (![maat?.b,maat?.h].every(n=>Number.isFinite(n)&&n>=5&&n<=500)) throw new Error('Ongeldig labelformaat.');
    pageSize={width:Math.round(maat.b*1000),height:Math.round(maat.h*1000)};
  }
  return {silent:true,deviceName:naam,printBackground:true,margins:{marginType:'none'},pageSize,scaleFactor:100,copies:1};
}
module.exports={printOpties};
