// تمرين ٦: الحرف المختلف — حروف متشابهة وواحد مختلف عنها
import { el, esc, ar } from '../ui.js';
import { head } from './common.js';

export const id = 'odd';
export const canUse = (L, api) => (api.LET[L].similar || []).some(x => api.LET[x]);

// L هو الحرف المختلف، وbase هو الحرف المكرر من شبيهاته
export function make(L, api, n = 4) {
  const base = api.pickOne(api.LET[L].similar.filter(x => api.LET[x]));
  const opts = Array(n - 1).fill(base); opts.splice(Math.random() * n | 0, 0, L);
  return { type: 'odd', L, base, options: opts };
}

export function render(item, api) {
  const [title, tAudio] = api.title('odd');
  const o = el('div', 'opts'); const n = item.options.length; o.style.setProperty('--n', n > 4 ? 3 : n === 4 ? 2 : n);
  let sel = null;
  item.options.forEach((L, i) => {
    const b = el('button', 'opt', `<span class="num" aria-hidden="true">${ar(i + 1)}</span>${esc(api.disp(L))}`); b.type = 'button'; b.dataset.v = L; b.dataset.i = i;
    b.setAttribute('aria-label', 'حرف ' + api.LET[L].name);
    b.onclick = () => { if (api.locked()) return; if (sel === b) return api.check(); o.querySelectorAll('.opt').forEach(x => x.classList.remove('sel')); b.classList.add('sel'); sel = b; api.tap(); api.setReady(true); };
    o.appendChild(b);
  });
  api.body.append(head(api, title, tAudio), o);
  api.play(tAudio);
  return {
    value: () => sel && sel.dataset.v,
    pickIndex: i => o.children[i] && o.children[i].click(),
    mark(ok, right) { o.querySelectorAll('.opt').forEach(b => { b.classList.remove('sel'); if (b.dataset.v === right) b.classList.add('ok'); else if (b === sel && !ok) b.classList.add('no'); }); },
    answerAudio: () => [api.LET[item.L].audioName]
  };
}
