const { app, BrowserWindow, protocol, net, Menu, dialog } = require('electron');
const { autoUpdater } = require('electron-updater');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { bestandspad } = require('./paden.cjs');
const { printerMenu } = require('./printers.cjs');

protocol.registerSchemesAsPrivileged([{scheme:'labelmaker', privileges:{standard:true,secure:true,supportFetchAPI:true,corsEnabled:true}}]);
const oorsprong = 'labelmaker://app';
let venster;
let updateKlaar = false;
function menu() {
  Menu.setApplicationMenu(Menu.buildFromTemplate([
    {label:'Labelmaker', submenu:[
      {label:'Controleren op updates', click:()=>controleer(true)},
      {label:'Update installeren en herstarten',enabled:updateKlaar,click:()=>autoUpdater.quitAndInstall()},
      {type:'separator'},{role:'quit',label:'Afsluiten'}
    ]},
    printerMenu(venster, app, dialog, menu),
    {label:'Beeld',submenu:[{role:'reload'},{role:'resetZoom'},{role:'zoomIn'},{role:'zoomOut'},{role:'togglefullscreen'}]}
  ]));
}
async function controleer(handmatig=false) {
  if (!app.isPackaged) {
    if(handmatig) await dialog.showMessageBox({message:'Updates zijn beschikbaar in de geïnstalleerde versie.'});
    return;
  }
  try { await autoUpdater.checkForUpdates(); }
  catch(e) { if(handmatig) await dialog.showMessageBox({type:'error',message:'Updatecontrole mislukt.',detail:String(e.message)}); }
}
app.whenReady().then(async()=>{
  const map = app.isPackaged ? path.join(process.resourcesPath,'v2') : path.resolve(__dirname,'../v2');
  protocol.handle('labelmaker',async verzoek=>{
    try {
      const url = new URL(verzoek.url);
      if(url.host !== 'app' || verzoek.method !== 'GET') return new Response(null,{status:403});
      return await net.fetch(pathToFileURL(bestandspad(map,url.pathname==='/'?'/index.html':url.pathname)).href);
    } catch { return new Response(null,{status:404}); }
  });
  venster = new BrowserWindow({width:1440,height:900,minWidth:800,minHeight:600,webPreferences:{contextIsolation:true,nodeIntegration:false,sandbox:true}});
  venster.webContents.setWindowOpenHandler(()=>({action:'deny'}));
  venster.webContents.on('will-navigate',(e,url)=>{if(!url.startsWith(oorsprong+'/')) e.preventDefault();});
  menu();
  autoUpdater.autoDownload=true;
  autoUpdater.autoInstallOnAppQuit=true;
  autoUpdater.on('error',e=>console.error('Update:',e.message));
  autoUpdater.on('update-downloaded',()=>{updateKlaar=true;menu();dialog.showMessageBox({message:'Een nieuwe versie is gedownload.',detail:'De update wordt geïnstalleerd bij het afsluiten. Je kunt ook herstarten via het menu Labelmaker.'}).catch(()=>{});});
  await venster.loadURL(oorsprong+'/index.html');
  controleer();
});
app.on('window-all-closed',()=>app.quit());
