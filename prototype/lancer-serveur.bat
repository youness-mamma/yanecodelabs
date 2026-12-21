@echo off
title Laboratoire Virtuel ENSA Safi
cd /d "%~dp0"
echo.
echo  Laboratoire Virtuel ENSA Safi - serveur local
echo  Ouvrez http://localhost:8080 dans votre navigateur.
echo  Fermez cette fenetre pour arreter le serveur.
echo.
start "" http://localhost:8080
where py >nul 2>nul && (py -3 -m http.server 8080 & goto :eof)
where python >nul 2>nul && (python -m http.server 8080 & goto :eof)
echo Python 3 est introuvable. Installez-le depuis https://www.python.org
echo ou ouvrez simplement index.html avec Chrome ou Edge.
pause
