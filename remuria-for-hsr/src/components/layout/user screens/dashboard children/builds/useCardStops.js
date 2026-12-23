import { useMemo } from 'react';
import tinycolor from 'tinycolor2';
import useCutinGradient from './useCutinGradient';

const GRADIENT_OVERRIDE_BY_AVATAR = {
  1220: ['#2fb8a8', '#1f8d84', '#12615e', '#073634'], // turquoise green-blue
  1301: ['#6b1f2a', '#4a141d', '#2a0a10', '#080304'], // deep wine red -> black
  1408: ['#94a3b8', '#475569', '#1e293b', '#020617'], // cool gray -> black
  1414: ['#14746b', '#0d4e47', '#082e2a', '#020806'], // deep jade-teal -> black (robe/sash, not the gold backdrop motif)
  1415: ['#16245c', '#3f2b7d', '#83377f', '#c25585'], // deep blue -> pink
  1510: ['#350403', '#6a0706', '#6a0706', '#9f0b09'], // himkin 000100
  //1510: ['#350403', '#6a0706', '#9f0b09', '#d30e0c'], // himkin 000100
};

// Post-extraction tone adjustments for characters whose extracted HUE is right
// but the tone is off — full overrides above are for when the hue itself is
// wrong. Applied per stop to the sampled gradient.
const GRADIENT_ADJUST_BY_AVATAR = {
  1412: { saturate: 16, darken: 18 }, // deeper and darker (bumped twice now)
  1506: { saturate: 6, darken: 22 },  // considerably darken, then deepened further
};

// The four colours of a character's card, light to dark, or null while the icon is still being read.
// Overridden avatars skip the sampling (a null source is the hook's no-op).
export default function useCardStops(avatarId, iconSrc) {
  const override = GRADIENT_OVERRIDE_BY_AVATAR[avatarId] ?? null;
  const sampled = useCutinGradient(override ? null : iconSrc);
  return useMemo(() => {
    const adjust = GRADIENT_ADJUST_BY_AVATAR[avatarId];
    if (override || !sampled || !adjust) return override ?? sampled;
    return sampled.map(stop => tinycolor(stop).saturate(adjust.saturate).darken(adjust.darken).toHexString());
  }, [avatarId, override, sampled]);
}
