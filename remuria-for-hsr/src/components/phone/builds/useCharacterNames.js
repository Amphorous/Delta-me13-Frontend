import { useEffect, useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import { selectLoc } from '../../../store/localisationSlice';
import { selectJpKanjiMode } from '../../../store/settingsSlice';
import { resolveRubyText, translateHash } from '../../../utils/hashTranslation';
import { characterTitle } from '../../../utils/phoneBuilds';

// avatarId -> { avatarId, name, title }. name is the full text to search in (in Japanese with both kanji and
// reading), title is what is shown. Both are null until the translation is there.
export function useCharacterNames(builds) {
  const locale = useSelector(selectLoc);
  const kanji = useSelector(selectJpKanjiMode);
  const [names, setNames] = useState({ locale, byHash: {} });
  const hashes = useMemo(() => [...new Set(builds.map(b => b.avatarInfo?.AvatarNameHash).filter(Boolean))].join(), [builds]);

  useEffect(() => {
    let cancelled = false;
    const list = hashes ? hashes.split(',') : [];
    Promise.all(list.map(hash => translateHash(locale, hash))).then(texts => {
      if (!cancelled) setNames({ locale, byHash: Object.fromEntries(list.map((hash, i) => [hash, texts[i]])) });
    });
    return () => { cancelled = true; };
  }, [locale, hashes]);

  return useMemo(() => new Map(builds.map(({ avatarId, avatarInfo }) => {
    const name = (names.locale === locale && names.byHash[avatarInfo?.AvatarNameHash]) || null;
    return [avatarId, { avatarId, name, title: name && characterTitle(locale === 'jp' ? resolveRubyText(name, kanji) : name) }];
  })), [builds, names, locale, kanji]);
}
