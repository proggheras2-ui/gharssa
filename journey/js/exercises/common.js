import { el, esc, ar, ICON } from '../ui.js';

// رأس التمرين: العنوان وزر إعادة القراءة
export function head(api, title, audio) {
  const h = el('div', 'qh');
  h.innerHTML = `<button class="spk" type="button" aria-label="اسمع السؤال مرة أخرى">${ICON.spk}</button><h2>${esc(title)}</h2>`;
  h.querySelector('.spk').onclick = () => api.play(audio);
  return h;
}

// شبكة خيارات (حروف). اللمسة الأولى تختار، والثانية على نفس الخيار تتحقّق.
export function letterOptions(api, letters, { onPick } = {}) {
  const o = el('div', 'opts'); o.style.setProperty('--n', letters.length > 3 ? (letters.length === 4 ? 2 : 3) : letters.length);
  if (letters.length === 4 && innerWidth >= 560) o.style.setProperty('--n', 4);
  let sel = null;
  letters.forEach((L, i) => {
    const b = el('button', 'opt', `<span class="num" aria-hidden="true">${ar(i + 1)}</span>${esc(api.disp(L))}`);
    b.type = 'button'; b.dataset.v = L; b.setAttribute('aria-label', 'حرف ' + api.LET[L].name);
    b.onclick = () => {
      if (api.locked()) return;
      if (sel === b) { api.check(); return; }
      o.querySelectorAll('.opt').forEach(x => x.classList.remove('sel')); b.classList.add('sel'); sel = b; api.tap();
      onPick && onPick(L); api.setReady(true);
    };
    o.appendChild(b);
  });
  return { node: o, value: () => sel && sel.dataset.v, pickIndex: i => { const b = o.children[i]; if (b) b.click(); },
    mark(ok, right) { o.querySelectorAll('.opt').forEach(b => { if (b.dataset.v === right && ok) b.classList.add('ok'); if (b === sel && !ok) b.classList.add('no'); if (!ok && b.dataset.v === right) b.classList.add('ok'); b.classList.remove('sel'); }); } };
}
