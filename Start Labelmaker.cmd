@echo off
setlocal
set "APP=%~dp0desktop"
set "EXE=%APP%\node_modules\electron\dist\electron.exe"
if not exist "%EXE%" (
  echo Electron ontbreekt. Voer eerst Update Labelmaker.cmd uit.
  pause
  exit /b 1
)
start "" /D "%APP%" "%EXE%" .
