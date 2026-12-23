import { useLayoutEffect, useRef, useState } from 'react';
import { useSelector } from 'react-redux';
import { selectLoc } from '../../store/localisationSlice';
import { fitSize, holidayText, scriptOf, signStyle } from '../../utils/signedName';
import './signedName.css';

const AT = 100; // px, the size of the hidden copies that are measured
const LARGEST = { jp: .84, kr: .8, ru: .6 }; // these letters are about square, next to the narrow League Gothic

// A name with its signature behind it, as large as fits on one line. `script` is only needed when the name itself does not tell.
function SignedName({ as = 'h1', name = '', script, max = 50, holidayScale = 1.08, holidayLetters = Infinity }) {
  const Tag = as;
  const locale = useSelector(selectLoc);
  const kind = script ?? scriptOf(name, locale);
  const { font, behind } = signStyle(kind);
  const holiday = behind === 'holiday' ? holidayText(name).slice(0, holidayLetters) : '';
  const largest = max * (LARGEST[kind] ?? 1);
  const box = useRef(null), line = useRef(null), signature = useRef(null);
  const [fit, setFit] = useState({ size: largest, wrap: false, holiday: largest * holidayScale });

  // Measures hidden copies at a fixed size: the visible ones change with the answer. Again when a web font arrives.
  // offsetWidth, because the ticket around it can be turned.
  useLayoutEffect(() => {
    const measure = () => {
      const room = box.current.clientWidth;
      if (!room) return;
      const main = fitSize({ width: line.current.offsetWidth, at: AT, room, max: largest });
      const second = signature.current ? fitSize({ width: signature.current.offsetWidth, at: AT, room, max: main.size * holidayScale, min: 1 }).size : 0;
      setFit(old => old.size === main.size && old.wrap === main.wrap && old.holiday === second ? old : { ...main, holiday: second });
    };
    measure();
    const observer = new ResizeObserver(measure);
    for (const element of [box.current, line.current, signature.current]) if (element) observer.observe(element);
    return () => observer.disconnect();
  }, [name, holiday, font, largest, holidayScale]);

  return (
    <div className='sn' ref={box}>
      <span className={`sn-measure ${font}`} ref={line} aria-hidden='true'>{name}</span>
      {holiday && <span className='sn-measure holiday-font' ref={signature} aria-hidden='true'>{holiday}</span>}
      <Tag className={`sn-line ${fit.wrap ? 'sn-wrap' : ''}`} style={{ fontSize: fit.size }}>
        {holiday && <i className='sn-holiday holiday-font' aria-hidden='true' style={{ fontSize: fit.holiday }}>{holiday}</i>}
        {behind === 'copy' && <i className={`sn-copy ${font}`} aria-hidden='true'>{name}</i>}
        <b className={font}>{name}</b>
      </Tag>
    </div>
  );
}

export default SignedName;
