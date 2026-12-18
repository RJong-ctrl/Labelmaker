const fs = require('node:fs');
const path = require('node:path');
const soorten = {label:'Citizen / labels', a4:'A4', a3:'A3'};
function lees(map) {
  try { const data = JSON.parse(fs.readFileSync(path.join(map,'printers.json'),'utf8')); return Object.fromEntries(Object.keys(soorten).filter(k=>typeof data?.[k]==='string').map(k=>[k,data[k]])); }
  catch { return {}; }
}
function bewaar(map, soort, naam) {
  if (!Object.hasOwn(soorten,soort) || typeof naam !== 'string') throw new Error('Ongeldige printerkeuze');
  const data = lees(map);
  if (naam) data[soort]=naam; else delete data[soort];
  fs.mkdirSync(map,{recursive:true});
  fs.writeFileSync(path.join(map,'printers.json'),JSON.stringify(data,null,2));
}
function printerMenu(venster, app, dialog, vernieuw) {
  return {label:'Printers',submenu:Object.entries(soorten).map(([soort,label])=>({label:label+' instellen…',click:async()=>{
    try {
      const printers=await venster.webContents.getPrintersAsync();
      const map=app.getPath('userData');
      const huidig=lees(map)[soort];
      if (!printers.length) { await dialog.showMessageBox(venster,{message:'Geen Windows-printers gevonden.'}); return; }
      // Een native submenu wordt na het ophalen van de printers getoond.
      const {Menu}=require('electron');
      Menu.buildFromTemplate([
        ...printers.map(p=>({label:(p.displayName||p.name),type:'checkbox',checked:p.name===huidig,click:()=>{try{bewaar(map,soort,p.name);vernieuw();}catch(e){dialog.showErrorBox('Printerinstelling mislukt',e.message);}}})),
        {type:'separator'},
        {label:'Keuze wissen',click:()=>{try{bewaar(map,soort,'');vernieuw();}catch(e){dialog.showErrorBox('Printerinstelling mislukt',e.message);}}}
      ]).popup({window:venster});
    } catch(e) { dialog.showErrorBox('Printers ophalen mislukt',e.message); }
  }}))};
}
module.exports={lees,bewaar,printerMenu};
