import { useSelector } from 'react-redux';
import { selectLoc } from '../../../store/localisationSlice';
import { slotDisplayName, parseTid, relicPieceIconUrl, statIconGetter } from '../../layout/user screens/dashboard children/relicConstants';
import { isWithinLastDay } from '../../../utils/dates';
import { gradeColours } from '../../../utils/phoneRelics';
import { relicCV, relicValue } from '../../../utils/relicStats';
import { scriptOf, signStyle } from '../../../utils/signedName';
import { statShortName } from '../../../utils/statNames';
import Wearers from './Wearers';

const levelOf = relic => `+${relic.level === 'null' || relic.level == null ? 0 : relic.level}`;
const substats = relic => (relic.subAffixes ?? []).filter(Boolean);

const Cv = ({ relic }) => <div className='pr-cv'><small>CV</small>{relicCV(relic).toFixed(1)}</div>;
const New = () => <span className='pr-new'>NEW</span>;

export function RelicTile({ record, name, showCV, sortBy, hidden, onOpen }) {
  const { relic, builds } = record, fresh = isWithinLastDay(relic.creationDate);
  return (
    <article className={`pr-tile ${showCV ? 'pr-graded' : ''}`} style={{ ...gradeColours(relic, showCV), visibility: hidden ? 'hidden' : undefined }} data-relic={relic.relicId}>
      <div className='pr-top'>
        <div className='pr-row'>
          <img src={relicPieceIconUrl(relic.tid)} alt='' loading='lazy' draggable={false} />
          {showCV && <Cv relic={relic} />}
        </div>
        <h2>{name ?? '…'}</h2>
        <p className={`ph-sub ${sortBy === relic.mainType ? 'pr-hit' : ''}`}>{levelOf(relic)} · {statShortName(relic.mainType)} {relicValue(relic.mainValue, relic.mainType)}</p>
        {(builds?.length > 0 || fresh) && <div className='pr-meta'><Wearers builds={builds} />{fresh && <New />}</div>}
      </div>
      <div className='pr-stub'>
        {substats(relic).map(sub => (
          <span key={sub.type} className={sortBy === sub.type ? 'pr-hit' : ''}>
            <img src={statIconGetter(sub.type)} alt={statShortName(sub.type)} />{relicValue(sub.value, sub.type)}
          </span>
        ))}
      </div>
      <button type='button' className='pr-open' onClick={onOpen} aria-label={`Open ${name ?? 'this relic'}`} />
    </article>
  );
}

// The inside of the large ticket
export function LargeRelic({ record, name, setName, showCV, sortBy }) {
  const { relic, builds } = record;
  const [rarity, , piece] = parseTid(relic.tid) ?? [];
  const script = scriptOf(name ?? '', useSelector(selectLoc));
  const picture = relicPieceIconUrl(relic.tid);
  return (
    <>
      <div className='pr-pic'>
        <img className='pr-ghost' src={picture} alt='' draggable={false} />
        <img className='pr-relic' src={picture} alt='' draggable={false} />
        <div className='pr-face'>
          <div className='pr-head'>
            <div className='pr-words'>
              <span className='pr-piece holiday-font' aria-hidden='true'>{slotDisplayName(piece)}</span>
              <h2 className={`${signStyle(script).font} pr-${script} ${name?.length > 30 ? 'pr-long' : ''}`}>{name ?? '…'}</h2>
            </div>
            {showCV && <Cv relic={relic} />}
          </div>
          <div className='pr-meta'>
            <span className={`pr-main ${sortBy === relic.mainType ? 'pr-hit' : ''}`}><img src={statIconGetter(relic.mainType)} alt='' />{statShortName(relic.mainType)} {relicValue(relic.mainValue, relic.mainType)}</span>
            <span>{levelOf(relic)}</span>
            {rarity && <span className='pr-stars' role='img' aria-label={`${rarity - 1} stars`}>{'★'.repeat(rarity - 1)}</span>}
            {isWithinLastDay(relic.creationDate) && <New />}
          </div>
          <div className='pr-meta'><span>{setName}</span><Wearers builds={builds} /></div>
        </div>
      </div>
      <div className='pr-four'>
        {substats(relic).map(sub => <div key={sub.type} className={sortBy === sub.type ? 'pr-hit' : ''}><b>{relicValue(sub.value, sub.type)}</b><span>{statShortName(sub.type)}</span></div>)}
      </div>
    </>
  );
}
