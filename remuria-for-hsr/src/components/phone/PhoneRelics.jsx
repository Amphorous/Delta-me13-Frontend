import { useState } from 'react';
import { MdArrowBackIosNew, MdArrowForwardIos } from 'react-icons/md';
import { isWithinLastDay } from '../../utils/dates';
import { sortLabel } from '../../utils/phoneText';
import { relicCV, relicValue } from '../../utils/relicStats';
import { statShortName } from '../../utils/statNames';
import { STAT_ALIASES, relicPieceIconUrl, statIconGetter } from '../layout/user screens/dashboard children/relicConstants';
import Sheet from './Sheet';

function RelicTicket({ relic, name, showCV, sortBy }) {
  return (
    <article className='ph-tear'>
      <div>
        <div className='ph-relic-top'>
          <img src={relicPieceIconUrl(relic.tid)} alt='' loading='lazy' />
          <div>
            {showCV && <>CV<p className='ph-cv'>{relicCV(relic).toFixed(1)}</p></>}
            {isWithinLastDay(relic.creationDate) && <p className='ph-new'>NEW</p>}
          </div>
        </div>
        <h2 className='ph-relic-name'>{name ?? '…'}</h2>
        <p className={`ph-sub ${sortBy === relic.mainType ? 'ph-sorted' : ''}`}>
          +{relic.level === 'null' || relic.level == null ? 0 : relic.level} · {statShortName(relic.mainType)} {relicValue(relic.mainValue, relic.mainType)}
        </p>
      </div>
      <div className='ph-subs'>
        {(relic.subAffixes ?? []).filter(Boolean).map(sub => (
          <span key={sub.type} className={sortBy === sub.type ? 'ph-sorted' : ''}>
            <img src={statIconGetter(sub.type)} alt={statShortName(sub.type)} title={statShortName(sub.type)} />{relicValue(sub.value, sub.type)}
          </span>
        ))}
      </div>
    </article>
  );
}

function EmptyTicket({ children }) {
  return <div className='ph-stub'><div>{children}</div><div>VOID</div></div>;
}

function SetSheet({ open, onClose, find, filter, onClear }) {
  const { mode, locked, toggleMode, text, onType, suggestions, allSets, loading, apply } = find;
  const pick = suggestion => { apply(suggestion); onClose(); };
  const rows = text.trim() ? suggestions
    : mode === 'set' ? allSets.map(s => ({ label: s.name, filter: { field: 'setId', value: s.setId, displayLabel: s.name } })) : [];
  return (
    <Sheet title='Show only' open={open} onClose={onClose}>
      <div className='ph-choice'>
        <button type='button' aria-pressed={mode === 'set'} onClick={() => mode !== 'set' && toggleMode()}>A set</button>
        <button type='button' aria-pressed={mode === 'relic'} disabled={locked} className='disabled:opacity-50' onClick={() => mode !== 'relic' && toggleMode()}>One relic</button>
      </div>
      <div className='ph-search ph-glass'>
        <input value={text} onChange={onType} aria-label='Name' placeholder={mode === 'set' ? 'Set name' : 'Relic name'} autoComplete='off' />
      </div>
      {filter && <button type='button' className='ph-main' onClick={() => { onClear(); onClose(); }}>Stop showing only {filter.displayLabel}</button>}
      <div className='ph-results'>
        {rows.map(row => row.variants
          ? <div key={row.label}>
              <span className='flex-1'>{row.label}</span>
              {row.variants.map((variant, i) => (
                <button type='button' key={variant.tid} className='ph-stars' aria-label={`${row.label}, ${variant.rarity} stars`} onClick={() => pick({ ...row, selectedIdx: i })}>{variant.rarity}★</button>
              ))}
            </div>
          : <button type='button' key={row.filter.value} aria-pressed={filter?.value === row.filter.value} onClick={() => pick(row)}>{row.label}</button>)}
        {!rows.length && <p>{loading ? 'Loading names…' : text.trim() || mode === 'set' ? 'Nothing found.' : 'Type a relic name.'}</p>}
      </div>
    </Sheet>
  );
}

function SortSheet({ open, onClose, sortBy, sortOrder, onSort }) {
  return (
    <Sheet title='Sort by' open={open} onClose={onClose}>
      <div className='ph-choice'>
        <button type='button' aria-pressed={sortOrder === 'DESC'} onClick={() => onSort(sortBy, 'DESC')}>Highest first ↓</button>
        <button type='button' aria-pressed={sortOrder === 'ASC'} onClick={() => onSort(sortBy, 'ASC')}>Lowest first ↑</button>
      </div>
      <div className='ph-options'>
        {STAT_ALIASES.map(({ type, display }) => (
          <button type='button' key={type} aria-pressed={sortBy === type} onClick={() => { onSort(type, sortOrder); onClose(); }}>{display}</button>
        ))}
      </div>
    </Sheet>
  );
}

// The relics page on a phone. DashboardsRelics holds the data and the filters, this only shows them.
function PhoneRelics({ relics, names, showCV, slots, typeFilter, onSlot, filter, onClearFilter, find, sortBy, sortOrder, onSort, range, canGoPrev, canGoNext, onPage }) {
  const [sheet, setSheet] = useState(null);
  const close = () => setSheet(null);
  return (
    <>
      <div className='ph-list'>
        {relics === null
          ? <div className='ph-pair' role='status' aria-label='Loading relics'>{Array.from({ length: 6 }, (_, i) => <div key={i} className='ph-wait' />)}</div>
          : relics === 'error' ? <EmptyTicket>The relics could not be loaded. Please try again in a minute.</EmptyTicket>
          : !relics?.length ? <EmptyTicket>No relics</EmptyTicket>
          : <div className='ph-pair'>
              {relics.map((record, i) => <RelicTicket key={record.relic.relicId ?? i} relic={record.relic} name={names.get(record.relic.tid)?.relicName} showCV={showCV} sortBy={sortBy} />)}
            </div>}
        {(canGoPrev || canGoNext) && relics !== null && (
          <div className='ph-pager'>
            <button type='button' className='ph-round' disabled={!canGoPrev} onClick={() => onPage(-1)} aria-label='Previous page'><MdArrowBackIosNew /></button>
            <span>{range}</span>
            <button type='button' className='ph-round' disabled={!canGoNext} onClick={() => onPage(1)} aria-label='Next page'><MdArrowForwardIos /></button>
          </div>
        )}
      </div>
      <div className='ph-filters ph-glass'>
        {slots.map(slot => (
          <button type='button' key={slot.value} aria-label={slot.label} aria-pressed={typeFilter?.value === slot.value} onClick={() => onSlot(slot)}><img src={slot.icon} alt='' /></button>
        ))}
        <button type='button' className='ph-word' aria-pressed={!!filter} onClick={() => setSheet('set')}>Set</button>
        <button type='button' className='ph-word' onClick={() => setSheet('sort')} aria-label={`Sort, now by ${sortLabel(sortBy, sortOrder)}`}>{sortLabel(sortBy, sortOrder)}</button>
      </div>
      <SetSheet open={sheet === 'set'} onClose={close} find={find} filter={filter} onClear={onClearFilter} />
      <SortSheet open={sheet === 'sort'} onClose={close} sortBy={sortBy} sortOrder={sortOrder} onSort={onSort} />
    </>
  );
}

export default PhoneRelics;
