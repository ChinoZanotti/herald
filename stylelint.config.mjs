// Reglas de CSS para que todo respete el sistema de diseño de Herald (ver src/design-system/README.md).
// Solo reglas nativas de stylelint, sin plugins. tokens.css (generado) es la única excepción.

/** @type {import('stylelint').Config} */
export default {
  ignoreFiles: ['dist/**', 'src/design-system/tokens.css'],
  // Donde se definen las variables: avisa si un var(--nombre) no existe.
  referenceFiles: [
    'src/design-system/tokens.css',
    'src/design-system/base.css',
    'src/design-system/components/boxes.css',
  ],
  rules: {
    // Colores: siempre var(--color-*)
    'color-no-hex': [true, { message: 'Usar un token de color: var(--color-*)' }],
    'color-named': ['never', { message: 'Usar un token de color: var(--color-*)' }],
    'function-disallowed-list': [
      ['rgb', 'rgba', 'hsl', 'hsla', 'hwb', 'lab', 'lch', 'oklab', 'oklch', 'color'],
      { message: 'Usar un token de color: var(--color-*)' },
    ],
    // Texto: siempre una clase .type-* en el markup
    'property-disallowed-list': [
      ['font-size', 'line-height', 'font-weight', 'font-family', 'font'],
      { message: 'Usar una clase .type-* (tokens.css) en vez de fijar la tipografía' },
    ],
    // Duraciones: siempre var(--duration-*)
    'declaration-property-value-disallowed-list': [
      {
        '/^(transition|animation)(-duration|-delay)?$/': [/(^|[\s,(])\d*\.?\d+m?s\b/],
      },
      { message: 'Usar un token de duración: var(--duration-*)' },
    ],
    // Sin !important salvo la regla global de reduced-motion
    'declaration-no-important': true,
    // Errores de escritura
    'property-no-unknown': true,
    'declaration-block-no-duplicate-properties': true,
    'no-unknown-animations': true,
    'no-unknown-custom-properties': true,
  },
}
