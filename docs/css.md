# CSS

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

## Compatibilidad con visores

Pele usa variables CSS (`var(--pele-*)`). Los navegadores las resuelven, pero **librsvg** (Eye of GNOME, Nautilus, ImageMagick), Word y LibreOffice no: muestran el SVG negro o incompleto. `--flatten` sustituye cada variable por su valor final antes de entregar el archivo:

```bash
mermaid-pele -f diagrama.mmd --theme light --flatten --format svg -o diagrama.svg
```

El SVG queda con colores fijos, así que se ve igual en cualquier visor y se puede incrustar en documentos. También funciona por query (`flatten=true`) y en MCP (`flatten: true`).
