# Compilar y probar

## Binario con Bun

Requiere [Bun](https://bun.sh) ≥ 1.3 **solo para compilar**. El binario resultante incluye el runtime de Bun, Pele, pako, el SDK de MCP y zod: **no necesita Node ni `node_modules`**.

```bash
npm run build
# dist/mermaid-pele  (ejecutable)
# dist/mermaid-pele-mcp     (wrapper de 54 B: ejecuta "mermaid-pele mcp")

./dist/mermaid-pele --version
./dist/mermaid-pele "flowchart LR; A-->B"
./dist/mermaid-pele-mcp                     # servidor MCP
./dist/mermaid-pele mcp              # lo mismo, sin wrapper
```

Instalarlo en el PATH:

```bash
sh scripts/install.sh               # ~/.local/bin
sh scripts/install.sh /opt/bin      # destino a elección
```

### AOT (experimental)

`npm run build:aot` compila el JavaScript a código máquina. Requiere **Bun 1.5.0 o superior**: una versión anterior puede ignorar la opción sin avisar.

Tamaños medidos con Bun 1.5.0 (Linux x64, 2026-12-28):

| Comando | Binario |
|---|---|
| `npm run build` | 163 MB |
| `npm run build:aot` | 93 MB |
| `npm run build:aot:trim` | 73 MB |

No compila para otras plataformas: `build:all` usa JIT.

Compilar para otras plataformas (Bun descarga el runtime del target la primera vez):

```bash
npm run build:all
# dist/mermaid-pele-linux-x64
# dist/mermaid-pele-linux-arm64
# dist/mermaid-pele-darwin-x64
# dist/mermaid-pele-darwin-arm64
# dist/mermaid-pele-windows-x64.exe
# + wrappers mermaid-pele-mcp-<plataforma>
```

Si prefieres un archivo pequeño en vez de un ejecutable:

```bash
npm run build:js
# dist/mermaid-pele.mjs (~2,4 MB): un solo archivo, sin node_modules
node dist/mermaid-pele.mjs "flowchart LR; A-->B"
```

El `package.json` se incrusta en el bundle, así que el binario no lee archivos del proyecto en runtime. Para MCP, apunta el cliente a `dist/mermaid-pele-mcp` (sin argumentos) o al binario con `["mcp"]`.

## Pruebas

```bash
npm test          # 42 pruebas: núcleo, opciones, CLI y MCP
```

## Estructura

```
bin/       entradas: CLI y servidor MCP
src/       render, CSS, opciones y tools
test/      pruebas con node:test
scripts/   compilación e instalación
docs/      guías, identidad, diagrama y ejemplo
```
