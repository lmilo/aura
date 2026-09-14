/** Mapea el nombre real de la familia (sembrado en la base) a su token de color. */
const COLOR_POR_FAMILIA: Record<string, string> = {
  Café: 'var(--familia-cafe)',
  'Flores de páramo': 'var(--familia-paramo)',
  'Madera y humo': 'var(--familia-madera)',
  'Cítricos del Caribe': 'var(--familia-citricos)',
  Especias: 'var(--familia-especias)'
}

export function colorFamilia(nombre: string): string {
  return COLOR_POR_FAMILIA[nombre] ?? 'var(--tinta-tenue)'
}
