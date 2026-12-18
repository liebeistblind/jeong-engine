import { glossary, languages } from './timing-locale-catalog.mjs';
// The chart engine and user inputs remain unchanged when the display language changes.
const key = "jeong.timing.locale";
const select = document.getElementById("timing-locale");
const note = document.getElementById("timing-locale-note");
const notes = ["English", "\uc785\ub825 \ud56d\ubaa9\uacfc \uc8fc\uc694 \uc6a9\uc5b4\ub97c \ubc88\uc5ed\ud588\uc2b5\ub2c8\ub2e4. \uc138\ubd80 \ud574\uc124\uacfc \uc774\ub860 \ub9c1\ud06c\ub294 \uc601\uc5b4\ub85c \ud45c\uc2dc\ub420 \uc218 \uc788\uc2b5\ub2c8\ub2e4.", "\u5165\u529b\u9805\u76ee\u3068\u4e3b\u306a\u7528\u8a9e\u3092\u7ffb\u8a33\u3057\u3066\u3044\u307e\u3059\u3002\u8a73\u7d30\u306a\u89e3\u8aac\u3084\u7406\u8ad6\u30da\u30fc\u30b8\u306f\u82f1\u8a9e\u306e\u5834\u5408\u304c\u3042\u308a\u307e\u3059\u3002"];
const original = new WeakMap();
const ariaMemo = new WeakMap();
const translated = new WeakMap();
const attrs = new Map([...document.querySelectorAll("[placeholder],optgroup[label]")].map(el => [el,[...["placeholder","label"].filter(a => el.hasAttribute(a)).map(a=>[a,el.getAttribute(a)])]]));
let active = "en";
const supported = candidate => languages.includes(candidate) ? candidate : "en";
try { active = supported(localStorage.getItem(key)); } catch {}
const localizedKeys = Object.keys(glossary);
const patterns = localizedKeys.filter(x => x.includes("{")).map(key => {
  const params = [];
  const escape = value => value.replace(/[.*+?^$\{\}()|[\]\\]/g, "\\$&");
  const parts = key.split(/(\{\w+\})/gu);
  const source = parts.map(part => {
    if (!/^\{\w+\}$/u.test(part)) return escape(part);
    params.push(part.slice(1, -1));
    return "(.+?)";
  }).join("");
  return [key, new RegExp("^"+source+"$", "u"), params];
}).sort((a,b)=>b[0].replace(/\{\w+\}/g,"").length-a[0].replace(/\{\w+\}/g,"").length);
function phrase(words) {
  if (Object.hasOwn(glossary, words)) return glossary[words][active];
  for (const [key, pattern, params] of patterns) {
    const hit = pattern.exec(words);
    if (!hit) continue;
    const values = Object.fromEntries(params.map((p,i)=>[p,hit[i+1]]));
    if (values.status && !Object.hasOwn(glossary,values.status)) continue;
    if (values.duration && !/^(?:\d+(?:\.\d+)?(?:h|m|s)(?: |$)|0 min)+$/u.test(values.duration)) continue;
    const term = t => Object.hasOwn(glossary,t) ? glossary[t][active] : t;
    if (values.periods) values.periods=values.periods.split(" and ").map(term).join(active==="ko"?"·":"・");
    const translateSource = source => {
      const match = /^(Daeun|Seun|Wolun|Ilun) (?:\/ )?(visible stem|principal hidden stem)$/u.exec(source);
      return match ? term(match[1]) + " / " + term(match[2]) : source;
    };
    if (values.sources) {
      if (!/^(?:(?:Daeun|Seun|Wolun|Ilun) \/ (?:visible stem|principal hidden stem)(?:; |$))+$/u.test(values.sources)) continue;
      values.sources = values.sources.split("; ").map(translateSource).join("; ");
    }
    if (values.rules) values.rules = values.rules.split(", ").map(term).join(active === "ja" ? "、" : ", ");
    if (values.origins) values.origins = values.origins.split("; ").map(origin => {
      const match = /^(.*?) (\S+) from (.+)$/u.exec(origin);
      return match ? term(match[1]) + " " + match[2] + " (" + translateSource(match[3]) + ")" : origin;
    }).join("; ");
    if (values.period && !["Daeun","Seun","Wolun","Ilun"].includes(values.period)) continue;
    if (values.count && !/^\d+$/u.test(values.count)) continue;
    return glossary[key][active].replace(/\{(\w+)\}/gu,(_,token)=>term(values[token]));
  }
  return words;
}

function translate(source) {
  if (active === "en") return source;
  return source.replace(/^(\s*)(\S[\s\S]*?)(\s*)$/u, (whole, lead, words, tail) => {
    return lead + phrase(words) + tail;
  });
}
function apply(root) {
  const updateLabel = el => {
    if (!el.hasAttribute("aria-label")) return;
    const value = el.getAttribute("aria-label");
    let memo = ariaMemo.get(el);
    if (!memo || value !== memo.applied) memo = { source: value };
    memo.applied = translate(memo.source);
    ariaMemo.set(el, memo);
    if (value !== memo.applied) el.setAttribute("aria-label", memo.applied);
  };
  if (root.nodeType === Node.ELEMENT_NODE) {
    updateLabel(root);
    for (const el of root.querySelectorAll("[aria-label]")) updateLabel(el);
  }
  const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode: node => node.parentElement?.closest("script,style,#timing-locale-control")
      ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT,
  });
  function update(node) {
    if (!node.parentElement || node.parentElement.closest("script,style,#timing-locale-control")) return;
    if (!original.has(node) || node.data !== translated.get(node)) original.set(node, node.data);
    const next = translate(original.get(node));
    translated.set(node, next);
    if (next !== node.data) node.data = next;
  }
  if (root.nodeType === Node.TEXT_NODE) update(root);
  else for (let node=walk.nextNode();node;node=walk.nextNode()) update(node);
}
function render() {
  const index = languages.indexOf(active);
  document.documentElement.lang = active;
  document.title = translate("Timing interpretation.") + " | Jeong Engine";
  select.value = active;
  note.textContent = notes[index];
  note.hidden = active === "en";
  for (const [el, pairs] of attrs) for (const [a, s] of pairs) el.setAttribute(a, translate(s));
  apply(document.body);
}
const globalSiteLocaleOwnsDom=!!document.querySelector("script[data-site-locale-runtime]");
if(!globalSiteLocaleOwnsDom){
select.addEventListener("change", () => {
  active = supported(select.value);
  try { localStorage.setItem(key, active); } catch {}
  render();
});
render();
new MutationObserver(records => {
  for (const rec of records) {
    if (rec.type === "characterData") {
      if (rec.target.data !== translated.get(rec.target)) apply(rec.target);
    } else for (const node of rec.addedNodes) apply(node);
  }
}).observe(document.body, {subtree:true,childList:true,characterData:true});

}
