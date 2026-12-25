# Sistema de diseño de Herald (código)

Implementación en el repo del sistema de diseño de Herald. La referencia visual (componentes, pantallas, assets) vive en el artifact "Herald design system"; acá está lo que usa la app.

| Archivo | Qué es |
|---|---|
| `tokens.json` | Copia fiel de los tokens del sistema. **Única fuente de verdad.** |
| `tokens.css` | Generado desde `tokens.json` con `npm run tokens`. No editar a mano; CI falla si no coincide. Define `@font-face`, variables CSS (tema oscuro en `:root`, claro en `:root[data-theme="light"]`) y las clases `.type-*`. |
| `base.css` | Reset, foco, utilidades (`h-sr`, `h-row`, `h-stack`…) y `prefers-reduced-motion`. |
| `fonts/` | Atkinson Hyperlegible Next 400/600/800 (woff2) y su licencia `OFL.txt`. |
| `brand/` | Logo, ícono chico y dorso de carta (SVG multicolor, se usan con `<img>` importado). |
| `icons/Icon.jsx` | Íconos de trazo como JSX: `<Icon name="shuffle" />`. |

## Componentes

`components/`: `Button`, `Screen`, `ScreenTitle` (título que recibe el foco al entrar a una pantalla), `TopBar` (`onBack` suma la flecha para volver; muy angosta y sin flecha, muestra solo el logo), `BottomBar` (`note` avisa sobre la acción), `NationCard`, `NationRow` (la misma carta en fila), `PlayerRow` (un jugador o el Bot, lo que le tocó, sus acciones y si empieza), `Complexity`, `Aggression`, `Badge`, `CardSlot` (ocupa el alto libre de la pantalla de sorteo y la carta crece hasta llenarlo), `CardBack`, `EmptyCard`, `Progress`, `TurnCounter` (turno actual y cuántos quedan), `Tally` (marcador: `items` con `label`, `value` y `total`), `ChecklistSection` (grupo de pasos que se abre y se cierra) y `ChecklistItem` (un paso para marcar), `GameIcon` (símbolos del juego redibujados, siempre con su nombre al lado), `GameText` (texto que suma esos símbolos a sus palabras, según `gameTerms.js`; `List` y `FilterSummary` lo usan con `gameTerms`), `Switch`, `Stepper` (número entre dos límites), `TextField` (texto de una línea, con el error debajo), `Chip`, `LevelSelector` (niveles de una escala que se prenden y se apagan), `BottomSheet` (panel modal con `<dialog>`; `useBackToClose` hace que Atrás cierre la capa de arriba, sea un panel o una pantalla), `List` (datos o pasos con título y una frase; `action` suma un botón o enlace al lado), `SegmentedControl` (una opción entre pocas), `OptionList` (una opción entre varias con explicación), `NationChoices` (cartas medianas para elegir una nación), `Callout` (aviso dentro del contenido), `Banner` (aviso fijo arriba del contenido, con una acción), `Steps` (pasos numerados), `DrawList` (nombres entre los que se sortea, con uno marcado), `FilterSummary` (botón que abre un panel y resume lo elegido; con `dialog={false}`, lleva a otra pantalla), `ToastRegion` (aviso sobre la barra; con `inContent`, dentro del contenido, antes de lo que no debe tapar). Se importan desde `index.js`. Para verlos todos en ambos temas: `npm run dev` y abrir `/herald/?gallery`.

## Reglas

Las hacen cumplir `npm run lint` (stylelint + ESLint) y CI. El detalle está en la sección "Sistema de diseño" de `CLAUDE.md`.

- Colores, espacios, radios, sombras, tamaños y duraciones: siempre `var(--token)`. Nada de hex, px de diseño ni duraciones escritas a mano.
- Texto: siempre con una clase `.type-*` (`type-display`, `type-title-l`, `type-title`, `type-body`, `type-body-strong`, `type-label`, `type-small`, `type-caption`). Nunca fijar `font-size` en un componente.
- Clases de componentes con prefijo `h-`, un `.css` junto a cada `.jsx`.
- Área táctil mínima `--size-tap` (48 px). Nunca transmitir información solo con color.
- Íconos nuevos: copiar el trazo del SVG original del sistema a `Icon.jsx` (revisar que no tenga `script`, `on*`, `foreignObject`, `href` ni `style`).
- Para cambiar un token: actualizar `tokens.json` (igual que en el artifact), correr `npm run tokens` y commitear ambos archivos.
