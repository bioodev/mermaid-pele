# Uso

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

## Opciones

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

## Compresión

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

## Tipos soportados

`flowchart`, `sequence`, `class`, `state`, `er`, `journey`, `gantt`, `pie`, `quadrantChart`, `requirement`, `gitGraph`, `c4`, `mindmap`, `timeline`, `kanban`, `sankey`, `xychart`, `block`, `packet`, `architecture`, `radar`, `treemap`, `venn`, `wardley`, `cynefin`, `usecase`, `agentflow`, `swimlane`, `eventmodeling`, `ishikawa`, `railroad`, `treeView`, `info`.

`mermaid-pele types` imprime la lista con la cabecera que detecta cada uno.
