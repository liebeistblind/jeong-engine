import { languages } from './timing-locale-catalog.mjs';

const key = 'jeong.timing.locale';
const select = document.querySelector('#timing-guide-locale');
const copies = [...document.querySelectorAll('section:has(> template[data-guide-copy])')].map(section => {
  const values = { en: [...section.children].filter(child => child.tagName !== 'TEMPLATE') };
  for (const fragment of section.querySelectorAll(':scope > template[data-guide-copy]')) {
    values[fragment.dataset.guideCopy] = [...fragment.content.children];
  }
  return { section, values };
});
const supported = value => languages.includes(value) ? value : 'en';
function display(locale) {
  select.value = locale;
  for (const {section, values} of copies) {
    const selected = values[locale] ? locale : 'en';
    section.replaceChildren(...values[selected].map(node => node.cloneNode(true)));
    section.lang = selected;
  }
}
let initial='en';
try { initial=supported(localStorage.getItem(key)); } catch {}
display(initial);
select.addEventListener('change', () => {
  const locale=supported(select.value);
  try { localStorage.setItem(key, locale); } catch {}
  display(locale);
});
