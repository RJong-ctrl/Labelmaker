const {contextBridge,ipcRenderer}=require('electron');
contextBridge.exposeInMainWorld('labelmakerDesktop',{
  thema:thema=>ipcRenderer.invoke('labelmaker:thema',thema),
  menu:soort=>ipcRenderer.invoke('labelmaker:menu',soort),
  printerstatus:()=>ipcRenderer.invoke('labelmaker:printerstatus'),
  print:(soort,maat)=>ipcRenderer.invoke('labelmaker:print',soort,maat)
});
