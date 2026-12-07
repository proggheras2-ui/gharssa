// تمرين ٥: طابق الأزواج — حروف ومقابلها صور أو أصوات
import { el, esc, shuffle, ICON } from '../ui.js';
import { head } from './common.js';

export const id = 'match';
export function render(item, api) {
  const pics = item.variant === 'picture';
  const [title, tAudio] = api.title(pics ? 'matchPicture' : 'matchSound');
  const wrap = el('div', 'match');
  const colL = el('div', 'col'), colR = el('div', 'col');
  let pickA = null, left = item.options.length, mistakes = 0;
  const tile = (L, side) => {
    const d = api.LET[L]; const b = el('button', 'mt'); b.type = 'button'; b.dataset.v = L; b.dataset.s = side;
    if (side === 'a') { b.innerHTML = esc(api.disp(L)); b.setAttribute('aria-label', 'حرف ' + d.name); }
    else if (pics) { b.innerHTML = `<img src="assets/img/${d.wordImage}" alt="${esc(d.word)}">`; }
    else { b.innerHTML = ICON.spk; b.setAttribute('aria-label', 'صوت'); }
    b.onclick = () => {
      if (b.classList.contains('gone')) return;
      if (side === 'b') api.play(pics ? d.wordAudio : d.audioName); else api.tap();
      if (!pickA || pickA.dataset.s === side) { wrap.querySelectorAll('.mt.sel').forEach(x => x.classList.remove('sel')); b.classList.add('sel'); pickA = b; return; }
      const a = pickA; pickA = null; a.classList.remove('sel');
      if (a.dataset.v === b.dataset.v) {
        [a, b].forEach(x => { x.classList.add('ok'); setTimeout(() => { x.classList.remove('ok'); x.classList.add('gone'); }, 380); });
        api.pair(); left--;
        if (left === 0) setTimeout(() => api.done({ ok: mistakes === 0, mistakes }), 450);
      } else {
        mistakes++; [a, b].forEach(x => { x.classList.add('no'); setTimeout(() => x.classList.remove('no'), 420); });
        api.miss(a.dataset.s === 'a' ? a.dataset.v : b.dataset.v);
      }
    };
    return b;
  };
  shuffle(item.options).forEach(L => colL.appendChild(tile(L, 'a')));
  shuffle(item.options).forEach(L => colR.appendChild(tile(L, 'b')));
  wrap.append(colL, colR);
  api.body.append(head(api, title, tAudio), wrap);
  api.play(tAudio);
  api.setReady(false);
  return { selfCheck: true };
}
