from playwright.sync_api import sync_playwright
from pathlib import Path
import os

root = Path(__file__).resolve().parents[2]

from urllib.parse import urlparse
import mimetypes

def route(r):
 path=urlparse(r.request.url).path
 if path=='/':
  return r.fulfill(content_type='text/html',body='<style>body{margin:0}iframe{border:0;width:100%;height:100%}</style><iframe src="/grammatik/mit-liv/verbs.html"></iframe>')
 if path.endswith('/units.js'):
  return r.fulfill(content_type='application/javascript',body="const LIV_UNITS={3:{world:'test',review:'a'}};function lessonSequence(){return []}")
 file=(root/path.strip('/')).resolve()
 if file.is_file() and file.is_relative_to(root):return r.fulfill(path=str(file),content_type='text/javascript' if path.endswith('.mjs') else mimetypes.guess_type(path)[0])
 r.fulfill(status=404)
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv("CHROMIUM"))
 page=b.new_page(viewport={'width':390,'height':800},reduced_motion="reduce")
 page.set_default_timeout(12000)
 errors=[];req=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 page.on('request',lambda r:req.append(r.url))
 page.route('**/*',route)
 for i in range(4):
  if i==3:page.set_viewport_size({'width':1080,'height':800});page.emulate_media(reduced_motion='no-preference')
  req.clear()
  page.goto('https://lesson.invalid/'+('' if not i else '?livVisuals=1'))
  f=page.frames[1]
  try:
   f.evaluate("""async()=>{window.submitted=0;
    await startLiv({lessonId:3,visualPractice:parent.location.search?{}:null,lesson:{exercises:[]},chapters:[{number:3,place:3,title:'Test'}],save(){},submit(){submitted++},
    cues:{'a1-k3-en-long|data|-':{say:JSON.stringify({world:'test',appChapter:3,practice:[{}],acts:[]})}}})}""")
   start=f.get_by_text('Practise ist and sind',exact=False)
   if i==0:
    assert start.count()==0 and not any('liv-visual' in u for u in req)
    print('Flag off OK'); continue
   if i==1 or i==2:
    f.click('[data-go="clip:3"]')
    f.select_option('.st-jump select','4')
    if i==1:
     f.click('[data-go="word:1"]');f.click('[data-go="word:0"]')
    else:
     f.click('[data-go="wait"]');f.click('[data-go="answer"]')
    f.click('[data-go="next"]')
   start.click()
   for verb in (['ist','ist','sind','ist'] if i!=3 else ['sind']*4):
    f.get_by_role('button',name=verb,exact=True).click()
   if i==2:
    assert 'First try' in f.inner_text('.number-practice h2')
    f.get_by_text('Back to lesson',exact=True).click()
    print('Reveal excluded');continue
   f.get_by_text('Show me',exact=True).click()
   page.wait_for_timeout(850)
   assert f.locator('.number-practice canvas').count()==2
   assert f.locator('dialog.number-practice').evaluate('(x)=>x.scrollWidth<=x.clientWidth')
   f.get_by_text('Try two new sentences').click()
   assert f.locator('.number-practice canvas').count()==0
   for j in range(2):
    prompt=f.inner_text('.number-practice h2')
    verb='sind' if 'drei' in prompt or 'zwei' in prompt else 'ist'
    f.get_by_role('button',name=verb,exact=True).click()
   assert '2 / 2' in f.inner_text('.number-practice h2')
   f.get_by_text('Back to lesson',exact=True).click()
   assert start.count()==0 and f.evaluate('submitted')==0
   assert f.evaluate('!JSON.stringify(state).includes("numberPractice")')
   print('Completed',i)
  except Exception:
   print('ERRORS',errors)
   print(f.locator('body').inner_text()[:700])
   raise
 print(errors)
 assert not errors
 b.close()
