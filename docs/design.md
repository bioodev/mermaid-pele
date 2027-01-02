---
version: alpha
name: mermaid-pele
description: Identidad de mermaid-pele, Mermaid a SVG sin navegador.
colors:
  primary: "#2A1014"
  secondary: "#1F6F8B"
  tertiary: "#B3261E"
  neutral: "#FFF6F3"
  surface: "#F8E6E1"
  muted: "#6B4A4E"
  line: "#9C7F82"
  neutral-dark: "#141010"
  primary-on-dark: "#FFF6F3"
  secondary-on-dark: "#5FB3D1"
  tertiary-on-dark: "#DF473F"
typography:
  headline:
    fontFamily: URW Gothic
    fontSize: 32px
    fontWeight: 600
  body:
    fontFamily: sans-serif
    fontSize: 16px
    fontWeight: 400
  code:
    fontFamily: monospace
    fontSize: 14px
    fontWeight: 400
components:
  page:
    backgroundColor: "{colors.neutral}"
    textColor: "{colors.primary}"
  panel:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.primary}"
  caption:
    backgroundColor: "{colors.neutral}"
    textColor: "{colors.muted}"
  link:
    backgroundColor: "{colors.neutral}"
    textColor: "{colors.tertiary}"
  node-mark:
    backgroundColor: "{colors.neutral}"
    textColor: "{colors.secondary}"
  rule:
    backgroundColor: "{colors.line}"
  page-dark:
    backgroundColor: "{colors.neutral-dark}"
    textColor: "{colors.primary-on-dark}"
  link-dark:
    backgroundColor: "{colors.neutral-dark}"
    textColor: "{colors.tertiary-on-dark}"
  node-mark-dark:
    backgroundColor: "{colors.neutral-dark}"
    textColor: "{colors.secondary-on-dark}"
---

## Overview

Eslogan: **Mermaid a SVG, sin navegador.** Habla a quien escribe diagramas desde la terminal o los
pide a un agente. Tono directo y concreto.

## Colors

Ladrillo y mar. El rojo (`tertiary`) es el color de marca: cola, zonas y enlaces. El azul mar
(`secondary`) se reserva para el nodo del logo y para detalles; no marca errores. En oscuro se usan
los tokens `*-on-dark`.

## Typography

El nombre del logo usa URW Gothic Demi, convertida a trazos: el repo no redistribuye la fuente. El
texto usa la fuente del lector, y los diagramas, las fuentes por defecto de Trama.

## Shapes

El símbolo es una cola de sirena que sale de un nodo: el diagrama (nodo) se vuelve dibujo (cola).
Iconos: Material Design Icons, los que ya usa el diagrama de Trama.

## Components

- `docs/assets/logo.svg` y `logo-dark.svg`: logo completo, para fondo claro y oscuro.
- `docs/assets/logo-card.svg`: logo claro con fondo propio, el de la portada.
- `docs/assets/logo-mark.svg`: solo el símbolo.
- `docs/tema-trama.json`: estos colores para [Trama](https://github.com/bioodev/trama). Trama no lee
  este archivo: si cambia un color, actualiza los dos.

El diagrama de arquitectura se regenera desde un clon de Trama, con `<repo>` como ruta de este repo:

```bash
node cli/trama-render.mjs --trama <repo>/docs/arquitectura.trama --view arquitectura \
  --theme-file <repo>/docs/tema-trama.json
```

El ejemplo se regenera desde la raíz de este repo:

```bash
mermaid-pele -f docs/ejemplo.mmd --theme light --flatten --var bg=#FFF6F3 --var fg=#2A1014 \
  --var line=#B3261E --var surface=#F8E6E1 --var border=#B3261E --format svg -o docs/img/ejemplo.svg
```

## Do's and Don'ts

- No separar el nodo de la cola ni cambiar su color.
- No escribir el nombre con mayúsculas.
