import { useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { IoMdClose, IoMdSearch } from 'react-icons/io';
import { findCharacters, nextFilter } from '../../../utils/phoneBuilds';
import { ELEMENT_OPTIONS, PATH_OPTIONS } from '../../layout/user screens/dashboard children/builds/buildConstants';
import { BOUNCY } from '../springs';
import { Face } from './parts';

function Options({ title, options, kind, draft, present, onPick }) {
  return (
    <>
      <h3>{title}</h3>
      <div className='pb-options'>
        {options.map(({ value, label, icon }) => (
          <button type='button' key={value} aria-pressed={draft[kind] === value} disabled={!present.has(value) && draft[kind] !== value} onClick={() => onPick(kind, value)}><img src={icon} alt='' />{label}</button>
        ))}
      </div>
    </>
  );
}

// draft is what is chosen here and not applied yet
function FilterPanel({ builds, names, draft, onDraft }) {
  const [text, setText] = useState('');
  const input = useRef(null), row = useRef(null);
  const characters = findCharacters(text, [...new Set(builds.map(b => b.avatarId))].map(id => names.get(id)));
  const pick = (kind, value) => onDraft(nextFilter(draft, kind, value));

  function onType(value) {
    setText(value);
    row.current.scrollLeft = 0;
  }

  return (
    <div className='pb-scroll'>
      <h3>Character</h3>
      <label className='pb-find'>
        <IoMdSearch />
        <input ref={input} value={text} onChange={e => onType(e.target.value)} placeholder='character name…' aria-label='Find a character' enterKeyHint='search' autoComplete='off' autoCapitalize='off' spellCheck={false}
          onKeyDown={e => { if (e.key === 'Enter' && text.trim() && characters[0] && characters[0].avatarId !== draft.avatarId) pick('avatarId', characters[0].avatarId); }} />
        {text && <button type='button' onClick={() => { onType(''); input.current.focus(); }} aria-label='Clear the search'><IoMdClose /></button>}
      </label>
      <div className='pb-people' ref={row}>
        <AnimatePresence initial={false} mode='popLayout'>
          {characters.map(({ avatarId, title }) => (
            <motion.button type='button' layout='position' key={avatarId} aria-pressed={draft.avatarId === avatarId} onClick={() => pick('avatarId', avatarId)}
              initial={{ scale: .6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: .6, opacity: 0, transition: { duration: .1 } }} transition={BOUNCY}>
              <Face avatarId={avatarId} /><span>{title ?? '…'}</span>
            </motion.button>
          ))}
        </AnimatePresence>
        {!characters.length && <p>No character with that name.</p>}
      </div>
      <Options title='Path' options={PATH_OPTIONS} kind='path' draft={draft} present={new Set(builds.map(b => b.avatarInfo?.AvatarBaseType))} onPick={pick} />
      <Options title='Element' options={ELEMENT_OPTIONS} kind='element' draft={draft} present={new Set(builds.map(b => b.avatarInfo?.Element))} onPick={pick} />
    </div>
  );
}

export default FilterPanel;
