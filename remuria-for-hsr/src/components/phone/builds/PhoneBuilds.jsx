import { useMemo, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { useSelector } from 'react-redux';
import { useOutletContext, useParams } from 'react-router';
import { buildKey, viewBuilds } from '../../../utils/phoneBuilds';
import Sheet from '../Sheet';
import BuildBar from './BuildBar';
import BuildTicket from './BuildTicket';
import FilterPanel from './FilterPanel';
import ListPanel from './ListPanel';
import ManagePanel from './ManagePanel';
import { useCharacterNames } from './useCharacterNames';
import { usePhoneBuilds } from './usePhoneBuilds';
import './builds.css';

const NONE = [];

function Empty({ children, action }) {
  return <div className='pb-empty'><div className='ph-stub'><div>{children}</div><div>VOID</div></div>{action}</div>;
}

// The builds page on a phone. Picked mockup: docs/design/phone-builds.html, round 6 A.
function PhoneBuilds() {
  const { uid } = useParams();
  const { refreshKey, bumpRefresh } = useOutletContext() ?? {};
  const isOwner = useSelector(state => Array.isArray(state.bindings?.hsr) && state.bindings.hsr.includes(uid));
  const { builds, complete, failed } = usePhoneBuilds(uid, refreshKey);
  const names = useCharacterNames(builds ?? NONE);

  const [filter, setFilter] = useState({});
  const [draft, setDraft] = useState({});
  const [order, setOrder] = useState('DESC');
  const [chosen, setChosen] = useState(null); // buildKey
  const [direction, setDirection] = useState(1);
  const [turned, setTurned] = useState(false);
  const [panel, setPanel] = useState(null); // 'list' | 'filter' | 'manage'

  const view = useMemo(() => viewBuilds(builds ?? NONE, filter, order), [builds, filter, order]);
  const at = Math.max(0, view.findIndex(b => buildKey(b) === chosen));
  const build = view[at];

  function go(next) {
    if (!next || next === build) return;
    setDirection(view.indexOf(next) > at ? 1 : -1);
    setChosen(buildKey(next));
  }
  const step = way => go(view[at + way]);
  const back = () => setPanel(build ? 'list' : null); // Filter and Manage return to the list they came from

  function openFilter() {
    setDraft(filter);
    setPanel('filter');
  }

  function applyFilter() {
    setFilter(draft);
    setPanel('list');
  }

  function turnOrder() {
    setChosen(build && buildKey(build)); // stay on this build while the list turns around
    setOrder(order === 'DESC' ? 'ASC' : 'DESC');
  }

  function onChanged(changed, newName) {
    if (newName && chosen === buildKey(changed)) setChosen(buildKey({ ...changed, buildName: newName }));
    bumpRefresh?.(); // loads the list again
  }

  const matches = panel === 'filter' ? viewBuilds(builds ?? NONE, draft, order).length : 0;
  const filtered = Object.keys(filter).length > 0;
  const sheet = {
    list: {
      title: 'All builds',
      content: <ListPanel builds={view} build={build} names={names} filter={filter} order={order} isOwner={isOwner} complete={complete} onPick={b => { setPanel(null); go(b); }} onFilter={openFilter} onOrder={turnOrder} onManage={() => setPanel('manage')} />,
      action: <button type='button' className='pb-done' onClick={() => setPanel(null)}>Done</button>,
    },
    filter: {
      title: 'Filter',
      content: <FilterPanel builds={builds ?? NONE} names={names} draft={draft} onDraft={setDraft} />,
      action: <button type='button' className='pb-done' onClick={back}>Cancel</button>,
      footer: (
        <>
          {Object.keys(draft).length > 0 && <button type='button' className='ph-main pb-quiet' onClick={() => setDraft({})}>Clear</button>}
          <button type='button' className='ph-main' disabled={!matches} onClick={applyFilter}>{matches ? `Show ${matches} ${matches === 1 ? 'build' : 'builds'}` : 'No builds match'}</button>
        </>
      ),
    },
    manage: {
      title: 'Manage builds',
      content: <ManagePanel uid={uid} onChanged={onChanged} />,
      action: <button type='button' className='pb-done' onClick={back}>{build ? 'Back to list' : 'Done'}</button>,
    },
  }[panel];

  return (
    <MotionConfig reducedMotion='user'>
      {builds === null ? (failed ? <Empty>The builds could not be loaded. Please try again in a minute.</Empty> : <div className='pb-wait ph-wait' role='status' aria-label='Loading builds' />)
        : !build ? (
          <Empty action={filtered ? <button type='button' className='ph-main' onClick={() => setFilter({})}>Show all builds</button> : isOwner && <button type='button' className='ph-main' onClick={() => setPanel('manage')}>Manage builds</button>}>
            {filtered ? 'No builds match your filter' : 'No builds'}
          </Empty>
        ) : (
          <>
            {failed && <p className='pb-message pb-bad' role='status'>Not every build could be loaded. Tap refresh to try again.</p>}
            <BuildTicket build={build} next={view[at + 1]} title={names.get(build.avatarId)?.title} direction={direction} turned={turned} onTurn={() => setTurned(!turned)} onStep={step} hasPrevious={at > 0} hasNext={at < view.length - 1} />
            <BuildBar builds={view} build={build} title={names.get(build.avatarId)?.title} direction={direction} complete={complete} filter={filter} onStep={step} onOpen={() => setPanel('list')} />
          </>
        )}
      <Sheet title={sheet?.title} open={panel !== null} onClose={() => setPanel(null)} action={sheet?.action} footer={sheet?.footer}>{sheet?.content}</Sheet>
    </MotionConfig>
  );
}

export default PhoneBuilds;
