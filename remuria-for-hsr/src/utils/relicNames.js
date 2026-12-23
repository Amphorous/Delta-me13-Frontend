// Turns the relic catalogue into tid -> { relicName, setName }.
export function namesByTid({ sets = [], relics = [] }) {
  const setNames = new Map(sets.map(set => [set.setId, set.name]));
  return new Map(relics.map(relic => [relic.tid, { relicName: relic.name, setName: setNames.get(relic.setId) ?? 'Unknown' }]));
}
