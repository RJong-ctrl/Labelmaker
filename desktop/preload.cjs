const {contextBridge,ipcRenderer}=require('electron');
contextBridge.exposeInMainWorld('labelmakerDesktop',{
  print:(soort,maat)=>ipcRenderer.invoke('labelmaker:print',soort,maat)
});
