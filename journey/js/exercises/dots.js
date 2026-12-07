// تمرين ٧: عُدّ النقاط — العدد ثم المكان (فوق/تحت)
import { el, esc } from '../ui.js';
import { head } from './common.js';

export const id = 'dots';
const dsvg = n => {
  const pts = { 0: [], 1: [[50, 50]], 2: [[32, 50], [68, 50]], 3: [[32, 62], [68, 62], [50, 32]] }[n];
  return `<svg viewBox="0 0 100 100" aria-hidden="true" class="dsvg">${n === 0 ? '<path d="M28 28L72 72M72 28L28 72" stroke="currentColor" stroke-width="9" stroke-linecap="round" opacity=".35"/>' : ''}${pts.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="13" fill="currentColor"/>`).join('')}</svg>`;
};
export const answerOf = d => d.dots ? d.dots + '-' + d.dotsPosition : '0';

export function render(item, api) {
  const d = api.LET[item.L]; const [title, tAudio] = api.title('dots'); const D = api.MSG.dots;
  const big = el('div', 'hero-l sm', esc(api.disp(item.L))); big.setAttribute('aria-label', 'حرف ' + d.name);
  const o = el('div', 'opts dots'); o.style.setProperty('--n', 4);
  const posRow = el('div', 'opts pos'); posRow.style.setProperty('--n', 2); posRow.hidden = true;
  let n = null, pos = null;
  const ready = () => api.setReady(n === 0 || (n > 0 && !!pos));
  [0, 1, 2, 3].forEach(x => {
    const b = el('button', 'opt dot', dsvg(x) + `<small>${D.n[x]}</small>`); b.type = 'button'; b.dataset.n = x; b.setAttribute('aria-label', D.n[x]);
    b.onclick = () => { if (api.locked()) return; o.querySelectorAll('.opt').forEach(y => y.classList.remove('sel')); b.classList.add('sel'); n = x; api.tap(); posRow.hidden = x === 0; if (x === 0) pos = null; ready(); };
    o.appendChild(b);
  });
  ['above', 'below'].forEach(p => {
    const b = el('button', 'opt pos', `<span class="arr">${p === 'above' ? '⬆' : '⬇'}</span><small>${D.pos[p]}</small>`); b.type = 'button'; b.dataset.p = p;
    b.onclick = () => { if (api.locked()) return; posRow.querySelectorAll('.opt').forEach(y => y.classList.remove('sel')); b.classList.add('sel'); pos = p; api.tap(); ready(); };
    posRow.appendChild(b);
  });
  const q2 = el('p', 'subq', 'وأين النقاط؟'); q2.hidden = true;
  const obs = new MutationObserver(() => { q2.hidden = posRow.hidden; }); obs.observe(posRow, { attributes: true });
  api.body.append(head(api, title, tAudio), big, o, q2, posRow);
  api.play(tAudio);
  return {
    value: () => n === null ? null : (n === 0 ? '0' : (pos ? n + '-' + pos : null)),
    answer: answerOf(d),
    pickIndex: i => { const all = [...o.children, ...(posRow.hidden ? [] : posRow.children)]; all[i] && all[i].click(); },
    mark(ok) {
      o.querySelectorAll('.opt').forEach(b => { b.classList.remove('sel'); if (+b.dataset.n === d.dots) b.classList.add('ok'); else if (+b.dataset.n === n && !ok) b.classList.add('no'); });
      posRow.querySelectorAll('.opt').forEach(b => { b.classList.remove('sel'); if (d.dots && b.dataset.p === d.dotsPosition) b.classList.add('ok'); else if (b.dataset.p === pos && !ok) b.classList.add('no'); });
      if (d.dots) posRow.hidden = false;
    },
    answerText: d.dots ? `${D.n[d.dots]} ${D.pos[d.dotsPosition]}` : D.n[0],
    answerAudio: () => [d.audioName, D.audio[d.dots]]
  };
}
