// تمرين ٤: صورة وحرف — بأيّ حرف تبدأ الكلمة؟
import { el, esc, ICON } from '../ui.js';
import { head, letterOptions } from './common.js';

export const id = 'picture';
export const canUse = (L, api) => !!api.LET[L].wordStarts;

export function render(item, api) {
  const d = api.LET[item.L]; const [title, tAudio] = api.title('picture');
  const pic = el('div', 'pic');
  pic.innerHTML = `<img src="assets/img/${d.wordImage}" alt="${esc(d.word)}">`;
  const tools = el('div', 'qtools');
  const sp = el('button', 'spk', ICON.spk); sp.type = 'button'; sp.setAttribute('aria-label', 'اسمع الكلمة');
  const slow = el('button', 'spk slow', '🐢'); slow.type = 'button'; slow.setAttribute('aria-label', 'اسمع الكلمة ببطء');
  sp.onclick = () => api.play(d.wordAudio); slow.onclick = () => api.play(d.wordAudio, { slow: true });
  tools.append(sp, slow); pic.appendChild(tools);
  const opts = letterOptions(api, item.options);
  api.body.append(head(api, title, [tAudio, d.wordAudio]), pic, opts.node);
  api.play([tAudio, d.wordAudio]);
  return { value: opts.value, pickIndex: opts.pickIndex, mark: opts.mark, answerAudio: () => [d.audioName, d.wordAudio] };
}
