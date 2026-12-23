// The game's internal stat names, matched by a part of the name: [part, short name, long name].
// Order matters: "sp" is also inside "speed".
const STATS = [
  ['criticaldamage', 'CRIT DMG', 'CRIT DMG'],
  ['criticalchance', 'CRIT Rate', 'CRIT Rate'],
  ['attack', 'ATK', 'ATK'],
  ['break', 'Break', 'Break Effect'],
  ['defence', 'DEF', 'DEF'],
  ['fireaddedratio', 'Fire', 'Fire DMG'],
  ['iceaddedratio', 'Ice', 'Ice DMG'],
  ['imaginaryaddedratio', 'Imaginary', 'Imaginary DMG'],
  ['heal', 'Healing', 'Healing Boost'],
  ['elation', 'Elation', 'Elation DMG'],
  ['joy', 'Elation', 'Elation DMG'],
  ['hp', 'HP', 'HP'],
  ['physicaladdedratio', 'Physical', 'Physical DMG'],
  ['quantumaddedratio', 'Quantum', 'Quantum DMG'],
  ['speed', 'SPD', 'SPD'],
  ['statusprobability', 'Eff Hit', 'Eff. Hit Rate'],
  ['statusresistance', 'Eff RES', 'Eff. RES'],
  ['thunderaddedratio', 'Lightning', 'Lightning DMG'],
  ['windaddedratio', 'Wind', 'Wind DMG'],
  ['sp', 'Energy', 'Energy Regen'],
];

function find(statType) {
  const name = statType.toLowerCase();
  return STATS.find(([part]) => name.includes(part));
}

export function statShortName(statType) {
  return statType ? find(statType)?.[1] ?? statType : '';
}

export function statLongName(statType) {
  return statType ? find(statType)?.[2] ?? statType : '';
}
