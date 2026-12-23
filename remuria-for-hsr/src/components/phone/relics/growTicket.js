// One ticket, two sizes. The large ticket starts exactly on its tile, and every part travels to its own place.
// Minimising plays the same path back. The picture only grows or shrinks, nothing bounces.
const GLIDE = 'cubic-bezier(.3, .75, .15, 1)';

export function growTicket({ dialog, ticket, tile, list, under, open, onDone }) {
  const base = dialog.getBoundingClientRect();
  const box = el => {
    const { left, top, width, height } = el.getBoundingClientRect();
    return { x: left - base.left, y: top - base.top, w: width, h: height };
  };
  const find = selector => ticket.querySelector(selector);
  const pic = find('.pr-pic'), four = find('.pr-four'), face = find('.pr-face'), picture = find('.pr-relic'), cv = find('.pr-cv');
  const [top, stub] = tile.children;
  const small = box(tile), large = box(ticket), area = box(list);
  const heights = [stub.offsetHeight, four.offsetHeight], stats = [...four.children];

  // What the tile says fades out on the ticket itself
  const copyOf = from => {
    const copy = document.createElement('div');
    copy.className = 'pr-was';
    copy.setAttribute('aria-hidden', 'true');
    const text = document.createElement('div');
    text.style.width = `${small.w}px`;
    text.append(...from.cloneNode(true).childNodes);
    copy.append(text);
    return copy;
  };
  const wasTop = copyOf(top), wasStub = copyOf(stub);

  const runs = [], reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const timing = { duration: reduced ? 1 : open ? 460 : 380, easing: GLIDE, fill: 'both' };
  const go = (el, frames, more) => {
    if (!el) return;
    const path = open ? frames : frames.map(f => 'offset' in f ? { ...f, offset: 1 - f.offset } : f).reverse();
    runs.push(el.animate(path, { ...timing, ...more }));
  };
  const inset = b => `${b.y}px ${base.width - b.x - b.w}px ${base.height - b.y - b.h}px ${b.x}px`;
  const place = (b, frame) => ({ left: `${b.x - frame.x}px`, top: `${b.y - frame.y}px`, width: `${b.w}px`, height: `${b.h}px`, translate: '0px 0px' });
  const hide = [{ opacity: 1, offset: 0 }, { opacity: 0, offset: .3 }, { opacity: 0, offset: 1 }];
  const show = [{ opacity: 0, offset: 0 }, { opacity: 0, offset: .45 }, { opacity: 1, offset: 1 }];

  // Everything is measured before anything is added or moved
  const picturePath = [place(box(top.querySelector('.pr-row > img')), small), place(box(picture), large)];
  let flying = null, cvPath;
  if (cv) {
    const from = box(top.querySelector('.pr-cv')), to = box(cv);
    cvPath = [
      { left: `${from.x - small.x}px`, top: `${from.y - small.y}px`, transform: `scale(${from.h / to.h})` },
      { left: `${to.x - large.x}px`, top: `${to.y - large.y}px`, transform: 'scale(1)' },
    ];
    flying = cv.cloneNode(true);
    cv.style.visibility = 'hidden';
  }
  pic.insertBefore(wasTop, picture);
  if (flying) pic.append(flying);
  four.append(wasStub);
  face.style.right = 'auto';
  face.style.width = `${large.w}px`; // the words keep their line breaks while the ticket is narrow

  go(ticket, [{ inset: inset(small) }, { inset: inset(large) }]);
  go(four, [{ height: `${heights[0]}px` }, { height: `${heights[1]}px` }]);
  go(ticket.parentElement, [{ clipPath: `inset(${Math.max(0, area.y)}px 0 ${Math.max(0, base.height - area.y - area.h + under)}px 0)` }, { clipPath: 'inset(0px 0 0px 0)' }]);
  go(picture, picturePath);
  go(flying, cvPath);
  go(wasTop, hide);
  go(wasStub, hide);
  go(dialog.querySelector('.pr-dim'), [{ opacity: 0 }, { opacity: 1 }]);
  go(find('.pr-ghost'), [{ opacity: 0 }, { opacity: .16 }]);
  go(face, show, { pseudoElement: '::before' });
  for (const el of [...stats, find('.pr-words'), ...face.querySelectorAll('.pr-meta')]) go(el, show);

  const clear = () => {
    for (const run of runs) run.cancel();
    wasTop.remove();
    wasStub.remove();
    flying?.remove();
    if (cv) cv.style.visibility = '';
    face.style.right = face.style.width = '';
  };
  let toLarge = open;
  runs[0].onfinish = () => {
    if (toLarge) clear(); // minimised it stays as it is, until the dialog is gone
    onDone(toLarge);
  };
  return {
    clear,
    turnBack() {
      toLarge = !toLarge;
      for (const run of runs) run.reverse();
    },
  };
}
