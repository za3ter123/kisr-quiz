@echo off
REM Double-click this to run the booth.
REM Starts the game, opens a public address so phones can play over mobile
REM data, and builds the QR sign pointing at it. booth.js writes qr.html a
REM few seconds in, once the address exists, and reopens it here.
cd /d "%~dp0"
start "" http://localhost:4173
node booth.js
pause
