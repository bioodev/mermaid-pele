/**
 * Catálogo de los 33 tipos que soporta Pele 1.x (Mermaid 12.1).
 * `type` es el nombre interno de Pele, `mermaidType` el que reporta Mermaid.
 * `header` sirve para detectar el tipo; `sample` es un ejemplo mínimo válido.
 */
export const DIAGRAM_TYPES = [
  { type: 'flowchart', mermaidType: 'flowchart-v2', header: 'flowchart LR', sample: 'flowchart LR\n  A[Cliente] --> B[API]' },
  { type: 'sequence', mermaidType: 'sequence', header: 'sequenceDiagram', sample: 'sequenceDiagram\n  Alice->>Bob: Hola\n  Bob-->>Alice: Hola!' },
  { type: 'class', mermaidType: 'classDiagram', header: 'classDiagram', sample: 'classDiagram\n  Animal <|-- Perro\n  class Animal {\n    +String nombre\n    +sonar()\n  }' },
  { type: 'state', mermaidType: 'stateDiagram', header: 'stateDiagram-v2', sample: 'stateDiagram-v2\n  [*] --> Borrador\n  Borrador --> Publicado : aprobar' },
  { type: 'er', mermaidType: 'er', header: 'erDiagram', sample: 'erDiagram\n  CLIENTE ||--o{ PEDIDO : realiza\n  CLIENTE {\n    string nombre PK\n  }' },
  { type: 'journey', mermaidType: 'journey', header: 'journey', sample: 'journey\n  title Un dia\n  section Manana\n    Despertar: 5: Yo' },
  { type: 'gantt', mermaidType: 'gantt', header: 'gantt', sample: 'gantt\n  title Proyecto\n  dateFormat YYYY-MM-DD\n  section Fase 1\n  Tarea A :a1, 2024-01-01, 30d' },
  { type: 'pie', mermaidType: 'pie', header: 'pie', sample: 'pie title Mascotas\n  "Perros" : 42\n  "Gatos" : 58' },
  { type: 'quadrantChart', mermaidType: 'quadrantChart', header: 'quadrantChart', sample: 'quadrantChart\n  title Prioridad\n  x-axis Bajo --> Alto\n  y-axis Bajo --> Alto\n  A: [0.8, 0.8]\n  B: [0.2, 0.3]' },
  { type: 'requirement', mermaidType: 'requirement', header: 'requirementDiagram', sample: 'requirementDiagram\n  requirement req1 {\n    id: 1\n    text: Debe funcionar\n    risk: high\n    verifymethod: test\n  }' },
  { type: 'gitGraph', mermaidType: 'gitGraph', header: 'gitGraph', sample: 'gitGraph\n  commit\n  branch develop\n  commit\n  checkout main\n  merge develop' },
  { type: 'c4', mermaidType: 'c4', header: 'C4Context', sample: 'C4Context\n  title Sistema\n  Person(usuario, "Usuario")\n  System(app, "App")\n  Rel(usuario, app, "usa")' },
  { type: 'mindmap', mermaidType: 'mindmap', header: 'mindmap', sample: 'mindmap\n  root((Raiz))\n    Hijo A\n    Hijo B' },
  { type: 'timeline', mermaidType: 'timeline', header: 'timeline', sample: 'timeline\n  title Historia\n  2020 : Evento A\n  2021 : Evento B' },
  { type: 'kanban', mermaidType: 'kanban', header: 'kanban', sample: 'kanban\n  Todo\n    t1[Disenar]\n  Doing\n    t2[Construir]\n  Done\n    t3[Entregar]' },
  { type: 'sankey', mermaidType: 'sankey', header: 'sankey-beta', sample: 'sankey-beta\n\nA,B,10\nB,C,5' },
  { type: 'xychart', mermaidType: 'xychart', header: 'xychart-beta', sample: 'xychart-beta\n  title Ventas\n  x-axis [ene, feb, mar]\n  y-axis "USD" 0 --> 100\n  bar [30, 50, 80]\n  line [20, 40, 90]' },
  { type: 'block', mermaidType: 'block', header: 'block-beta', sample: 'block-beta\n  columns 3\n  a b c\n  d:3' },
  { type: 'packet', mermaidType: 'packet', header: 'packet-beta', sample: 'packet-beta\n  0-15: "Source Port"\n  16-31: "Dest Port"' },
  { type: 'architecture', mermaidType: 'architecture', header: 'architecture-beta', sample: 'architecture-beta\n  service api(server)[API]\n  service db(database)[DB]\n  api:R --> L:db' },
  { type: 'radar', mermaidType: 'radar', header: 'radar-beta', sample: 'radar-beta\n  axis a, b, c\n  curve x {1,2,3}\n  curve y {3,2,1}' },
  { type: 'treemap', mermaidType: 'treemap', header: 'treemap-beta', sample: 'treemap-beta\n  "Root"\n    "A": 10\n    "B": 20' },
  { type: 'venn', mermaidType: 'venn', header: 'venn-beta', sample: 'venn-beta\n  title Buena feature\n  set Deseable\n  set Factible\n  set Viable\n  union Deseable,Factible["Construible"]' },
  { type: 'wardley', mermaidType: 'wardley', header: 'wardley-beta', sample: 'wardley-beta\n  title Mapa\n  anchor Negocio [0.95, 0.63]\n  component Te [0.79, 0.61]\n  Negocio -> Te' },
  { type: 'cynefin', mermaidType: 'cynefin', header: 'cynefin-beta', sample: 'cynefin-beta\n  title Categorias\n  clear\n    "Precio estandar"\n  chaotic\n    "Crisis"\n  clear --> chaotic : "Complacencia"' },
  { type: 'usecase', mermaidType: 'usecase', header: 'usecase-beta', sample: 'usecase-beta\ndirection LR\nactor Cliente\nComprar("Comprar")\nCliente --> Comprar' },
  { type: 'agentflow', mermaidType: 'agentflow', header: 'agentflow-beta', sample: 'agentflow-beta TB\n  flow intake["Intake"]\n    receive["Recibir"]@{ shape: input }\n  end\n  flow output["Output"]\n    publish["Publicar"]@{ shape: action }\n  end\n  receive --> publish' },
  { type: 'swimlane', mermaidType: 'swimlane', header: 'swimlane-beta', sample: 'swimlane-beta LR\n  subgraph Cliente\n    pedir[Pedir]\n  end\n  subgraph Soporte\n    atender[Atender]\n  end\n  pedir --> atender' },
  { type: 'eventmodeling', mermaidType: 'eventmodeling', header: 'eventmodeling', sample: 'eventmodeling\n\ntimeframe 01 ui CartUI\ntimeframe 02 command AddItem\ntimeframe 03 event ItemAdded' },
  { type: 'ishikawa', mermaidType: 'ishikawa', header: 'ishikawa-beta', sample: 'ishikawa-beta\n  Foto borrosa\n  Proceso\n    Fuera de foco\n  Usuario\n    Manos temblorosas' },
  { type: 'railroad', mermaidType: 'railroad', header: 'railroad-ebnf-beta', sample: 'railroad-ebnf-beta\n  title Gramatica\n  expression = term "+" term ;\n  term = "a" ;' },
  { type: 'treeView', mermaidType: 'treeView', header: 'treeView-beta', sample: 'treeView-beta\n  src/\n    App.tsx\n    utils.ts' },
  { type: 'info', mermaidType: 'info', header: 'info', sample: 'info' },
];

export const DIAGRAM_TYPE_NAMES = DIAGRAM_TYPES.map((d) => d.type);
