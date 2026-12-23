const PERCENT = ['ratio', 'chance', 'resistance', 'probability', 'criticaldamage'];

// Crit value: twice the CRIT Rate plus the CRIT DMG of the substats.
export function relicCV(relic) {
  let rate = 0, damage = 0;
  for (const sub of relic?.subAffixes ?? []) {
    const type = sub?.type.toLowerCase() ?? '';
    if (type.includes('criticalchance')) rate = sub.value * 100;
    if (type.includes('criticaldamage')) damage = sub.value * 100;
  }
  return 2 * rate + damage;
}

// A stat the way the game shows it: 9.7%, 705, and one decimal for speed.
export function relicValue(value, statType = '') {
  if (!Number.isFinite(value)) return '–';
  const type = statType.toLowerCase();
  if (PERCENT.some(part => type.includes(part))) return `${(value * 100).toFixed(1)}%`;
  if (type.includes('speed')) return String(Number(value.toFixed(1)));
  return String(Math.floor(value));
}
