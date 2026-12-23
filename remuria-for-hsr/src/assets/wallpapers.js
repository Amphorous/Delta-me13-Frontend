// One entry per file in backgrounds/ (file name without its ending).
// position: which part of a wide picture a phone shows, 0% is the left edge and 100% the right.
// artist:   the credit shown on the picture. null shows "[artist name]" until it is filled in.
// link:     the artist's page, optional.
// Ask or check the artist's rules before adding a picture: a credit is not permission.
export const WALLPAPERS = {
  'miku': { position: '50%', artist: null },
  'elvoryss': { position: '100%', artist: 'elvoryss' }, // from the file name, not confirmed
  'qiao2121_klee': { position: '83%', artist: '桥 @qiao2121', link: 'https://x.com/qiao2121' }, // from the file name, not confirmed
  'qiao2121_xiao': { position: '28%', artist: '桥 @qiao2121', link: 'https://x.com/qiao2121' },
  'test1': { position: '26%', artist: null },
  'unknowable_herta': { position: '100%', artist: 'HoYoverse' }, // looks like official game art, not confirmed
  '槭叶映泉_phainon_1': { position: '52%', artist: '槭叶映泉 @TrarosRHea', link: 'https://x.com/TrarosRHea' },
};

export function wallpaperInfo(key = '') {
  return WALLPAPERS[key.replace('backgrounds/', '').normalize('NFC')] ?? { position: '50%', artist: null };
}
