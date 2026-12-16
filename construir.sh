#!/bin/bash
# Arma los instaladores del agente: dist/Agente-Impresion-Independencia.pkg y .exe
# Necesita: Mac con pkgbuild y lipo, y makensis (brew install makensis). Los Node se bajan solo la primera vez.
set -euo pipefail
cd "$(dirname "$0")"
V=${NODE_VERSION:-$(node -v)}
mkdir -p .cache dist
bajar() { [ -s ".cache/$1" ] || curl -fL -o ".cache/$1" "https://nodejs.org/dist/$V/node-$V-$2"; }
bajar node-darwin-arm64.tar.gz darwin-arm64.tar.gz
bajar node-darwin-x64.tar.gz darwin-x64.tar.gz
bajar node-win-x64.zip win-x64.zip
T=$(mktemp -d); trap 'rm -rf "$T"' EXIT

# ---- Mac (.pkg, Node universal: sirve en Intel y Apple Silicon) ----
for a in arm64 x64; do mkdir "$T/$a"; tar -xzf ".cache/node-darwin-$a.tar.gz" -C "$T/$a" --strip-components=2 "node-$V-darwin-$a/bin/node"; done
P="$T/mac/root"; mkdir -p "$P/usr/local/independencia" "$P/Library/LaunchAgents" "$T/mac/scripts"
lipo -create "$T/arm64/node" "$T/x64/node" -output "$P/usr/local/independencia/node"
cp agente.mjs certificado.pem "$P/usr/local/independencia/"
cp plantillas/cl.cindependencia.agente.plist "$P/Library/LaunchAgents/"
cp plantillas/postinstall "$T/mac/scripts/"; chmod +x "$T/mac/scripts/postinstall"
COPYFILE_DISABLE=1 pkgbuild --root "$P" --scripts "$T/mac/scripts" --identifier cl.cindependencia.agente --version 1 --install-location / dist/Agente-Impresion-Independencia.pkg

# ---- Windows (instalador .exe, Node incluido) ----
W="$T/win"; mkdir "$W"
unzip -qj ".cache/node-win-x64.zip" "node-$V-win-x64/node.exe" -d "$W"; mv "$W/node.exe" "$W/independencia-agente.exe"
cp agente.mjs certificado.pem plantillas/lanzar.vbs "$W/"
makensis -V1 -DORIGEN="$W" -DSALIDA="$PWD/dist/Agente-Impresion-Independencia.exe" plantillas/windows.nsi
ls -la dist
