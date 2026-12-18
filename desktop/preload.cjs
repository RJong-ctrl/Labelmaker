const {contextBridge,ipcRenderer}=require('electron');
contextBridge.exposeInMainWorld('labelmakerDesktop',{
  thema:thema=>ipcRenderer.invoke('labelmaker:thema',thema),
  menu:soort=>ipcRenderer.invoke('labelmaker:menu',soort),
  print:(soort,maat)=>ipcRenderer.invoke('labelmaker:print',soort,maat)
});
