from playwright.sync_api import sync_playwright
from pathlib import Path
import os
import subprocess

root = Path(__file__).resolve().parents[2]
demo = subprocess.check_output(["node", "tools/build-liv-practice.cjs"], cwd=root, text=True)

import json
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv("CHROMIUM"))
 page=b.new_page(viewport={'width':375,'height':810}, reduced_motion='reduce')
 page.set_default_timeout(12000)
 errors=[];remote=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 page.route('**/*',lambda r:r.fulfill(content_type='text/html',body=demo) if r.request.url=='https://test.invalid/' else (remote.append(r.request.url),r.abort()))
 page.goto('https://test.invalid/')
 page.wait_for_selector('.lv-launch')
 page.click('#more')
 result=page.evaluate("""()=>{
  const topics=[...document.querySelectorAll('#list button')].map(x=>x.dataset.skill);
  const assert=(ok,what)=>{if(!ok)throw Error('Check failed '+what)};
  for (const [ix,key] of topics.entries()){
    document.querySelector('[data-skill="'+key+'"]').click();
    document.querySelector('.lv-launch').click();
    const d=document.querySelector('dialog');
    for(let i=0;i<4;i++)d.querySelectorAll('.number-choices button')[ix%2].click();
    assert(d.querySelector('.primary').textContent==='Show me',key);
    d.querySelector('.primary').click();
    assert(d.querySelectorAll('figure').length===2 && d.scrollWidth<=d.clientWidth,key+' drawings');
    d.querySelector('.lv-text').click();
    d.querySelector('.primary').click();
    assert(!d.querySelector('figure'),key+' hidden');
    for(let i=0;i<2;i++)d.querySelector('.number-choices button').click();
    assert(d.querySelectorAll('strong').length===2,key+' review');
    assert(d.scrollWidth<=d.clientWidth,key+' fit');
    d.querySelector(':scope > .st-pill').click();
  }
  return topics.length;
 }""")
 assert result==30
 page.fill('#search','ist')
 page.click('[data-skill="sein.number.3p"]')
 page.click('.lv-launch')
 for _ in range(4):page.locator('.number-choices button').first.click()
 page.locator('dialog .primary').click()
 page.click('dialog .primary')
 for _ in range(2):page.locator('.number-choices button').last.click()
 page.click('dialog section button')
 assert page.evaluate('localStorage.length')==1
 page.keyboard.press('Escape')
 page.locator('text=Cancel saved review').click()
 assert page.evaluate('localStorage.length')==0
 page.fill('#search','');page.click('#lang')
 page.set_viewport_size({'width':1110,'height':810})
 page.emulate_media(reduced_motion='no-preference')
 page.click('[data-skill="verb.second"]')
 page.click('.lv-example')
 page.wait_for_timeout(900)
 page.keyboard.press('Escape')
 page.click('#lang');page.click('#more')
 print('All',result,'topics, both languages, save/cancel, close, replay, transfer OK.',errors,remote)
 assert not errors and not remote
 b.close()
