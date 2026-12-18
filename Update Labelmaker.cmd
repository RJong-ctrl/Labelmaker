@echo off
setlocal
powershell.exe -NoProfile -File "%~dp0Update-Labelmaker.ps1"
if errorlevel 1 (
  echo Update niet voltooid.
  pause
  exit /b 1
)
