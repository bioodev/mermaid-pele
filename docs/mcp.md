# MCP y API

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

## Argumentos de `render_mermaid`

`source` (obligatorio), `query`, `css`, `theme`, `vars`, `fontFamily`, `fontFamilyMono`, `fontSize`, `maxWidth`, `padding`, `responsive`, `autoDirection`, `directionBreakpoint`, `idPrefix`, `monospace`, `links`, `images`, `linkSchemes`, `imageSchemes`, `linkRel`, `limit`, `outputLimit`, `maxEdges`, `now`, `config`, `codec`, `level`, `format`, `dataUri`, `includeSvg`, `scopeCss`, `flatten`.

La respuesta trae el base64 en `content[0].text` y los metadatos en `structuredContent` (tipo, dimensiones, codec, bytes).

## API programática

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
