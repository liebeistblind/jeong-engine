from html.parser import HTMLParser
from pathlib import Path
from collections import defaultdict
import json, re, sys

VISIBLE_ATTRS={'aria-label','aria-description','alt','title','placeholder'}
VOID={'area','base','br','col','embed','hr','img','input','link','meta','param','source','track','wbr'}
SKIP={'script','style','template','textarea','code','pre','kbd','samp'}
APP_VARIANT={'timing-locale-control','site-locale-picker'}
INVARIANT={'J','Jeong Engine','English','UTC','GMT','KASI','IANA','Lean 4','MIT','JSON','GitHub','Codex','CORS','Saju','Saju Palja','Myeongrihak','Gyeong','Byeong','Jeong','Gap','Eul','Mu','Gi','Sin','Im','Gye','Ja','Chuk','In','Myo','Jin','Sa','O','Mi','Yu','Sul','Hae','Daeun','Seun','Wolun','Ilun','Jeong Sa','Mu O','Gap Jin','Gye Myo','Eul Chuk','Byeong In','Pinyin','IPA','DST','PillarCore'}
def normal(value):return ' '.join(value.split())
def invariant(s):
 if s in INVARIANT or not re.search('[A-Za-z]',s):return True
 words=re.findall(r'[A-Za-z]+',s)
 pillar_tokens={'Gap','Eul','Byeong','Jeong','Mu','Gi','Gyeong','Sin','Im','Gye','Ja','Chuk','In','Myo','Jin','Sa','O','Mi','Sul','Hae','Yu'}
 if s in {'YYYY-MM-DD','s','n','k','s m','h m'} or (words and all(x in pillar_tokens for x in words)):return True
 if re.fullmatch(r'(?:https?://\S+|(?:[A-Za-z]+/)+[A-Za-z_]+|CORE v?\d+(?:\.\d+)+|(?:[+-]?\d+(?::\d+|\.\d+)?\s*(?:Z|UTC|GMT|ms|s|min|h|°[EW]?)?[\s,./:()–—-]*)+)',s):return True
 return False
class Inventory(HTMLParser):
 def __init__(self):
  super().__init__(convert_charrefs=True);self.frames=[];self.found=[];self.guide=defaultdict(set);self.seq=0
 def nearest(self,key):
  return next((row[key] for row in reversed(self.frames) if row.get(key) is not None),None)
 def add(self,text):
  value=normal(text or '')
  if not value or invariant(value):return
  if any(old['skip'] for old in self.frames):return
  self.found.append((self.nearest('section'),value))
 def handle_starttag(self,tag,pairs):
  a=dict(pairs); language=(a.get('lang') or '').lower(); section=None
  if tag=='section':
   self.seq+=1;section=self.seq
  if tag=='template' and a.get('data-guide-copy') in ('ko','ja'):
   self.guide[self.nearest('section')].add(a['data-guide-copy'])
  own=tag in SKIP or a.get('translate')=='no' or a.get('id') in APP_VARIANT or 'timing-locale' in (a.get('class') or '').split() or (tag!='html' and language and not language.startswith('en'))
  self.frames.append({'tag':tag,'skip':own,'section':section})
  for key,value in pairs:
   if key in VISIBLE_ATTRS or (tag=='meta' and a.get('name')=='description' and key=='content') or (tag=='optgroup' and key=='label'):self.add(value)
  if tag in VOID:self.frames.pop()
 def handle_startendtag(self,tag,pairs):
  self.handle_starttag(tag,pairs)
  if tag not in VOID:self.handle_endtag(tag)
 def handle_endtag(self,tag):
  for i in range(len(self.frames)-1,-1,-1):
   if self.frames[i]['tag']==tag:self.frames=self.frames[:i];break
 def handle_data(self,data):self.add(data)
class InlineStructure(HTMLParser):
 def __init__(self,value):
  super().__init__(convert_charrefs=True);self.tags=[];self.feed(value)
 def handle_starttag(self,tag,attrs):self.tags.append((tag,tuple(sorted(attrs))))
 def handle_endtag(self,tag):self.tags.append(('/'+tag,()))
def main():
 root=Path(sys.argv[1]); catalogs=json.loads((root/'site-locale-data.json').read_text(encoding='utf-8'))
 common=catalogs.get('common',{}).get('both',{})
 routes={}
 for file in sorted(root.glob('*.html')):
  source=file.read_text(encoding='utf-8')
  authored=catalogs.get('nativeBlocks',{}).get(file.name,[])
  authored_errors=[]
  def structure(value):
   return re.findall(r'<[^>]+>',value)
  for block in authored:
   text=block['source']
   if source.count('>'+text+'<')!=1 or any(
    not isinstance(block.get(lang),str) or InlineStructure(text).tags!=InlineStructure(block[lang]).tags
    or not re.search(script,block[lang])
    for lang,script in [('ko',r'[가-힣]'),('ja',r'[ぁ-ヿ一-龯]')]
   ):
    authored_errors.append('Invalid localized paragraph: '+block['id'])
    continue
   # The browser proof resolves the selector and exercises the original link or control.
   # Keep markup so that nested title and aria-label attributes are still inventoried.
   source=source.replace('>'+text+'<','>'+''.join(structure(text))+'<',1)
  parser=Inventory();parser.feed(source)
  group=catalogs.get('pages',{}).get(file.name,{})
  def shard(href):
   if not isinstance(href,str) or not re.fullmatch(r'site-locale-[a-z-]+\.json\?v=[a-f0-9]{12}',href):
    raise ValueError('Invalid local translation catalog path')
   return json.loads((root/href.split('?')[0]).read_text(encoding='utf-8')).get('both',{})
  page_owned=shard(catalogs['groups'][group]) if isinstance(group,str) else group.get('both',{})
  dynamic=shard(catalogs['dynamic']) if file.name in catalogs.get('tools',[]) else {}
  chosen={**dynamic,**common,**page_owned,**catalogs.get('vettedOverrides',{}).get('both',{})}
  guide_managed=set()
  unresolved=dict.fromkeys(authored_errors,True)
  for section,english in parser.found:
   if parser.guide[section]=={'ko','ja'}:guide_managed.add(english);continue
   if not isinstance(chosen.get(english),list) or len(chosen[english])!=2 or any(not t.strip() or t==english for t in chosen[english]):
    unresolved[english]=True
  for english in guide_managed:
   if english in unresolved and all(parser.guide[sec]=={'ko','ja'} for sec,phrase in parser.found if phrase==english):
    unresolved.pop(english,None)
  routes[file.name]=dict(unique=len({v for _,v in parser.found}),coveredByExistingGuide=len(guide_managed),authoredBlocks=len(authored)-len(authored_errors),missing=len(unresolved),untranslated=list(unresolved))
 summary=dict(routes=len(routes),routesWithGaps=sum(bool(x['missing']) for x in routes.values()),missingRouteStrings=sum(x['missing'] for x in routes.values()),authoredBlocks=sum(x['authoredBlocks'] for x in routes.values()),scope='static DOM text and selected attributes; dynamic results checked separately')
 if len(sys.argv)>2:Path(sys.argv[2]).write_text(json.dumps({'summary':summary,'pages':routes},ensure_ascii=False,indent=2),encoding='utf-8')
 print(json.dumps(summary))
 for name,d in sorted(routes.items(),key=lambda x:-x[1]['missing'])[:12]:print(name,d['missing'])
 if '--strict' in sys.argv and summary['routesWithGaps']:raise SystemExit(1)
if __name__=='__main__':main()