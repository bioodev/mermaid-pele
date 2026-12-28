# 🧜 mermaid-pele

![Node.js](https://img.shields.io/badge/Node.js-20%2B-green?logo=nodedotjs) ![Pele](https://img.shields.io/badge/Pele-1.13.0-blue) ![MCP](https://img.shields.io/badge/MCP-stdio-blue) ![Bun](https://img.shields.io/badge/Bun-opcional-blue?logo=bun) ![Licencia](https://img.shields.io/badge/licencia-MIT-green)

> Convierte diagramas **Mermaid** a SVG sin navegador, desde la terminal o desde un agente de IA por MCP.

![Ejemplo generado con mermaid-pele: un agente usa mermaid-pele para obtener un SVG o base64 comprimido](docs/img/ejemplo.svg)

## ✨ Qué incluye

- **33 tipos** de diagrama con [Pele](https://pele.run), sin navegador ni Mermaid.js.
- **CLI y servidor MCP** con la misma lógica.
- **CSS propio:** variables, temas claro y oscuro, y alcance limitado a cada SVG.
- **Salida compacta:** base64 comprimido con pako (zlib, gzip o raw), o SVG directo.
- **Compatible con Word y librsvg** con la opción `--flatten`.

## 🔄 Cómo funciona

![Arquitectura: la terminal y el agente usan el mismo núcleo, que renderiza con Pele y entrega SVG o base64](docs/img/arquitectura.png)

---

## ⚙️ Requisitos

| Qué | Para qué |
|---|---|
| Node.js 20 o superior | Ejecutar el CLI y el servidor MCP |
| Bun (opcional) | Compilar un binario que no necesita Node |

## 📥 Instalación

Desde npm:

```bash
npm install -g mermaid-pele
```

Como servidor MCP, sin instalar nada antes: comando `npx`, argumentos `["-y", "mermaid-pele", "mcp"]`.

Binario para Linux x64, sin Node ni Bun (glibc 2.17 o superior):

```bash
curl -LO https://github.com/bioodev/mermaid-pele/releases/download/v0.1.0/mermaid-pele-0.1.0-linux-x64.tar.gz
curl -LO https://github.com/bioodev/mermaid-pele/releases/download/v0.1.0/SHA256SUMS
sha256sum -c SHA256SUMS
tar xzf mermaid-pele-0.1.0-linux-x64.tar.gz mermaid-pele
install -Dm755 mermaid-pele ~/.local/bin/mermaid-pele
```

Con el binario, el servidor MCP se arranca con `mermaid-pele mcp`.

Desde un clon:

```bash
git clone https://github.com/bioodev/mermaid-pele.git
cd mermaid-pele
npm ci
npm link        # opcional: deja `mermaid-pele` y `mermaid-pele-mcp` en el PATH
```

Sin `npm link`, usa `node bin/mermaid-pele.js` y `node bin/mermaid-pele-mcp.js`.

## 🚀 Uso

```bash
# Base64 (zlib) por stdout, resumen por stderr
mermaid-pele "flowchart LR
  A[Cliente] --> B[API]"

# Desde archivo, tema oscuro y CSS propio
mermaid-pele -f diagrama.mmd --theme dark --css "accent=#ff0000" -o diagrama.b64

# SVG directo
mermaid-pele -f diagrama.mmd --format svg -o diagrama.svg

# JSON con metadatos (y el SVG si se pide)
mermaid-pele -f diagrama.mmd --format json --include-svg

# Query string (mismos parámetros; los flags tienen prioridad)
mermaid-pele --query "source=sequenceDiagram%0A%20%20A-%3E%3EB%3A%20hola&theme=dark&codec=gzip"

# Stdin
echo "flowchart LR; A-->B" | mermaid-pele --format svg

# Verificar / recuperar el SVG desde un payload
mermaid-pele decode diagrama.b64 -o diagrama.svg
```

### Opciones

| Flag | Descripción |
| --- | --- |
| `-s, --source <texto>` | Texto Mermaid (alternativa al posicional). |
| `-f, --file <archivo>` | Lee el Mermaid de un archivo (`-` = stdin). |
| `-q, --query <qs>` | Query string con los mismos parámetros. |
| `--theme light\|dark\|default\|none` | Tema de color (defecto `none`). |
| `--css <texto>` | Variables (`bg=#fff`) o reglas (`.pele-node { ... }`). |
| `--css-file <archivo>` | CSS desde archivo; se concatena con `--css`. |
| `--var <n>=<v>` | Variable suelta, repetible. |
| `--no-scope` | No prefijar el CSS con el id del SVG. |
| `--flatten` | Resuelve las variables CSS a valores fijos para visores sin soporte (librsvg, Word, LibreOffice). |
| `--font`, `--font-mono`, `--font-size` | Tipografías y tamaño base (px). |
| `--max-width`, `--padding` | Ancho disponible y margen (px). |
| `--no-responsive`, `--no-auto-direction` | Desactiva el ajuste al contenedor / el giro vertical. |
| `--direction-breakpoint <px>` | Umbral para el giro vertical (defecto 640). |
| `--id-prefix <texto>` | Prefijo de ids y del scope CSS. |
| `--monospace <partes>` | `members,attributes,files,messages`. |
| `--links / --no-links`, `--images / --no-images` | Habilita enlaces e imágenes. |
| `--link-schemes`, `--image-schemes`, `--link-rel` | Esquemas permitidos y `rel`. |
| `--limit`, `--output-limit`, `--max-edges` | Límites de Pele. |
| `--now <fecha\|ms>` | Fecha de referencia para Gantt. |
| `--config <json>`, `--config-file` | Configuración Mermaid por defecto. |
| `--codec zlib\|gzip\|raw\|none` | Compresión (defecto `zlib`). |
| `--level 1-9` | Nivel de compresión (defecto 9). |
| `--format b64\|svg\|json` | Salida principal (defecto `b64`). |
| `--data-uri` | Prefija `data:image/svg+xml;base64,`. |
| `--include-svg` | Incluye el SVG en la salida JSON. |
| `-o, --out <archivo>` | Escribe a archivo. |
| `-Q, --quiet` | Sin resumen por stderr. |

Los parámetros del query string usan las mismas claves en `kebab-case` o `camelCase` (`max-width` o `maxWidth`). Precedencia: **flags > query > valores por defecto**.

## 🗜️ Compresión

| Codec | pako | Cabecera |
| --- | --- | --- |
| `zlib` (defecto) | `deflate` | zlib |
| `gzip` | `gzip` | gzip |
| `raw` | `deflateRaw` | sin cabecera |
| `none` | — | sin comprimir |

Decodificar en **Node/browser**:

```js
import { inflate } from 'pako';

const bytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
const svg = inflate(bytes, { to: 'string' }); // zlib
```

En **Python**:

```python
import base64, zlib
svg = zlib.decompress(base64.b64decode(payload)).decode()          # zlib
# gzip: zlib.decompress(datos, 16 + zlib.MAX_WBITS)
# raw:  zlib.decompress(datos, -zlib.MAX_WBITS)
```

Para usarlo como imagen: `data:image/svg+xml;base64,<svg en base64 sin comprimir>` o guarda el SVG. El payload comprimido está pensado para almacenarse/transportarse y descomprimirse antes de mostrar.

## 🎨 CSS

Todo el CSS se inyecta en un `<style>` **dentro del SVG**, así que el archivo es autocontenido y funciona como `<img>` o `file://`. Por defecto cada selector se prefija con el id del SVG (`#p1a2b3c4d ...`) para que, si lo insertas inline en una página, no afecte a otros diagramas. Usa `--no-scope` para desactivarlo.

```bash
# Variables sueltas (se añade --pele- automáticamente)
mermaid-pele -f d.mmd --var bg=#fffcf0 --var accent=#205ea6

# Reglas por clase o por nodo
mermaid-pele -f d.mmd --css '
  .pele-node[data-id="api"] rect { stroke: #205ea6; stroke-width: 2 }
  .pele-edge { stroke-dasharray: 4 4 }
'

# Variable + regla en la misma llamada
mermaid-pele -f d.mmd --css "surface=#f2f0e5; .pele-label { font-weight: 600 }"
```

Variables más útiles: `--pele-bg`, `--pele-fg`, `--pele-muted`, `--pele-line`, `--pele-surface`, `--pele-surface-alt`, `--pele-border`, `--pele-accent`, `--pele-critical`, `--pele-font`, `--pele-font-mono`, `--pele-radius` y `--pele-series-1` … `--pele-series-8`.

> El CSS se trata como entrada de confianza. No lo alimentes con CSS de terceros sin revisarlo: un `url(...)` o `@import` puede provocar peticiones externas al abrir el SVG.

### Compatibilidad con visores

Pele usa variables CSS (`var(--pele-*)`). Los navegadores las resuelven, pero **librsvg** (Eye of GNOME, Nautilus, ImageMagick), Word y LibreOffice no: muestran el SVG negro o incompleto. `--flatten` sustituye cada variable por su valor final antes de entregar el archivo:

```bash
mermaid-pele -f diagrama.mmd --theme light --flatten --format svg -o diagrama.svg
```

El SVG queda con colores fijos, así que se ve igual en cualquier visor y se puede incrustar en documentos. También funciona por query (`flatten=true`) y en MCP (`flatten: true`).

## 🔌 MCP

El servidor habla **stdio** y expone tres tools:

| Tool | Qué hace |
| --- | --- |
| `render_mermaid` | Renderiza y devuelve base64 comprimido (o SVG/JSON). Acepta todos los flags como argumentos y un `query` opcional. |
| `list_diagram_types` | Lista los 33 tipos con su cabecera de detección. |
| `decode_payload` | Descomprime un base64 y devuelve el SVG. |

Configuración en **OpenCode** (`~/.config/opencode/opencode.json`):

```json
{
  "mcp": {
    "mermaid-pele": {
      "type": "local",
      "command": ["node", "/ruta/a/mermaid-pele/bin/mermaid-pele-mcp.js"],
      "enabled": true
    }
  }
}
```

En **Claude Desktop / Claude Code**:

```json
{
  "mcpServers": {
    "mermaid-pele": {
      "command": "node",
      "args": ["/ruta/a/mermaid-pele/bin/mermaid-pele-mcp.js"]
    }
  }
}
```

### Argumentos de `render_mermaid`

`source` (obligatorio), `query`, `css`, `theme`, `vars`, `fontFamily`, `fontFamilyMono`, `fontSize`, `maxWidth`, `padding`, `responsive`, `autoDirection`, `directionBreakpoint`, `idPrefix`, `monospace`, `links`, `images`, `linkSchemes`, `imageSchemes`, `linkRel`, `limit`, `outputLimit`, `maxEdges`, `now`, `config`, `codec`, `level`, `format`, `dataUri`, `includeSvg`, `scopeCss`, `flatten`.

La respuesta trae el base64 en `content[0].text` y los metadatos en `structuredContent` (tipo, dimensiones, codec, bytes).

## 🧠 Skill para tu agente

La [skill](skill/SKILL.md) le explica a tu agente cuándo y cómo usar `mermaid-pele`:

```bash
npx skills add bioodev/mermaid-pele
```

La skill son solo instrucciones: el programa se instala aparte.

## 🧩 API programática

```js
import { renderMermaid, decodePayload } from 'mermaid-pele';

const result = renderMermaid({
  source: 'flowchart LR\n  A --> B',
  theme: 'dark',
  vars: { accent: '#ff0000' },
  codec: 'zlib',
});

result.base64;      // base64(zlib(svg))
result.svg;         // SVG final con <style>
result.type;        // 'flowchart'
result.width;       // px
decodePayload(result.base64); // vuelve al SVG
```

## 📋 Tipos soportados

`flowchart`, `sequence`, `class`, `state`, `er`, `journey`, `gantt`, `pie`, `quadrantChart`, `requirement`, `gitGraph`, `c4`, `mindmap`, `timeline`, `kanban`, `sankey`, `xychart`, `block`, `packet`, `architecture`, `radar`, `treemap`, `venn`, `wardley`, `cynefin`, `usecase`, `agentflow`, `swimlane`, `eventmodeling`, `ishikawa`, `railroad`, `treeView`, `info`.

`mermaid-pele types` imprime la lista con la cabecera que detecta cada uno.

## 📦 Binario con Bun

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

## 🧪 Pruebas

```bash
npm test          # 42 pruebas: núcleo, opciones, CLI y MCP
```

## ⚠️ Limitaciones

- El CSS se trata como entrada de confianza: un `url(...)` o `@import` ajeno puede hacer peticiones externas al abrir el SVG.
- Sin `--flatten`, librsvg, Word y LibreOffice muestran mal el SVG.
- El binario compilado solo se ha probado en Linux x64.
- El resultado depende de lo que Pele soporte; no es Mermaid.js.

## 🗂️ Estructura

```
bin/       entradas: CLI y servidor MCP
src/       render, CSS, opciones y tools
test/      pruebas con node:test
scripts/   compilación e instalación
docs/      diagrama y ejemplo
```

---

## ⚖️ Licencia

[MIT](LICENSE). Usa [Pele](https://github.com/obsidianmd/pele) (MIT), pako y el SDK de MCP.

## 👤 Autoría

Proyecto de Enrique Fernández Mora (@bioodev). Se escribió con agentes de IA, bajo su dirección.
