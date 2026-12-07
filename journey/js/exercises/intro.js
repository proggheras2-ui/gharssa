// تمرين ١: تعرّف على الحرف — لا صواب ولا خطأ
import { el, esc } from '../ui.js';
import { head } from './common.js';

export const id = 'intro';
export function audioOf(item, api) { const d = api.LET[item.L]; return [api.title('intro')[1], d.audioName, d.wordStarts ? d.wordAudio : null].filter(Boolean); }

export function render(item, api) {
  const d = api.LET[item.L]; const [title, tAudio] = api.title('intro');
  const w = esc(d.word); const word = d.wordStarts ? `<em>${w[0]}</em>${w.slice(1)}` : w;
  const card = el('button', 'intro');
  card.type = 'button'; card.setAttribute('aria-label', 'اسمع حرف ' + d.name + ' مرة أخرى');
  card.innerHTML = `<span class="L">${esc(api.disp(item.L))}</span><span class="nm">${esc(d.name)}</span>` +
    (d.wordStarts ? `<span class="wd"><img src="assets/img/${d.wordImage}" alt=""><span>${word}</span></span>` : '') + '<span class="hint">إلمس البطاقة لتسمع مرة أخرى</span>';
  const seq = [d.audioName, d.wordStarts ? d.wordAudio : null].filter(Boolean);
  card.onclick = () => api.play(seq);
  api.body.append(head(api, title, [tAudio, ...seq]), card);
  api.play([tAudio, ...seq]);
  api.setReady(true, 'تابع');
  return { neutral: true };
}
