#!/bin/sh
set -eu
here=$(CDPATH= cd -- "$(dirname -- "$0")/.." && pwd)
target=${1:-"$HOME/.local/bin"}

if [ ! -x "$here/dist/mermaid-pele" ]; then
  echo "No existe dist/mermaid-pele. Ejecuta primero: npm run build" >&2
  exit 1
fi

mkdir -p "$target"
install -m 755 "$here/dist/mermaid-pele" "$target/mermaid-pele"
install -m 755 "$here/dist/mermaid-pele-mcp" "$target/mermaid-pele-mcp"
echo "Instalado en $target: mermaid-pele y mermaid-pele-mcp"
