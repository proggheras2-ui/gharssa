// تمرين ٣: اسمع واختر — زر صوت كبير يُشغَّل تلقائياً وتحته بطاقات الحروف
import { el, ICON } from '../ui.js';
import { head, letterOptions } from './common.js';

export const id = 'listen';
export function render(item, api) {
  const d = api.LET[item.L]; const [title, tAudio] = api.title('listen');
  const tools = el('div', 'qtools');
  const sp = el('button', 'spk big pulse', ICON.spk); sp.type = 'button'; sp.setAttribute('aria-label', 'اسمع الحرف');
  const slow = el('button', 'spk slow', '🐢'); slow.type = 'button'; slow.setAttribute('aria-label', 'اسمع ببطء');
  sp.onclick = () => { sp.classList.remove('pulse'); api.play(d.audioName); };
  slow.onclick = () => api.play(d.audioName, { slow: true });
  tools.append(sp, slow);
  const opts = letterOptions(api, item.options);
  api.body.append(head(api, title, [tAudio, d.audioName]), tools, opts.node);
  api.play([tAudio, d.audioName]).then(() => sp.classList.remove('pulse'));
  return { value: opts.value, pickIndex: opts.pickIndex, mark: opts.mark, answerAudio: () => [d.audioName], listen: true };
}
