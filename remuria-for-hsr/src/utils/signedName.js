// How a name is signed, per script. The same treatments as the name on the computer's build card (BuildDetailCard.jsx):
// Latin is League Gothic with Holiday, Japanese, Korean and Russian get a shifted copy of themselves, Chinese and Thai one layer.
export const NAME_FONT_CLASS_BY_LOCALE = {
  jp: 'dotgothic16-font',
  kr: 'gasoek-one-font',
  cn: 'liu-jian-mao-cao-font',
  tw: 'liu-jian-mao-cao-font',
  th: 'pattaya-font',
  ru: 'press-start-2p-font',
};

// Players choose their own name, so it can be in any script, whatever language the site is in
export function scriptOf(name, locale) {
  if (/[\u3040-\u30ff]/.test(name)) return 'jp';
  if (/[\u1100-\u11ff\u3130-\u318f\uac00-\ud7af]/.test(name)) return 'kr';
  if (/\p{Script=Han}/u.test(name)) return ['jp', 'cn', 'tw'].includes(locale) ? locale : 'cn';
  if (/\p{Script=Thai}/u.test(name)) return 'th';
  if (/\p{Script=Cyrillic}/u.test(name)) return 'ru';
  return 'latin';
}

export function signStyle(script) {
  const font = NAME_FONT_CLASS_BY_LOCALE[script];
  if (!font) return { font: 'league-gothic-font', behind: 'holiday' };
  return { font, behind: ['jp', 'kr', 'ru'].includes(script) ? 'copy' : null };
}

// Holiday has the Western European letters, digits and ! & , . and nothing else
export function holidayText(name) {
  if (/[^\P{L}A-Za-zÀ-ÅÇ-ÏÑ-ÖØ-Ýß-åç-ïñ-öø-ýÿ]/u.test(name)) return '';
  return name.replace(/[^\p{L}0-9!&,.]+/gu, ' ').trim();
}

// width: how wide the text is at font size `at`. Text grows in step with its font size, so one measurement is enough.
export function fitSize({ width, at, room, max, min = 16 }) {
  const exact = width > 0 ? Math.min(max, (room * at) / width) : max;
  return { size: Math.max(min, Math.floor(exact * 10) / 10), wrap: exact < min };
}
