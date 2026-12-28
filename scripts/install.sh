#!/bin/sh
set -eu
here=$(CDPATH= cd -- "$(dirname -- "$0")/.." && pwd)
target=${1:-"$HOME/.local/bin"}

if [ ! -x "$here/dist/pele-render" ]; then
  echo "No existe dist/pele-render. Ejecuta primero: npm run build" >&2
  exit 1
fi

mkdir -p "$target"
install -m 755 "$here/dist/pele-render" "$target/pele-render"
install -m 755 "$here/dist/pele-mcp" "$target/pele-mcp"
echo "Instalado en $target: pele-render y pele-mcp"
