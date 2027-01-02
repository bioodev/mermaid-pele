<div align="center">

<h1>
  <img src="docs/assets/logo-card.svg" alt="mermaid-pele" width="380">
</h1>

<p><b>Mermaid a SVG, sin navegador.</b></p>

<p>Convierte diagramas Mermaid a SVG desde la terminal<br>o desde un agente de IA por MCP.</p>

<p>
  <img src="https://img.shields.io/badge/versi%C3%B3n-0.1.0-2F6B1F" alt="Versión 0.1.0">
  <a href="LICENSE"><img src="https://img.shields.io/badge/licencia-MIT-2F6B1F" alt="Licencia MIT"></a>
  <img src="https://img.shields.io/badge/Node.js-20%2B-2F6B1F?logo=nodedotjs&logoColor=white" alt="Node.js 20 o superior">
</p>

<p>
  <a href="#uso-rápido">Uso</a> ·
  <a href="#instalación">Instalación</a> ·
  <a href="docs/README.md">Documentación</a>
</p>

</div>

<p align="center">
  <img src="docs/img/ejemplo.svg" alt="Ejemplo generado con mermaid-pele: un agente usa mermaid-pele para obtener un SVG o base64 comprimido" width="640">
</p>

## Destacados

<table>
<tr>
<td width="50%"><b>🧜 33 tipos de diagrama</b><br>Renderiza con <a href="https://pele.run">Pele</a>, sin navegador ni Mermaid.js.</td>
<td width="50%"><b>🔌 CLI y servidor MCP</b><br>Las dos entradas usan la misma lógica.</td>
</tr>
<tr>
<td width="50%"><b>🎨 CSS propio</b><br>Variables, temas claro y oscuro, y alcance limitado a cada SVG.</td>
<td width="50%"><b>🗜️ Salida compacta</b><br>Base64 comprimido con pako (zlib, gzip o raw), o SVG directo.</td>
</tr>
<tr>
<td width="50%"><b>📄 Word y librsvg</b><br><code>--flatten</code> fija los colores para visores sin variables CSS.</td>
<td width="50%"><b>📦 Binario sin Node</b><br>Un ejecutable para Linux x64, compilado con Bun.</td>
</tr>
</table>

## Uso rápido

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

Más casos:

```bash
# Desde archivo, tema oscuro y CSS propio
mermaid-pele -f diagrama.mmd --theme dark --css "accent=#ff0000" -o diagrama.b64

# SVG directo
mermaid-pele -f diagrama.mmd --format svg -o diagrama.svg

# SVG directo
mermaid-pele -f diagrama.mmd --format svg -o diagrama.svg

# JSON con metadatos (y el SVG si se pide)
mermaid-pele -f diagrama.mmd --format json --include-svg

# Para Word, LibreOffice o librsvg
mermaid-pele -f diagrama.mmd --theme light --flatten --format svg -o diagrama.svg
```

Todas las opciones, el query string y los códecs están en [docs/usage.md](docs/usage.md).

## Instalación

Requiere Node.js 20 o superior. Bun es opcional: compila un binario que no necesita Node.

Desde npm:

```bash
npm install -g mermaid-pele
```

Como servidor MCP, sin instalar nada antes: comando `npx`, argumentos `["-y", "mermaid-pele", "mcp"]`.

<details>
<summary><b>Binario para Linux x64</b></summary>

Binario para Linux x64, sin Node ni Bun (glibc 2.17 o superior):

```bash
curl -LO https://github.com/bioodev/mermaid-pele/releases/download/v0.1.0/mermaid-pele-0.1.0-linux-x64.tar.gz
curl -LO https://github.com/bioodev/mermaid-pele/releases/download/v0.1.0/SHA256SUMS
sha256sum -c SHA256SUMS
tar xzf mermaid-pele-0.1.0-linux-x64.tar.gz mermaid-pele
install -Dm755 mermaid-pele ~/.local/bin/mermaid-pele
```

Con el binario, el servidor MCP se arranca con `mermaid-pele mcp`.

</details>

<details>
<summary><b>Desde un clon</b></summary>

Desde un clon:

```bash
git clone https://github.com/bioodev/mermaid-pele.git
cd mermaid-pele
npm ci
npm link        # opcional: deja `mermaid-pele` y `mermaid-pele-mcp` en el PATH
```

Sin `npm link`, usa `node bin/mermaid-pele.js` y `node bin/mermaid-pele-mcp.js`.

</details>

## Agentes

El servidor MCP habla stdio y expone `render_mermaid`, `list_diagram_types` y `decode_payload`.
La configuración para OpenCode y Claude está en [docs/mcp.md](docs/mcp.md).

La [skill](skill/SKILL.md) le explica a tu agente cuándo y cómo usar `mermaid-pele`:

```bash
npx skills add bioodev/mermaid-pele
```

La skill son solo instrucciones: el programa se instala aparte.

## Arquitectura

![Arquitectura: la terminal y el agente usan el mismo núcleo, que renderiza con Pele y entrega SVG o base64](docs/img/arquitectura.png)

Fuente del diagrama: [docs/arquitectura.trama](docs/arquitectura.trama).

## Límites

- El CSS se trata como entrada de confianza: un `url(...)` o `@import` ajeno puede hacer peticiones externas al abrir el SVG.
- Sin `--flatten`, librsvg, Word y LibreOffice muestran mal el SVG.
- El binario compilado solo se ha probado en Linux x64.
- El resultado depende de lo que Pele soporte; no es Mermaid.js.

## Documentación

- [Uso, opciones, compresión y tipos](docs/usage.md)
- [CSS y compatibilidad con visores](docs/css.md)
- [MCP y API programática](docs/mcp.md)
- [Compilar, probar y estructura](docs/build.md)
- [Identidad](docs/design.md)

## Autoría y licencia

[MIT](LICENSE). Usa [Pele](https://github.com/obsidianmd/pele) (MIT), pako y el SDK de MCP.

Proyecto de Enrique Fernández Mora (@bioodev). Se escribió con agentes de IA, bajo su dirección.
