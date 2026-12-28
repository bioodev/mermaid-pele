---
name: mermaid-pele
description: Convierte diagramas Mermaid a SVG sin navegador con `mermaid-pele` (CLI o MCP). Usar cuando la persona pida dibujar, renderizar o exportar un diagrama Mermaid a SVG, incrustarlo en un documento Word o LibreOffice, o guardarlo comprimido en base64. No usar para editar imágenes ni para diagramas que no sean Mermaid.
---

# mermaid-pele

Renderiza Mermaid con Pele, sin navegador. Si está el servidor MCP, usa `render_mermaid`; si no, el
comando `mermaid-pele`.

## Antes de usarlo

```bash
mermaid-pele --version
```

Si no está instalado, proponer `npm install -g mermaid-pele` o `npx -y mermaid-pele`. Instalarlo lo
decide la persona.

## Renderizar

```bash
mermaid-pele -f diagrama.mmd --format svg -o diagrama.svg
mermaid-pele -f diagrama.mmd --format svg --theme light --flatten -o diagrama.svg   # Word, LibreOffice, librsvg
mermaid-pele types                                                                  # tipos disponibles
```

- Sin `--format svg`, la salida es base64 comprimido (zlib); `mermaid-pele decode` recupera el SVG.
- En MCP, los argumentos equivalentes son `source`, `format`, `theme` y `flatten`.
- Para un documento Word o un visor que no entienda variables CSS, usar siempre `flatten`.

## Después

- Revisar que el SVG exista y mostrar a la persona la ruta.
- Si falla, mostrar el error tal cual; no cambiar el contenido del diagrama sin avisar.
- No es Mermaid.js: algún detalle de sintaxis o de estilo puede verse distinto.

## Cuidado con el CSS

El CSS se trata como entrada de confianza. No pasar CSS de terceros sin revisarlo: un `url(...)` o
`@import` hace peticiones externas al abrir el SVG.
