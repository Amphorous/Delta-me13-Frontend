import { IoMdSearch } from 'react-icons/io';
import { STAT_ALIASES, relicPieceIconUrl } from '../../layout/user screens/dashboard children/relicConstants';
import { setPictureTid } from '../../../utils/phoneRelics';

// Everything here works at once, the tiles behind the panel follow
function RelicFilter({ slots, typeFilter, onSlot, filter, onClearFilter, find, sortBy, sortOrder, onSort }) {
  const { mode, locked, toggleMode, text, onType, suggestions, allSets, loading, apply } = find;
  const searching = !!text.trim();
  const sets = searching ? suggestions : allSets.map(set => ({ label: set.name, filter: { field: 'setId', value: set.setId, displayLabel: set.name } }));
  const chosen = suggestion => filter?.field === 'setId' && filter.value === suggestion.filter.value;
  const empty = loading ? 'Loading names…' : searching ? 'Nothing found.' : mode === 'set' ? 'No sets.' : null;
  return (
    <div className='pr-filter'>
      <h3>Piece</h3>
      <div className='pr-pieces'>
        {slots.map(slot => <button type='button' key={slot.value} aria-pressed={typeFilter?.value === slot.value} onClick={() => onSlot(slot)}><img src={slot.icon} alt='' />{slot.label}</button>)}
      </div>
      <h3>Name</h3>
      <div className='ph-choice'>
        <button type='button' aria-pressed={mode === 'set'} onClick={() => mode !== 'set' && toggleMode()}>A set</button>
        <button type='button' aria-pressed={mode === 'relic'} disabled={locked} onClick={() => mode !== 'relic' && toggleMode()}>One relic</button>
      </div>
      <label className='pr-find'>
        <IoMdSearch />
        <input value={text} onChange={onType} placeholder={mode === 'set' ? 'set name…' : 'relic name…'} aria-label='Name' enterKeyHint='search' autoComplete='off' autoCapitalize='off' spellCheck={false} />
      </label>
      {filter?.field === 'tid' && <button type='button' className='pr-only' aria-pressed='true' onClick={onClearFilter}>Only {filter.displayLabel} ✕</button>}
      {mode === 'set'
        ? sets.length > 0 && (
          <div className='pr-sets'>
            {sets.map(set => (
              <button type='button' key={set.filter.value} aria-pressed={chosen(set)} onClick={() => chosen(set) ? onClearFilter() : apply(set)}>
                <img src={relicPieceIconUrl(setPictureTid(set.filter.value))} alt='' loading='lazy' onError={e => { e.currentTarget.style.visibility = 'hidden'; }} />{set.label}
              </button>
            ))}
          </div>
        )
        : suggestions.map(row => (
          <div className='pr-found' key={row.label}>
            <span>{row.label}</span>
            {row.variants?.map((variant, i) => <button type='button' key={variant.tid} aria-label={`${row.label}, ${variant.rarity} stars`} onClick={() => apply({ ...row, selectedIdx: i })}>{variant.rarity}★</button>)}
          </div>
        ))}
      {(mode === 'set' ? sets : suggestions).length === 0 && empty && <p>{empty}</p>}
      <h3>Order by</h3>
      <div className='pr-order'>
        {STAT_ALIASES.map(({ type, display }) => {
          const on = sortBy === type;
          return (
            <button type='button' key={type} aria-pressed={on} onClick={() => onSort(type, on && sortOrder === 'DESC' ? 'ASC' : 'DESC')}>
              {display}{on && <span aria-label={sortOrder === 'DESC' ? 'highest first' : 'lowest first'}> {sortOrder === 'DESC' ? '↓' : '↑'}</span>}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default RelicFilter;
