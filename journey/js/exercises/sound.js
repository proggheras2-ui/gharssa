// تمرين ٢: ما صوت هذا الحرف؟ — حرف كبير وتحته أزرار صوت مرقّمة
import { el, ar, ICON } from '../ui.js';
import { head } from './common.js';

export const id = 'sound';
export const canUse = (L, api) => !!api.LET[L].audioSound;

export function render(item, api) {
  const d = api.LET[item.L]; const [title, tAudio] = api.title('sound');
  const big = el('div', 'hero-l sm', api.disp(item.L)); big.setAttribute('aria-label', 'حرف ' + d.name);
  const o = el('div', 'opts'); o.style.setProperty('--n', item.options.length);
  let sel = null;
  item.options.forEach((L, i) => {
    const b = el('button', 'opt snd', `${ICON.spk}<span>${ar(i + 1)}</span>`); b.type = 'button'; b.dataset.v = L;
    b.setAttribute('aria-label', 'الصوت ' + ar(i + 1));
    b.onclick = async () => {
      if (api.locked()) return;
      if (sel === b) { api.check(); return; }
      o.querySelectorAll('.opt').forEach(x => x.classList.remove('sel', 'playing')); b.classList.add('sel', 'playing'); sel = b; api.setReady(true);
      await api.play(api.LET[L].audioSound); b.classList.remove('playing');
    };
    o.appendChild(b);
  });
  api.body.append(head(api, title, tAudio), big, o);
  api.play(tAudio);
  return {
    value: () => sel && sel.dataset.v,
    pickIndex: i => o.children[i] && o.children[i].click(),
    mark(ok, right) { o.querySelectorAll('.opt').forEach(b => { b.classList.remove('sel', 'playing'); if (b.dataset.v === right) b.classList.add('ok'); else if (b === sel && !ok) b.classList.add('no'); }); },
    answerAudio: () => [d.audioSound],
    listen: true
  };
}
