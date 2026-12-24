export const isMelee = (unit: { range: number; melee?: boolean }): boolean =>
  unit.melee ?? unit.range === 1
