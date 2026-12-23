import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { MdDeleteOutline, MdOutlineEdit, MdVisibility, MdVisibilityOff } from 'react-icons/md';
import { createBuild, deleteBuild, getAllBuilds, hideBuild, renameBuild } from '../../../utils/buildsApi';
import { buildKey, buildLabel, groupByCharacter } from '../../../utils/phoneBuilds';
import { displayBuildName, MAX_BUILD_NAME_LENGTH } from '../../layout/user screens/dashboard children/builds/buildConstants';
import { BOUNCY } from '../springs';
import { BuildLine, ColourBox, Face } from './parts';
import { useCharacterNames } from './useCharacterNames';

function NameForm({ start, busy, onSave, onCancel }) {
  const [name, setName] = useState(start);
  return (
    <form onSubmit={e => { e.preventDefault(); if (name.trim()) onSave(name.trim()); }}>
      <div><input autoFocus value={name} maxLength={MAX_BUILD_NAME_LENGTH} onChange={e => setName(e.target.value)} placeholder='New build name…' aria-label='Build name' autoComplete='off' /></div>
      <div className='pb-acts'><button type='button' className='pb-word' onClick={onCancel}>Cancel</button><button type='submit' className='pb-word' disabled={busy || !name.trim()}>Save</button></div>
    </form>
  );
}

function Row({ build, mode, busy, onMode, onRename, onCopy, onHide, onDelete }) {
  const label = buildLabel(build);
  return (
    <ColourBox avatarId={build.avatarId} className={`pb-row ${mode === 'delete' ? 'pb-ask' : ''} ${build.isHidden ? 'pb-hidden' : ''}`} aria-busy={busy}>
      {mode === 'name' ? <NameForm start={build.isStatic ? '' : displayBuildName(build.buildName) ?? ''} busy={busy} onSave={build.isStatic ? onCopy : onRename} onCancel={() => onMode(null)} />
        : mode === 'delete' ? (
          <>
            <div><b>Delete “{label}”?</b><p className='ph-sub'>This cannot be undone.</p></div>
            <div className='pb-acts'><button type='button' className='pb-word' onClick={() => onMode(null)}>Keep</button><button type='button' className='pb-word' disabled={busy} onClick={onDelete}>Delete</button></div>
          </>
        ) : (
          <>
            <div><BuildLine build={build} date={false} /><p className='ph-sub'>{build.isHidden && 'Hidden · '}CV {(build.cv ?? 0).toFixed(1)}</p></div>
            <div className='pb-acts'>
              {build.isStatic ? <button type='button' className='pb-word' disabled={busy} onClick={() => onMode('name')}>Save copy</button>
                : <button type='button' disabled={busy} onClick={() => onMode('name')} aria-label={`Rename ${label}`}><MdOutlineEdit /></button>}
              <button type='button' disabled={busy} onClick={onHide} aria-label={`${build.isHidden ? 'Show' : 'Hide'} ${label}`}>{build.isHidden ? <MdVisibilityOff /> : <MdVisibility />}</button>
              {!build.isStatic && <button type='button' disabled={busy} className='pb-red' onClick={() => onMode('delete')} aria-label={`Delete ${label}`}><MdDeleteOutline /></button>}
            </div>
          </>
        )}
    </ColourBox>
  );
}

const NONE = [];

// The owner's own builds, hidden ones too, so it loads its own list.
function ManagePanel({ uid, onChanged }) {
  const [builds, setBuilds] = useState(null); // null: loading, 'error'
  const [open, setOpen] = useState(null); // { key, mode: 'name' | 'delete' }
  const [busy, setBusy] = useState(null);
  const [message, setMessage] = useState(null); // { text, bad }
  const names = useCharacterNames(Array.isArray(builds) ? builds : NONE);

  const load = useCallback(() => getAllBuilds(uid).then(setBuilds).catch(() => setBuilds(old => old ?? 'error')), [uid]);
  useEffect(() => { load(); }, [load]);

  async function run(build, done, request, newName) {
    setBusy(buildKey(build));
    setMessage(null);
    try {
      await request();
      setOpen(null);
      await load();
      onChanged(build, newName);
      setMessage({ text: done });
    } catch (err) {
      const reason = err.response?.data?.message; // Celestia says why, for example that the name is taken
      setMessage({ text: reason || 'That did not work. Please try again.', bad: true });
    } finally {
      setBusy(null);
    }
  }

  if (builds === null) return <div className='pb-scroll' role='status'>Loading your builds…</div>;
  if (builds === 'error') return <div className='pb-scroll'>Your builds could not be loaded. Please try again in a minute.</div>;

  return (
    <>
      <div className='pb-scroll'>
        {!builds.length && <p>No builds.</p>}
        <AnimatePresence initial={false}>
          {groupByCharacter(builds).map(group => (
            <motion.section layout='position' transition={BOUNCY} key={group.avatarId} exit={{ opacity: 0 }}>
              <h3 className='pb-group'><Face avatarId={group.avatarId} />{names.get(group.avatarId)?.title ?? '…'}</h3>
              <AnimatePresence initial={false}>
                {group.builds.map(build => {
                  const key = buildKey(build), id = { uid, avatarId: build.avatarId };
                  return (
                    <motion.div layout='position' transition={BOUNCY} key={key} initial={{ scale: .9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ x: -420, rotate: -6, transition: { duration: .2, ease: 'easeIn' } }}>
                      <Row build={build} mode={open?.key === key ? open.mode : null} busy={busy !== null} onMode={mode => { setMessage(null); setOpen(mode && { key, mode }); }}
                        onRename={name => run(build, 'Renamed.', () => renameBuild({ ...id, buildNameOld: build.buildName, buildNameNew: name }), name)}
                        onCopy={name => run(build, 'Saved as a new build.', () => createBuild({ ...id, buildName: name }))}
                        onHide={() => run(build, build.isHidden ? 'Visible again.' : 'Hidden from your page.', () => hideBuild({ ...id, buildName: build.buildName, isStatic: build.isStatic, hide: !build.isHidden }))}
                        onDelete={() => run(build, 'Build deleted.', () => deleteBuild({ ...id, buildName: build.buildName }))} />
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </motion.section>
          ))}
        </AnimatePresence>
      </div>
      <div role='status'>{message && <p className={`pb-message ${message.bad ? 'pb-bad' : ''}`}>{message.text}</p>}</div>
    </>
  );
}

export default ManagePanel;
