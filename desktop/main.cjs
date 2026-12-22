const { app, BrowserWindow, protocol, net, Menu, dialog, ipcMain, nativeTheme } = require('electron');
const { autoUpdater } = require('electron-updater');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { bestandspad } = require('./paden.cjs');
const { printOpties } = require('./direct-print.cjs');
const { lees, printerMenu } = require('./printers.cjs');

protocol.registerSchemesAsPrivileged([{scheme:'labelmaker', privileges:{standard:true,secure:true,supportFetchAPI:true,corsEnabled:true}}]);
const oorsprong = 'labelmaker://app';
let venster;
let updateKlaar = false;
// Twee vensters op dezelfde gegevensmap: het tweede kan de opslag niet openen en bewaart dan niets.
const eerste = app.requestSingleInstanceLock();
if (!eerste) app.quit();
app.on('second-instance',()=>{ if(venster){ if(venster.isMinimized()) venster.restore(); venster.focus(); } });
function menu() {
  return Menu.buildFromTemplate([
    {label:'Labelmaker', submenu:[
      {label:'Controleren op updates', click:()=>controleer(true)},
      {label:'Update installeren en herstarten',enabled:updateKlaar,click:()=>autoUpdater.quitAndInstall()},
      {type:'separator'},{role:'quit',label:'Afsluiten'}
    ]},
    printerMenu(venster, app, dialog, menu),
    {label:'Beeld',submenu:[{role:'reload'},{role:'resetZoom'},{role:'zoomIn'},{role:'zoomOut'},{role:'togglefullscreen'}]}
  ]);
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
  if(!eerste) return;
  const map = app.isPackaged ? path.join(process.resourcesPath,'v2') : path.resolve(__dirname,'../v2');
  protocol.handle('labelmaker',async verzoek=>{
    try {
      const url = new URL(verzoek.url);
      if(url.host !== 'app' || verzoek.method !== 'GET') return new Response(null,{status:403});
      return await net.fetch(pathToFileURL(bestandspad(map,url.pathname==='/'?'/index.html':url.pathname)).href);
    } catch { return new Response(null,{status:404}); }
  });
  venster = new BrowserWindow({icon:path.join(map,'assets','app-icon.ico'),width:1440,height:900,minWidth:800,minHeight:600,autoHideMenuBar:true,titleBarStyle:'hidden',titleBarOverlay:{color:'#EDF1F5',symbolColor:'#152333',height:36},webPreferences:{contextIsolation:true,nodeIntegration:false,sandbox:true,preload:path.join(__dirname,'preload.cjs')}});
  venster.webContents.setWindowOpenHandler(()=>({action:'deny'}));
  venster.webContents.on('will-navigate',(e,url)=>{if(!url.startsWith(oorsprong+'/')) e.preventDefault();});
  Menu.setApplicationMenu(null);
  venster.setMenuBarVisibility(false);
  const vertrouwd = event => event.sender===venster.webContents && event.senderFrame===venster.webContents.mainFrame && event.senderFrame.url.split('#')[0]===oorsprong+'/index.html';
  function titelKleur() {
    const donker=nativeTheme.shouldUseDarkColors;
    venster.setTitleBarOverlay({color:donker?'#111820':'#EDF1F5',symbolColor:donker?'#F0F5FA':'#152333',height:36});
  }
  nativeTheme.on('updated',()=>{if(!venster.isDestroyed()) titelKleur();});
  ipcMain.handle('labelmaker:thema',(event,thema)=>{
    if(!vertrouwd(event)||!['system','light','dark'].includes(thema)) return false;
    nativeTheme.themeSource=thema; titelKleur(); return true;
  });
  ipcMain.handle('labelmaker:menu',(event,soort)=>{
    if(!vertrouwd(event)||!['printers','instellingen'].includes(soort)) return false;
    const items=soort==='printers'?[printerMenu(venster,app,dialog,()=>{} )]:[
      {label:'Controleren op updates',click:()=>controleer(true)},
      {label:'Update installeren en herstarten',enabled:updateKlaar,click:()=>autoUpdater.quitAndInstall()},
      {type:'separator'},{role:'reload',label:'Herladen'},{role:'resetZoom',label:'Normale grootte'},{role:'zoomIn',label:'Inzoomen'},{role:'zoomOut',label:'Uitzoomen'},{role:'togglefullscreen',label:'Volledig scherm'},{type:'separator'},{role:'quit',label:'Afsluiten'}
    ];
    const template=soort==='printers'?items[0].submenu:items;
    Menu.buildFromTemplate(template).popup({window:venster}); return true;
  });
  ipcMain.handle('labelmaker:printerstatus',async event=>{
    if(!vertrouwd(event)) throw new Error('Ongeldige aanvraag');
    const keuzes=lees(app.getPath('userData'));
    const printers=await venster.webContents.getPrintersAsync();
    return Object.fromEntries(['label','a4','a3'].map(soort=>{
      const naam=keuzes[soort]||'';
      const printer=printers.find(p=>p.name===naam);
      return [soort,{naam,status:!naam?'unset':printer?'found':'missing'}];
    }));
  });
  let bezig=false;
  ipcMain.handle('labelmaker:print',async(event,soort,maat)=>{
    if(event.sender!==venster.webContents || event.senderFrame!==venster.webContents.mainFrame || event.senderFrame.url.split('#')[0]!==oorsprong+'/index.html') return false;
    if(bezig) return false;
    bezig=true;
    try {
      const printers=await venster.webContents.getPrintersAsync();
      const opties=printOpties(soort,lees(app.getPath('userData')),printers,maat);
      await new Promise((ok,mis)=>venster.webContents.print(opties,(succes,reden)=>succes?ok():mis(new Error(reden||'Printopdracht mislukt.'))));
      return true;
    } catch(e) {
      await dialog.showMessageBox(venster,{type:'error',message:'Printen mislukt',detail:String(e.message)});
      return false;
    } finally {bezig=false;}
  });
  titelKleur();
  autoUpdater.autoDownload=true;
  autoUpdater.autoInstallOnAppQuit=true;
  autoUpdater.on('error',e=>console.error('Update:',e.message));
  autoUpdater.on('update-downloaded',()=>{updateKlaar=true;dialog.showMessageBox({message:'Een nieuwe versie is gedownload.',detail:'De update wordt geïnstalleerd bij het afsluiten. Je kunt ook herstarten via het menu Labelmaker.'}).catch(()=>{});});
  await venster.loadURL(oorsprong+'/index.html');
  controleer();
});
app.on('window-all-closed',()=>app.quit());
