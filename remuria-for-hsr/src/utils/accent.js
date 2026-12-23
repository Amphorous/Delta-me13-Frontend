import tinycolor from 'tinycolor2';

// Turns the main colour of a picture into the site's accent colours.
export function accentFrom(hex) {
  const hsl = tinycolor(hex).toHsl();

  // Ensure the extracted colour is vivid enough to use as an accent
  if (hsl.s < 0.35) hsl.s = 0.55;
  if (hsl.l < 0.38) hsl.l = 0.52;
  if (hsl.l > 0.72) hsl.l = 0.60;

  return {
    solid: tinycolor(hsl).toHexString(),
    muted: tinycolor({ ...hsl, l: Math.min(hsl.l + 0.14, 0.8) }).toHexString(),
    text: tinycolor({ ...hsl, s: Math.max(hsl.s - 0.15, 0), l: Math.min(hsl.l + 0.36, 0.94) }).toHexString(),
  };
}

// White, black and pure grey have no hue. Used as an accent they would turn red (hue 0).
export function hasNoColour(hex) {
  return tinycolor(hex).toHsl().s < 0.01;
}

// The strongest colour in raw RGBA pixels: vivid pixels count for more than pale ones.
// null when there is no colour at all.
export function vividColour(pixels) {
  const groups = Array.from({ length: 24 }, () => ({ weight: 0, r: 0, g: 0, b: 0 }));
  for (let i = 0; i < pixels.length; i += 4) {
    const [r, g, b] = [pixels[i], pixels[i + 1], pixels[i + 2]];
    const strength = Math.max(r, g, b) - Math.min(r, g, b);
    if (strength < 24) continue;
    const weight = strength ** 2;
    const group = groups[Math.floor(tinycolor({ r, g, b }).toHsl().h / 15) % 24];
    group.weight += weight;
    group.r += r * weight;
    group.g += g * weight;
    group.b += b * weight;
  }
  const best = groups.reduce((a, b) => (b.weight > a.weight ? b : a));
  if (!best.weight) return null;
  // White around a colour washes the average out, so make it strong again
  const { h, s, l } = tinycolor({ r: best.r / best.weight, g: best.g / best.weight, b: best.b / best.weight }).toHsl();
  return tinycolor({ h, s: Math.max(s, 0.55), l: Math.min(l, 0.5) }).toHexString();
}

// The phone layout's tickets: a dark tint of the accent, and a button that white text can be read on.
export function ticketColours(accent) {
  let button = tinycolor(accent);
  for (let dark = 3; tinycolor.readability('#fff', button) < 5; dark += 3) button = tinycolor.mix(accent, '#000', dark);
  return { ticket: tinycolor.mix('#141212', accent, 16).toHexString(), button: button.toHexString() };
}
