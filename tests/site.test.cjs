const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const zlib = require("node:zlib");
const { JSDOM, ResourceLoader, VirtualConsole } = require("jsdom");
const root = path.resolve(__dirname, "..");
const read = (file) => fs.readFileSync(path.join(root, file));
const core = zlib.gunzipSync(read("core.bin")),
  defs = zlib.gunzipSync(read("defs.bin"));
async function until(check) {
  for (let i = 0; i < 100; i++) {
    if (check()) return;
    await new Promise((r) => setTimeout(r, 15));
  }
  throw new Error("page did not reach the expected state");
}
async function site(hash = "", options = {}) {
  const calls = [],
    errors = [];
  class Resources extends ResourceLoader {
    fetch(url) {
      calls.push(new URL(url).pathname);
      return Promise.resolve(
        new URL(url).hostname === "site.test"
          ? (options.catalog && new URL(url).pathname === "/grammatik/catalog.js"
            ? Buffer.from(options.catalog)
            // the suite tests the protected site; options.openAccess turns the temporary open-access switch on
            : new URL(url).pathname === "/config.js"
            ? Buffer.from(read("config.js").toString().replace(/openAccess: (true|false),/, "openAccess: " + !!options.openAccess + ","))
            : read(decodeURIComponent(new URL(url).pathname.slice(1))))
          : Buffer.from(""),
      );
    }
  }
  const dom = new JSDOM(read("index.html"), {
    url: "https://site.test/" + hash,
    runScripts: "dangerously",
    resources: new Resources(),
    virtualConsole: new VirtualConsole().on("jsdomError", (e) => {
      if (!e.message.includes("HTMLCanvasElement")) errors.push(e.message);
    }),
    beforeParse(w) {
      w.ResizeObserver ||= class { observe() {} unobserve() {} disconnect() {} };
      w.requestAnimationFrame = (callback) =>
        w.setTimeout(() => callback(Date.now()), 16);
      w.cancelAnimationFrame = w.clearTimeout;
      w.scrollTo = () => {};
      w.Element.prototype.scrollIntoView ||= () => {};
      w.matchMedia = () => ({ matches: false });
      w.TextDecoder = TextDecoder;
      w.TextEncoder = TextEncoder;
      w.crypto.randomUUID = require("node:crypto").randomUUID;
      Object.defineProperty(w.crypto, 'subtle', {value:require('node:crypto').webcrypto.subtle});
      w.AbortSignal.timeout = AbortSignal.timeout;
      w.structuredClone = structuredClone;
      w.fetch = async (url, request = {}) => {
        const u = new URL(url, w.location.href);
        calls.push(u.pathname);
        if(options.request){const result=await options.request(u,request);if(result)return result;}
        if (u.hostname === "site.test") {
          if (u.pathname === '/content/dictionary-english.json') return new Response(read('content/dictionary-english.json'));
          if (u.pathname.endsWith("core.bin")) return new Response(core);
          if (u.pathname.endsWith("defs.bin"))
            return options.definitions?.() || new Response(defs);
        }
        if (u.pathname === '/english') return options.english?.(u, request) || new Response('{}', {status:404});
        if (u.pathname === "/entries") return new Response("[]");
        if (u.pathname === "/entry")
          return (
            options.entry?.(request) || new Response("{}", { status: 404 })
          );
        if (u.pathname.includes("site_settings"))
          return new Response(
            JSON.stringify([{ features: options.features || {}, welcome: {} }]),
          );
        if (u.pathname.includes("profiles"))
          return (
            options.profile?.() ||
            new Response(
              JSON.stringify([
                {
                  user_id: "fixture",
                  role: "learner",
                  unlocked: ["B1"],
                  level: "B1",
                },
              ]),
            )
          );
        if (u.pathname.includes("grammar_results"))
          return options.results?.(u) || new Response("[]");
        if (u.pathname.includes("user_data")) return new Response("[]");
        if (u.pathname.includes("/functions/v1/lessons")) return new Response("Unavailable", { status: 503 });
        return new Response("[]");
      };
      if (options.features)
        w.localStorage.setItem(
          "gd_site",
          JSON.stringify({ features: options.features }),
        );
      for (const [key, value] of Object.entries(options.stored || {}))
        w.localStorage.setItem(key, JSON.stringify(value));
      if (options.account)
        w.localStorage.setItem(
          "gd_session",
          JSON.stringify({
            expires_at: Date.now() / 1000 + 3600,
            access_token: "offline",
            user: { id: "fixture", email: "fixture@example.invalid" },
          }),
        );
    },
  });
  await new Promise((resolve) =>
    dom.window.addEventListener("load", resolve, { once: true }),
  );
  await until(() => dom.window.KONTO);
  return {
    window: dom.window,
    document: dom.window.document,
    calls,
    errors,
    close: async () => {
      await new Promise((r) => setTimeout(r, 30));
      dom.window.close();
    },
  };
}
test("welcome skips dictionary and grammar and a slow search preserves the typed word", async () => {
  const s = await site();
  try {
    await until(() => s.document.querySelector(".kd-look"));
    assert.ok(!s.calls.some((p) => /\.bin$|grammatik\//.test(p)));
    s.window.KONTO.lookup("Haus");
    await until(() => s.document.querySelector("#q")?.value === "Haus");
    assert.ok(s.document.querySelector("#sug li"));
    assert.ok(s.calls.includes("/core.bin"));
    assert.ok(!s.calls.includes("/defs.bin"));
    assert.deepEqual(s.errors, []);
  } finally {
    await s.close();
  }
});
test('editorial word illustrations use a safe absolute asset URL',async()=>{
 const s=await site('#/start');try{const list=await s.window.eval("findImgs({w:'erwerben',ps:'v'})");assert.equal(list[0].src,'https://site.test/assets/words/erwerben.svg');assert.equal(s.window.safeLink(list[0].src),list[0].src);}finally{await s.close()}
});
test('home suggestions open a word directly without a search-page detour',async()=>{
 const s=await site('#/start');try{
 await until(()=>s.document.querySelector('#home-word'));
 const input=s.document.querySelector('#home-word');input.value='erwerben';input.dispatchEvent(new s.window.Event('input'));
 await until(()=>s.document.querySelector('#home-suggestions a'));
 assert.equal(s.window.location.hash,'#/start');assert.equal(input.getAttribute('aria-expanded'),'true');
 assert.ok(!s.calls.includes('/defs.bin'));
 input.dispatchEvent(new s.window.KeyboardEvent('keydown',{key:'Enter',bubbles:true,cancelable:true}));
 await until(()=>s.window.location.hash.includes('/w/erwerben'));
 assert.deepEqual(s.errors,[]);
 }finally{await s.close()}
});
test("the homepage live-class link opens the class catalogue without loading the dictionary", async () => {
  const s = await site("#/start");
  try {
    await until(() => s.document.querySelector('.kd-home-link'));
    s.document.querySelector('.kd-home-link').click();
    await until(() => s.document.querySelector('h1')?.textContent === 'Live instructor-led German classes');
    assert.ok(s.calls.includes('/rest/v1/rpc/live_class_catalog'));
    assert.ok(!s.calls.some((p) => /\.bin$|grammatik\//.test(p)));
    assert.deepEqual(s.errors, []);
  } finally {
    await s.close();
  }
});
test('English meanings and example translations always show, without on/off buttons', async () => {
  const s = await site('#/w/lernen');
  try {
    // An "off" choice stored before the buttons were removed no longer hides anything.
    s.window.localStorage.setItem('gd_english','off');
    s.window.localStorage.setItem('gd_english_examples','off');
    s.window.route();
    await until(()=>s.document.querySelector('.english-gloss')?.textContent);
    const meanings = [...s.document.querySelectorAll('.english-gloss')];
    assert.equal(meanings[0].textContent,'to learn');
    assert.equal(meanings[0].hidden,false);
    assert.ok([...s.document.querySelectorAll('.dictionary-extra summary')].every(summary=>!summary.closest('i')));
    assert.ok(Object.keys(s.window.localStorage).some(key=>key.startsWith('gd_en_')));
    assert.ok(meanings.some(line=>line.textContent==='to study; to revise (for an exam or for school)'));
    const examples = [...s.document.querySelectorAll('.english-example')];
    await until(()=>examples[0].dataset.ready);
    assert.equal(examples[0].hidden,false);
    assert.equal(examples[0].textContent,"I've been learning German at the adult education centre for two years.");
    assert.ok(examples[0].parentElement.textContent.includes('Ich lerne seit zwei Jahren Deutsch'));
    assert.equal(s.document.querySelector('.english-toggle'),null);
    assert.ok(!/English translations|Example translations|Englische Übersetzungen|Beispiele übersetzen/.test(s.document.querySelector('.entry').textContent));
    assert.deepEqual(s.errors,[]);
  } finally {await s.close();}
});
test('generated translations render as text and a failed request can be retried', async () => {
  let failing=true;
  const s=await site('#/w/Garten',{english:(_url,request)=> {
    if (!request.method) return new Response('{}',{status:404});
    return failing ? new Response('{}',{status:503}) : Response.json({version:1,reviewed:false,items:[{key:'s0',en:'garden; park <img src=x onerror=bad()>'},{key:'e0:0',en:'The children are playing in the garden.'}]});
  }});
  try {
    await until(()=>s.document.querySelector('.english-retry'));
    failing=false; s.document.querySelector('.english-retry').click();
    await until(()=>s.document.querySelector('.english-gloss')?.textContent.includes('garden; park'));
    assert.equal(s.document.querySelector('.english-gloss img'),null);
    assert.doesNotMatch(s.document.querySelector('.english-status').textContent,/Machine translated|Maschinell/);
    assert.deepEqual(s.errors,[]);
  } finally {await s.close();}
});
test("the sign-in dialog has labels, traps focus and restores focus on Escape", async () => {
  const s = await site("#/start");
  try {
    const opener = s.document.querySelector("#acct");
    opener.focus();
    opener.click();
    const sheet = s.document.querySelector("#sheet");
    assert.equal(sheet.getAttribute("role"), "dialog");
    assert.ok(s.document.querySelector('label[for="ac_em"]'));
    assert.ok(s.document.querySelector('label[for="ac_pw"]'));
    const buttons = sheet.querySelectorAll("button");
    buttons[buttons.length - 1].focus();
    s.document.dispatchEvent(
      new s.window.KeyboardEvent("keydown", {
        key: "Tab",
        bubbles: true,
        cancelable: true,
      }),
    );
    assert.equal(s.document.activeElement, sheet.querySelector("button"));
    s.document.dispatchEvent(
      new s.window.KeyboardEvent("keydown", { key: "Escape", bubbles: true }),
    );
    assert.equal(
      s.document.querySelector("#modal").getAttribute("aria-hidden"),
      "true",
    );
    assert.equal(s.document.activeElement, opener);
    assert.equal(s.document.documentElement.lang, "en");
  } finally {
    await s.close();
  }
});
test("signup blocks malformed addresses and typos before making an Auth request", async () => {
  const s = await site("#/start");
  try {
    s.window.ACCT.sheet("up");
    const input = s.document.querySelector("#ac_em");
    s.document.querySelector("#ac_pw").value = "fixture-password";
    input.value = "eddymulindwa03@hmail.com";
    await s.window.ACCT.submit("up");
    assert.ok(!s.calls.includes("/auth/v1/signup"));
    assert.equal(input.getAttribute("aria-invalid"), "true");
    assert.match(s.document.querySelector("#ac_email_feedback").textContent, /eddymulindwa03@gmail.com/);
    assert.equal(input.checkValidity(), false);
    s.document.querySelector("#ac_email_feedback button").click();
    assert.equal(input.value, "eddymulindwa03@gmail.com");
    assert.equal(input.checkValidity(), true);
    input.value = "person@company";
    await s.window.ACCT.submit("up");
    assert.ok(!s.calls.includes("/auth/v1/signup"));
    assert.match(input.validationMessage, /complete email address/);
    input.value = "student@deutschklinik.com";
    input.dispatchEvent(new s.window.Event("blur"));
    assert.equal(input.checkValidity(), true);
    input.value = "intentional@hmail.com";
    input.dispatchEvent(new s.window.Event("blur"));
    s.document.querySelectorAll("#ac_email_feedback button")[1].click();
    assert.equal(input.checkValidity(), true);
    await s.window.ACCT.submit("up");
    assert.ok(s.calls.includes("/auth/v1/signup"));
  } finally {
    await s.close();
  }
});
test("failed definitions settle, show retry and recover on the next click", async () => {
  let n = 0;
  const s = await site("#/w/Haus", {
    definitions: () =>
      new Response(++n === 1 ? "" : defs, { status: n === 1 ? 503 : 200 }),
  });
  try {
    await until(() => s.document.querySelector("#view .empty button"));
    s.document.querySelector("#view .empty button").click();
    await until(() => s.document.querySelector(".entry"));
    assert.equal(n, 2);
    assert.ok(s.document.querySelector(".def").textContent.includes("Haus"));
    assert.equal(
      s.document.querySelector(".entry h1").textContent.replace(/·/g, ""),
      "Haus",
    );
    assert.match(s.document.title, /Haus/);
    assert.equal(s.document.querySelectorAll(".def > ol > li.ds").length, 3);
    assert.ok(s.document.querySelector(".more-senses summary"));
    assert.deepEqual(s.errors, []);
  } finally {
    await s.close();
  }
});
test("course overview, contents and progress need no full chapter or dictionary", async () => {
  const s = await site("#/v", { account: true, features: { vocab: "everyone" }, profile: () => new Response('[{"user_id":"fixture","role":"learner","unlocked":["A1"],"level":"A1"}]') });
  try {
    await until(() => s.document.querySelector("#grlist .gr-row[data-n]"));
    s.document.querySelector(".gr-exp").click();
    assert.ok(s.document.querySelector(".gr-cl a"));
    assert.ok(!s.calls.some((p) => /k\d+\.js$|\.bin$/.test(p)));
    s.window.location.hash = "#/v/fortschritt";
    await until(() => s.document.querySelector(".gr-ptab"));
    assert.ok(!s.calls.some((p) => /k\d+\.js$|\.bin$/.test(p)));
    s.window.location.hash = "#/v/201";
    await until(() => s.document.querySelector("#view .empty"));
    assert.ok(s.calls.includes("/functions/v1/lessons"));
    assert.deepEqual(s.calls.filter((p) => /k\d+\.js$/.test(p)), []);
    assert.deepEqual(s.errors, []);
  } finally {
    await s.close();
  }
});
test("a missing catalogue entry leaves that chapter coming soon without breaking the overview", async () => {
  const catalog = read("grammatik/catalog.js").toString().replace(/^  "201":.*\n/m, "");
  const s = await site("#/v", { catalog, account: true, features: { vocab: "everyone" }, profile: () => new Response('[{"user_id":"fixture","role":"learner","unlocked":["A1"],"level":"A1"}]') });
  try {
    await until(() => s.document.querySelector('.gr-row[data-n="202"]'));
    assert.equal(s.document.querySelector('.gr-row[data-n="201"]'), null);
    assert.ok(s.document.querySelector('.gr-row[data-n="202"]'));
    assert.ok(s.document.querySelector('#grlist .gr-card.soon[title="Kommt bald"]'));
    assert.deepEqual(s.errors, []);
  } finally {
    await s.close();
  }
});
test("result history follows stable cursors even when the API caps each response", async () => {
  const rows = Array.from({ length: 5010 }, (_, i) => ({
    id: i + 1,
    chapter: 1,
    exercise: "u1",
    score: 1,
    total: 1,
  }));
  const s = await site("#/settings", {
    account: true,
    results: (url) => {
      const after = Number(url.searchParams.get("id").slice(3));
      return new Response(
        JSON.stringify(rows.filter((row) => row.id > after).slice(0, 100)),
      );
    },
  });
  try {
    const all = await s.window.ACCT.resultRows("&user_id=eq.fixture");
    assert.equal(all.length, 5010);
    assert.equal(all[5009].id, 5010);
    assert.deepEqual(s.errors, []);
  } finally {
    await s.close();
  }
});
test("an AI suggestion awaiting review stays off the public dictionary", async () => {
  const s = await site("#/", {
    account: true,
    entry: (request) => {
      assert.match(request.headers.Authorization, /^Bearer /);
      return new Response('{"pending":true}', { status: 202 });
    },
  });
  try {
    await until(() => s.document.querySelector("#q"));
    await s.window.createAI("Testvorschlag");
    assert.match(
      s.document.querySelector("#view").textContent,
      /Submitted for review/,
    );
    assert.equal(s.document.querySelector(".entry"), null);
  } finally {
    await s.close();
  }
});
test("failed profiles close enrolled content and retry restores only enrolled levels", async () => {
  let broken = true;
  const s = await site("#/v", {
    account: true,
    profile: () =>
      broken
        ? new Response('{"message":"offline"}', { status: 503 })
        : new Response(
            '[{"user_id":"fixture","role":"learner","unlocked":["B1"],"level":"B1"}]',
          ),
  });
  try {
    await until(() => s.document.querySelector(".kd-gate button"));
    assert.equal(s.window.KONTO.can("vocab"), false);
    assert.equal(s.window.KONTO.canOpen("A1"), false);
    broken = false;
    await s.window.KONTO.reload();
    await until(() => s.document.querySelector("#grlist"));
    assert.equal(s.window.KONTO.canOpen("B1"), true);
    assert.equal(s.window.KONTO.canOpen("A1"), false);
    assert.deepEqual(s.errors, []);
  } finally {
    await s.close();
  }
});
test("with openAccess on, a signed-out visitor opens every level and course", async () => {
  assert.match(read("config.js").toString(), /^  openAccess: (true|false),$/m);
  const s = await site("#/g", { openAccess: true, features: { grammar: "enrolled", vocab: "off" } });
  try {
    await until(() => s.document.querySelector("#grlist"));
    assert.equal(s.window.ACCT.user(), null);
    for (const l of ["A1", "A2", "B1", "B2", "C1"]) assert.equal(s.window.KONTO.canOpen(l), true);
    for (const f of ["grammar", "vocab", "lists", "cards"]) assert.equal(s.window.KONTO.can(f), true);
    assert.equal(s.document.querySelector("#grlist .gr-pp .lucide-lock, #grlist [data-lucide=lock]"), null);
    assert.deepEqual(s.errors, []);
  } finally { await s.close(); }
});
test("a late account language updates the games page without navigation", async () => {
  let release;
  const profile = new Promise(resolve => release = resolve);
  const s = await site("#/play", { account: true, profile: () => profile });
  try {
    await until(() => s.document.querySelector(".play-heading h1"));
    assert.equal(s.document.querySelector(".play-heading h1").textContent, "Ready, set, play.");
    release(new Response('[{"user_id":"fixture","role":"learner","level":"A1","unlocked":["A1"],"ui_lang":"de"}]'));
    await until(() => s.document.querySelector(".play-heading h1")?.textContent.includes("Auf die Plätze."));
    assert.ok(s.document.querySelector('a[href="#/play/solo"]').textContent.includes("Schnelles Quiz"));
    assert.deepEqual(s.errors, []);
  } finally { await s.close(); }
});
test('visitor navigation stays at three destinations on dictionary and games routes', async()=>{
  const s=await site('#/start');
  const visible=()=>[...s.document.querySelectorAll('#tabs a')].filter(a=>!a.hidden).map(a=>a.dataset.t);
  try {
    await until(()=>s.document.querySelector('.kd-home'));
    assert.deepEqual(visible(),['start','home','play']);
    s.window.location.hash='#/';
    await until(()=>s.document.querySelector('.topic-gallery'));
    assert.deepEqual(visible(),['start','home','play']);
    assert.equal(s.document.querySelector('#dictionary-topics').open,false);
    s.window.location.hash='#/play';
    await until(()=>s.document.querySelector('.play-shelf'));
    assert.deepEqual(visible(),['start','home','play']);
    assert.equal(s.document.querySelectorAll('.play-tile').length,3);
    assert.equal(s.document.querySelector('.play-more').open,false);
    assert.deepEqual(s.errors,[]);
  } finally {await s.close();}
});
test('dictionary collections render a small first page and filter without losing their words',async()=>{
  const s=await site('#/cat/essen');
  try {
    await until(()=>s.document.querySelector('#cat-words .wrow'));
    assert.equal(s.document.querySelectorAll('#cat-words .wrow').length,60);
    const word=s.document.querySelector('#cat-words .hw').textContent;
    s.document.querySelector('#cat-more').click();
    assert.equal(s.document.querySelectorAll('#cat-words .wrow').length,120);
    const input=s.document.querySelector('#cat-filter'); input.value=word; input.dispatchEvent(new s.window.Event('input',{bubbles:true}));
    assert.ok(s.document.querySelector('#cat-words').textContent.includes(word));
    assert.ok(s.document.querySelectorAll('#cat-words .wrow').length<60);
    assert.deepEqual(s.errors,[]);
  } finally {await s.close();}
});
test('word-map taps and Enter only preview; the explicit link opens an entry and English stays with the preview',async()=>{
  const s=await site('#/w/lernen',{english:(_url,request)=>!request.method?new Response('{}',{status:404}):Response.json({version:1,reviewed:false,items:[{key:'s0',en:'a related meaning'}]})});
  try {
    await until(()=>s.document.querySelector('.word-space g.node'));
    const node=s.document.querySelector('.word-space g.node');
    s.document.dispatchEvent(new s.window.Event('touchstart',{bubbles:true}));
    const click=()=>node.dispatchEvent(new s.window.MouseEvent('click',{bubbles:true}));
    click();click();
    assert.equal(s.window.location.hash,'#/w/lernen');
    assert.equal(s.document.querySelectorAll('.wmpop').length,1);
    assert.equal(node.getAttribute('aria-expanded'),'true');
    node.focus();
    node.dispatchEvent(new s.window.KeyboardEvent('keydown',{key:'Enter',bubbles:true,cancelable:true}));
    assert.equal(s.window.location.hash,'#/w/lernen');
    await until(()=>s.document.querySelector('.wmpop .wm-en')?.textContent);
    assert.equal(s.document.querySelector('.wmpop .wm-en').lang,'en');
    const link=s.document.querySelector('.wmpop .wmgo'),href=link.getAttribute('href');
    link.click();await until(()=>s.window.location.hash===href);
    assert.deepEqual(s.errors,[]);
  } finally {await s.close();}
});
test('the first mobile pointer tap opens a word preview and compatibility mouse events do not hide it',async()=>{
 const s=await site('#/w/lernen');try{
  await until(()=>s.document.querySelector('.word-space g.node'));const node=s.document.querySelector('.word-space g.node');
  const event=(type,pointerType)=>{const e=new s.window.Event(type,{bubbles:true,cancelable:true});Object.assign(e,{pointerType,clientX:80,clientY:90});return e;};
  node.dispatchEvent(event('pointerdown','touch'));node.dispatchEvent(event('pointerup','touch'));
  assert.equal(node.getAttribute('aria-expanded'),'true');assert.ok(s.document.querySelector('.wmpop.on'));
  node.dispatchEvent(event('pointerout','mouse'));
  await new Promise(r=>setTimeout(r,260));
  assert.ok(s.document.querySelector('.wmpop.on'));assert.equal(s.window.location.hash,'#/w/lernen');
  assert.deepEqual(s.errors,[]);
 }finally{await s.close();}
});

test('a learner keeps their school identity across tools, switches cleanly, and loses it on sign-out',async()=>{
 let org={id:'00000000-0000-4000-ab00-000000000081',name:'Gold School',kind:'school',theme:'#ebdf13',contact_email:'help@gold.invalid',logo_url:'https://site.test/icon-64.png'};
 const s=await site('#/start',{account:true,profile:()=>Response.json([{user_id:'fixture',role:'learner',display_name:'Learner',unlocked:['A1'],level:'A1',org_id:org.id}]),request:async u=>u.pathname==='/rest/v1/rpc/my_org'?Response.json(org):undefined});
 try{await until(()=>s.document.documentElement.dataset.school==='true');
 for(const route of ['#/','#/decks','#/play','#/settings','#/kurs/A1','#/g']){s.window.location.hash=route;await new Promise(r=>setTimeout(r,60));assert.equal(s.document.querySelector('header .brand').textContent,'Gold School');assert.equal(s.document.documentElement.style.getPropertyValue('--brand'),'#ebdf13');assert.ok(s.document.title.includes('Gold School'));assert.ok(s.document.querySelector('.site-footer a[href="mailto:help@gold.invalid"]'));}
 assert.notEqual(s.document.documentElement.style.getPropertyValue('--ac'),'#ebdf13');assert.equal(s.document.querySelector('link[rel=icon]').href,org.logo_url);
 org={id:'00000000-0000-4000-ab00-000000000082',name:'Green School',kind:'school',theme:'#28634c',contact_email:'help@green.invalid'};await s.window.KONTO.reload();assert.equal(s.document.querySelector('header .brand').textContent,'GGreen School');assert.ok(!s.document.querySelector('.site-footer').textContent.includes('Gold School'));assert.equal(s.window.KONTO.brand().id,org.id);
 await s.window.ACCT.signOut();assert.equal(s.document.documentElement.dataset.school,'false');assert.match(s.document.querySelector('header .brand').textContent,/Deutschklinik/);assert.equal(s.window.KONTO.brand(),null);assert.equal(s.document.documentElement.style.getPropertyValue('--brand'),'');assert.deepEqual(s.errors,[]);
 }finally{await s.close()}
});
test('visitors retain a public school identity while exploring its learning tools',async()=>{
 const org={id:'00000000-0000-4000-ab00-000000000081',name:'Gold School',kind:'school',theme:'#ac8935'};
 const s=await site('#/schule/'+org.id,{request:async u=>u.pathname==='/rest/v1/rpc/org_page'?Response.json(org):u.pathname==='/rest/v1/rpc/org_public_terms'?Response.json([]):undefined});
 try{await until(()=>s.window.KONTO.brand()?.id===org.id);s.window.location.hash='#/';await until(()=>s.document.querySelector('#q'));assert.ok(s.document.querySelector('header .brand').textContent.includes(org.name));assert.equal(s.window.KONTO.brand().id,org.id);assert.equal(s.document.querySelector('#tabs a[data-t=start]').getAttribute('href'),'#/schule/'+org.id);s.window.ACCT.sheet('in');assert.ok(s.document.querySelector('#modal').textContent.includes(org.name));}finally{await s.close()}
});
test('a late public school response cannot overwrite the current learner school',async()=>{
 let release;const held=new Promise(r=>release=r),own={id:'00000000-0000-4000-ab00-000000000081',name:'Own School',kind:'school',theme:'#28634c'};
 const s=await site('#/schule/00000000-0000-4000-ab00-000000000082',{account:true,profile:()=>Response.json([{user_id:'fixture',role:'learner',unlocked:['A1'],level:'A1',org_id:own.id}]),request:async u=>{if(u.pathname==='/rest/v1/rpc/my_org')return Response.json(own);if(u.pathname==='/rest/v1/rpc/org_page')return held;if(u.pathname==='/rest/v1/rpc/org_public_terms')return Response.json([])}});
 try{await until(()=>s.window.KONTO.brand()?.id===own.id);s.window.location.hash='#/decks';await new Promise(r=>setTimeout(r,50));release(Response.json({id:'00000000-0000-4000-ab00-000000000082',name:'Other School',kind:'school',theme:'#cc8855'}));await new Promise(r=>setTimeout(r,100));assert.equal(s.window.KONTO.brand().id,own.id);assert.ok(!s.document.querySelector('header .brand').textContent.includes('Other School'));}finally{release(Response.json(null));await s.close()}
});
test('grouped appearance and account controls remain operable',async()=>{
 const s=await site('#/start');try{const group=s.document.querySelector('.header-tools'),theme=group.querySelector('#theme');assert.ok(group.querySelector('#acct'));theme.click();assert.equal(s.document.documentElement.dataset.theme,'dark');assert.equal(theme.getAttribute('aria-pressed'),'true');theme.click();assert.equal(s.document.documentElement.dataset.theme,'light');group.querySelector('#acct').click();await until(()=>s.document.querySelector('#ac_em'));assert.deepEqual(s.errors,[]);}finally{await s.close()}
});
test('unchanged school refresh keeps the hero, logo and favicon mounted',async()=>{
 const org={id:'00000000-0000-4000-ab00-000000000081',owner:'fixture',name:'Das Berliner Language Centre',theme:'#ac8935',kind:'school',logo_url:'https://site.test/icon-64.png',pass_mark:70};let loads=0;
 const s=await site('#/start/'+org.id,{account:true,profile:()=>Response.json([{user_id:'fixture',role:'school',unlocked:[],org_id:org.id}]),request:async u=>{
 if(u.pathname==='/rest/v1/orgs')return Response.json([org]);if(u.pathname==='/rest/v1/rpc/my_org')return Response.json(org);if(u.pathname==='/rest/v1/classes'){loads++;return Response.json([])}
 }});try{await until(()=>s.document.querySelector('.kd-hero'));
 const hero=s.document.querySelector('.kd-hero'),logo=s.document.querySelector('header .brand img'),favicon=s.document.querySelector('link[rel=icon]'),before=loads;assert.ok(logo);
 s.window.KONTO.refresh();assert.equal(s.document.querySelector('.kd-hero'),hero);await until(()=>loads>before);await new Promise(r=>setTimeout(r,100));assert.equal(s.document.querySelector('.kd-hero'),hero);
 await s.window.KONTO.reload();await new Promise(r=>setTimeout(r,100));assert.equal(s.document.querySelector('header .brand img'),logo);assert.equal(s.document.querySelector('link[rel=icon]'),favicon);assert.equal(s.document.querySelector('.kd-hero'),hero);assert.deepEqual(s.errors,[]);
 }finally{await s.close()}
});
for(const kind of ['teacher','school'])test(`a ${kind} gets its own favicon and can send an addressed invitation`,async()=>{
 const org={id:'00000000-0000-4000-ab00-000000000081',owner:'fixture',name:'Gold classroom',theme:'#ac8935',kind,pass_mark:70},course={id:'00000000-0000-4000-ab00-000000000082',name:'German A1',level:'A1',term_name:'Spring',starts_on:'2027-02-01',ends_on:'2027-02-28',schedule:'Mon 18:00 EAT'};let sends=0;
 const s=await site('#/klasse',{account:true,profile:()=>Response.json([{user_id:'fixture',role:kind,unlocked:[],org_id:null}]),request:async(u,r)=>{
 if(u.pathname==='/rest/v1/orgs')return Response.json([org]);if(u.pathname==='/rest/v1/classes')return Response.json([course]);
 if(u.pathname==='/rest/v1/invites'&&r.method==='POST')return Response.json([{code:'abcdef123456'}]);
 if(u.pathname==='/course-invitation'){sends++;return Response.json({sent:true})}
 if(u.pathname==='/course-invitation/status')return Response.json({invitations:[{code:'abcdef123456',state:'sent'}]});
 }});try{await until(()=>s.document.querySelector('.ks-cls'));
 assert.equal(s.document.querySelectorAll('link[rel=icon]').length,1);assert.ok(decodeURIComponent(s.document.querySelector('link[rel=icon]').href).includes('#ac8935'));
 s.window.KONTO.sendClassInvite(course.id);s.document.querySelector('#ci_email').value='learner@example.invalid';await s.window.KONTO.sendClassInviteNow(course.id);assert.equal(sends,1);
 await until(()=>s.document.querySelector('#mail_status_'+course.id));await s.window.KONTO.checkInvitationMail(course.id);assert.match(s.document.querySelector('#mail_status_'+course.id).textContent,/Accepted by mail provider/);
 assert.deepEqual(s.errors,[]);
 }finally{await s.close()}
});
test('a teacher can preview and retry an addressed term email without creating more invitations',async()=>{
 const org={id:'00000000-0000-4000-ab00-000000000081',owner:'fixture',name:'Teacher studio',kind:'teacher',pass_mark:70},course={id:'00000000-0000-4000-ab00-000000000082',name:'Evening German',level:'A1',term_name:'Spring',starts_on:'2027-02-01',ends_on:'2027-02-28',schedule:'Mon 18:00 EAT'};let inserts=0,sends=0,body;
 const s=await site('#/klasse',{account:true,profile:()=>Response.json([{user_id:'fixture',role:'teacher',unlocked:[],org_id:null}]),request:async(u,r)=>{
  if(u.pathname==='/rest/v1/orgs')return Response.json([org]);
  if(u.pathname==='/rest/v1/classes')return Response.json([course]);
  if(u.pathname==='/rest/v1/invites'&&r.method==='POST'){inserts++;body=JSON.parse(r.body);return Response.json([{code:'abcdef123456'}]);}
  if(u.pathname==='/course-invitation/preview')return Response.json({html:'<h1>Spring invitation</h1>'});
  if(u.pathname==='/course-invitation'){sends++;return sends===1?Response.json({error:'Please retry this saved invitation.'},{status:502}):Response.json({sent:true});}
 }});
 try{
  await until(()=>s.document.querySelector('.ks-cls'));
  s.window.KONTO.sendClassInvite(course.id);
  assert.ok(s.document.querySelector('.invite-summary').textContent.includes('Spring'));
  s.document.querySelector('#ci_name').value='Learner';s.document.querySelector('#ci_email').value='learner@example.invalid';
  await s.window.KONTO.previewInvite(course.id);assert.ok(s.document.querySelector('#ci_preview').srcdoc.includes('Spring invitation'));assert.equal(sends,0);
  await s.window.KONTO.sendClassInviteNow(course.id);assert.ok(s.document.querySelector('#ci_status').textContent.includes('retry'));assert.equal(s.document.querySelector('#ci_send').disabled,false);
  await s.window.KONTO.sendClassInviteNow(course.id);assert.equal(inserts,1);assert.equal(sends,2);assert.equal(body.recipient_email,'learner@example.invalid');assert.equal(body.class_id,course.id);
  assert.deepEqual(s.errors,[]);
 }finally{await s.close();}
});
test('a late class load cannot erase the current dashboard invitation choices',async()=>{
 const org={id:'00000000-0000-4000-ab00-000000000091',owner:'fixture',name:'Teacher studio',kind:'teacher',pass_mark:70},course={id:'00000000-0000-4000-ab00-000000000092',name:'Evening class',level:'A1',term_name:'Spring',starts_on:'2027-02-01',ends_on:'2027-02-28',schedule:'Mon 18:00 EAT'};let release,loads=0;
 const held=new Promise(r=>release=r);
 const s=await site('#/klasse',{account:true,profile:()=>Response.json([{user_id:'fixture',role:'teacher',unlocked:[],org_id:null}]),request:async(u)=>{
  if(u.pathname==='/rest/v1/orgs')return Response.json([org]);
  if(u.pathname==='/rest/v1/classes'){loads++;if(loads===1)return held;return Response.json([course]);}
 }});
 try{
  await until(()=>loads>=1);s.window.location.hash='#/start/'+org.id;
  await until(()=>s.document.querySelector('[onclick="KONTO.inviteLearner()"]'));
  release(Response.json([]));await new Promise(r=>setTimeout(r,30));
  await s.window.KONTO.inviteLearner();assert.ok(s.document.querySelector('#ci_class').textContent.includes('Evening class'));
  assert.deepEqual(s.errors,[]);
 }finally{release(Response.json([]));await s.close();}
});
test('an ended session opens sign-in and restores the invitation draft after the same user signs in',async()=>{
 const org={id:'00000000-0000-4000-ab00-0000000000a1',owner:'fixture',name:'Teacher studio',kind:'teacher',pass_mark:70},course={id:'00000000-0000-4000-ab00-0000000000a2',name:'German',level:'A1',term_name:'Spring',starts_on:'2027-02-01',ends_on:'2027-02-28',schedule:'Mon 18:00 EAT'};
 const s=await site('#/klasse',{account:true,profile:()=>Response.json([{user_id:'fixture',role:'teacher',unlocked:[],org_id:null}]),request:async(u)=>{
  if(u.pathname==='/rest/v1/orgs')return Response.json([org]);if(u.pathname==='/rest/v1/classes')return Response.json([course]);
  if(u.pathname==='/course-invitation/preview')return Response.json({error:'session_not_found'},{status:401});
 }});
 try{
  await until(()=>s.document.querySelector('.ks-cls'));s.window.KONTO.sendClassInvite(course.id);
  s.document.querySelector('#ci_name').value='A learner';s.document.querySelector('#ci_email').value='learner@example.invalid';
  await s.window.KONTO.previewInvite(course.id);
  assert.equal(s.document.querySelector('#ac_em').value,'fixture@example.invalid');assert.ok(s.document.querySelector('#ac_msg').textContent.includes('session has ended'));
  s.window.dispatchEvent(new s.window.CustomEvent('acct:in',{detail:{fresh:false}}));
  await until(()=>s.document.querySelector('#ci_email'));
  assert.equal(s.document.querySelector('#ci_email').value,'learner@example.invalid');assert.equal(s.document.querySelector('#ci_name').value,'A learner');
  assert.deepEqual(s.errors,[]);
 }finally{await s.close();}
});

test('signup opens the app immediately, shows a quiet confirmation prompt and confirms only after an explicit click',async()=>{
 const uid='00000000-0000-4000-ab00-000000000092';
 let verified=false,confirmations=0,resends=0;
 const s=await site('#/start',{profile:()=>Response.json([{user_id:uid,role:'learner',display_name:'Alex',level:'A1',unlocked:['A1']}]),request:async(u,r)=>{
  if(u.pathname==='/auth/v1/signup')return Response.json({access_token:'fixture-token',refresh_token:'fixture-refresh',expires_in:3600,user:{id:uid,email:'alex@example.com',app_metadata:{dk_email_verification_required:true}}});
  if(u.pathname.endsWith('/email_verification_status'))return Response.json({verified,required:!verified,email:'alex@example.com'});
  if(u.pathname.endsWith('/request_email_verification')){resends++;return Response.json({queued:true});}
  if(u.pathname==='/email-verification/send')return Response.json({sent:true});
  if(u.pathname.endsWith('/confirm_email_token')){confirmations++;verified=true;assert.equal(JSON.parse(r.body).p_token,'a'.repeat(64));return Response.json({verified:true});}
 }});
 try{
  s.window.ACCT.sheet('up');s.document.querySelector('#ac_em').value='alex@example.com';s.document.querySelector('#ac_pw').value='fixture-password';s.document.querySelector('#su_pname').value='Alex';
  await s.window.ACCT.submit('up');await until(()=>s.window.ACCT.user()?.id===uid);await until(()=>!s.document.querySelector('#email-status-banner').hidden);
  assert.equal(s.window.location.hash,'#/start');assert.ok(s.document.querySelector('#email-status-banner').textContent.includes('Keep learning'));
  s.document.querySelector('#email-status-banner button').click();await until(()=>resends===1);
  s.window.location.hash='#/confirm-email/00000000-0000-4000-ab00-000000000092/'+'a'.repeat(64);
  await until(()=>s.document.querySelector('#email-confirm-action'));assert.equal(s.window.location.hash,'#/confirm-email');assert.equal(confirmations,0);
  s.document.querySelector('#email-confirm-action').click();await until(()=>confirmations===1);await until(()=>s.document.querySelector('#email-status-banner').hidden);assert.ok(!s.window.localStorage.getItem('gd_session').includes('a'.repeat(64)));assert.deepEqual(s.errors,[]);
 }finally{await s.close()}
});

test('a stored assignment cannot put markup or script into the learner pages',async()=>{
 const attack='"><img src=x onerror="window.pwned=1">',org={id:'00000000-0000-4000-ab00-000000000081',name:'Own School',kind:'school',theme:'#28634c',pass_mark:70};
 const tasks=[{id:'t1',class_id:'c1',title:'Week 1 <b>bold</b>',due_at:null,pass_mark:null,items:[{ch:attack,ex:attack},{ch:201,ex:attack},{ch:201,ex:'u1'},attack]}];
 const s=await site('#/aufgaben',{account:true,profile:()=>Response.json([{user_id:'fixture',role:'learner',unlocked:['A1'],level:'A1',org_id:org.id}]),request:async u=>{
  if(u.pathname==='/rest/v1/rpc/my_org')return Response.json(org);if(u.pathname==='/rest/v1/assignments')return Response.json(tasks);
 }});
 try{
  await until(()=>s.document.querySelector('#view .ks-t'));
  const check=()=>{const view=s.document.querySelector('#view');assert.equal(view.querySelectorAll('img[src="x"]').length,0);assert.equal(view.querySelector('.ks-t b b,.kd-tasks b b'),null);assert.equal(s.window.pwned,undefined);
   for(const a of view.querySelectorAll('.ks-it a,.kd-tasks a,li small a'))assert.match(a.getAttribute('href'),/^#\/(start|[gv]\/\d{1,5}(\/ue-[A-Za-z0-9_-]{1,40})?)$/);return view;};
  const links=[...check().querySelectorAll('.ks-it a')].map(a=>a.getAttribute('href'));
  assert.equal(links.length,2);assert.match(links[0],/^#\/[gv]\/201$/);assert.match(links[1],/^#\/[gv]\/201\/ue-u1$/);
  s.window.location.hash='#/start';await until(()=>[...s.document.querySelectorAll('#view b')].some(b=>b.textContent==='Week 1 <b>bold</b>')&&!s.document.querySelector('#view .ks-t'));
  check();assert.deepEqual(s.errors,[]);
 }finally{await s.close()}
});
test('the class page reads named columns, takes private details only for managed classes and offers set-up only there',async()=>{
 const org={id:'00000000-0000-4000-ab00-000000000081',owner:'the-owner',name:'Gold School',theme:'#ac8935',kind:'school',pass_mark:70};
 const own={id:'00000000-0000-4000-ab00-000000000082',org_id:org.id,teacher_id:'fixture',name:'Mine A1',level:'A1'},other={id:'00000000-0000-4000-ab00-000000000083',org_id:org.id,teacher_id:'colleague',name:'Colleague B1',level:'B1'};
 let installed=true;const selects=[],patches=[];
 const s=await site('#/klasse',{account:true,profile:()=>Response.json([{user_id:'fixture',role:'teacher',unlocked:[],org_id:org.id}]),request:async(u,r)=>{
  if(u.pathname==='/rest/v1/orgs')return Response.json(u.searchParams.get('owner')?[]:[org]);
  if(u.pathname==='/rest/v1/org_members')return Response.json(u.searchParams.get('select')==='org_id'?[{org_id:org.id}]:[]);
  if(u.pathname==='/rest/v1/rpc/my_org')return Response.json(org);
  if(u.pathname==='/rest/v1/rpc/class_private')return installed?Response.json([{id:own.id,meeting_details:'Room 1',notification_email:'fixture@example.invalid'},{id:other.id,meeting_details:'Not for me',notification_email:'colleague@example.invalid'}]):Response.json({code:'PGRST202',message:'not found'},{status:404});
  if(u.pathname==='/rest/v1/classes'){if(r.method==='PATCH'){patches.push([u.search,JSON.parse(r.body)]);return new Response(null,{status:204});}selects.push(u.searchParams.get('select'));
   return Response.json(u.searchParams.get('select').includes('meeting_details')?[{id:own.id,meeting_details:'Room 9',notification_email:null}]:[own,other]);}
 }});
 try{
  await until(()=>s.document.querySelectorAll('.ks-cls').length===2);
  assert.ok(selects.length>=1);for(const columns of selects){assert.ok(columns&&!columns.includes('*'));assert.ok(!columns.includes('meeting_details')&&!columns.includes('notification_email'));}
  const cards=[...s.document.querySelectorAll('.ks-cls')],mine=cards.find(c=>c.textContent.includes('Mine A1')),theirs=cards.find(c=>c.textContent.includes('Colleague B1'));
  assert.ok(mine.innerHTML.includes("KONTO.liveClassSheet('"+own.id+"')"));assert.ok(mine.innerHTML.includes("KONTO.classPass('"+own.id+"')"));
  assert.ok(!theirs.innerHTML.includes('KONTO.liveClassSheet'));assert.ok(!theirs.innerHTML.includes('KONTO.classPass'));assert.ok(!theirs.innerHTML.includes('KONTO.sendClassInvite'));assert.ok(!s.document.querySelector('#view').innerHTML.includes('Not for me'));
  s.window.KONTO.liveClassSheet(other.id);assert.equal(s.document.querySelector('#lc_meeting'),null);
  s.window.KONTO.liveClassSheet(own.id);await until(()=>s.document.querySelector('#lc_meeting'));
  assert.equal(s.document.querySelector('#lc_meeting').value,'Room 1');assert.equal(s.document.querySelector('#lc_notify').value,'fixture@example.invalid');
  s.document.querySelector('#lc_meeting').value='Room 2';await s.window.KONTO.saveLiveClass(own.id);await until(()=>patches.length===1);
  assert.equal(patches[0][0],'?id=eq.'+own.id);assert.equal(patches[0][1].meeting_details,'Room 2');
  // Before the manager lookup exists on the server the page reads the same two fields directly.
  installed=false;selects.length=0;s.window.KONTO.refresh();await until(()=>selects.some(c=>c==='id,meeting_details,notification_email'));
  await until(()=>s.document.querySelectorAll('.ks-cls').length===2);s.window.KONTO.liveClassSheet(own.id);await until(()=>s.document.querySelector('#lc_meeting')?.value==='Room 9');
  assert.deepEqual(s.errors,[]);
 }finally{await s.close()}
});
test('an email is confirmed only by its own signed-in account; stopping reminders needs only the link',async()=>{
 const uid='00000000-0000-4000-ab00-000000000092',token='a'.repeat(64);let calls=[],verified=false;
 const s=await site('#/confirm-email/'+uid+'/'+token,{profile:()=>Response.json([{user_id:uid,role:'learner',display_name:'Alex',level:'A1',unlocked:['A1']}]),request:async(u,r)=>{
  if(u.pathname==='/auth/v1/token')return Response.json({access_token:'fixture-token',refresh_token:'fixture-refresh',expires_in:3600,user:{id:JSON.parse(r.body).email==='alex@example.com'?uid:'someone-else',email:JSON.parse(r.body).email,app_metadata:{dk_email_verification_required:true}}});
  if(u.pathname.endsWith('/email_verification_status'))return Response.json({verified,required:!verified,email:'alex@example.com'});
  if(u.pathname==='/email-verification/send')return Response.json({sent:true});
  if(u.pathname.endsWith('/confirm_email_token')){const body=JSON.parse(r.body);calls.push({stop:body.p_stop,auth:r.headers.Authorization||null});if(!body.p_stop)verified=true;return Response.json(body.p_stop?{stopped:true}:{verified:true});}
 }});
 const signIn=async email=>{s.window.ACCT.sheet('in');await until(()=>s.document.querySelector('#ac_em'));s.document.querySelector('#ac_em').value=email;s.document.querySelector('#ac_pw').value='fixture-password';await s.window.ACCT.submit('in');};
 try{
  await until(()=>s.document.querySelector('#email-confirm-action'));assert.equal(s.window.location.hash,'#/confirm-email');
  // Signed out: the link alone confirms nothing and asks for the account's own sign-in.
  s.document.querySelector('#email-confirm-action').click();await new Promise(r=>setTimeout(r,80));
  assert.equal(calls.length,0);assert.match(s.document.querySelector('#email-confirm-result').textContent,/Sign in to the account you created/);assert.ok(s.document.querySelector('#ac_em'),'sign-in opens');
  // Somebody else's session does not confirm it either.
  await signIn('other@example.com');await until(()=>s.window.ACCT.user()?.id==='someone-else');await new Promise(r=>setTimeout(r,80));assert.equal(calls.length,0);
  await until(()=>s.document.querySelector('#email-confirm-action'));s.document.querySelector('#email-confirm-action').click();await new Promise(r=>setTimeout(r,80));
  assert.equal(calls.length,0);assert.match(s.document.querySelector('#email-confirm-result').textContent,/different account/);
  await s.window.ACCT.signOut();await until(()=>!s.window.ACCT.user());
  // The right account signs in after being asked: the waiting confirmation completes with its session.
  await until(()=>s.document.querySelector('#email-confirm-action'));s.document.querySelector('#email-confirm-action').click();await new Promise(r=>setTimeout(r,50));assert.equal(calls.length,0);
  await signIn('alex@example.com');await until(()=>calls.length===1);
  assert.deepEqual(calls[0],{stop:false,auth:'Bearer fixture-token'});await until(()=>s.window.location.hash==='#/start');
  // "Stop reminders" works from the link alone, signed out.
  await s.window.ACCT.signOut();await until(()=>!s.window.ACCT.user());calls=[];
  s.window.location.hash='#/stop-email/'+uid+'/'+token;await until(()=>s.document.querySelector('#email-confirm-action')&&s.window.location.hash==='#/stop-email');
  s.document.querySelector('#email-confirm-action').click();await until(()=>calls.length===1);assert.deepEqual(calls[0],{stop:true,auth:null});
  assert.deepEqual(s.errors,[]);
 }finally{await s.close()}
});
test('starting to teach before the email is confirmed saves the request and says what to do',async()=>{
 let requested=null,made=null;
 const s=await site('#/settings',{account:true,profile:()=>Response.json([{user_id:'fixture',role:'learner',unlocked:['A1'],level:'A1',requested_role:requested}]),request:async(u,r)=>{
  if(u.pathname==='/rest/v1/rpc/register_teaching_account'){requested=JSON.parse(r.body).p_kind;return Response.json(made);}
  if(u.pathname==='/rest/v1/rpc/complete_teacher_onboarding')return Response.json({message:'confirm your email first'},{status:400});
 }});
 try{
  await until(()=>s.document.querySelector('#view')?.textContent.includes('Start teaching'));
  s.window.KONTO.request();await until(()=>s.document.querySelector('#kr_role'));await s.window.KONTO.sendRequest();
  assert.equal(requested,'teacher');await until(()=>/Confirm your email to open your teaching space/.test(s.document.querySelector('#toast').textContent));
  // The open request never breaks loading the account, whatever the server answers.
  await until(()=>s.window.location.hash==='#/start'&&/Confirm your email to open your teaching space/.test(s.document.querySelector('#view').textContent));
  assert.deepEqual(s.errors,[]);
 }finally{await s.close()}
});
test('a teacher sees invitation and move controls only for the classes they manage',async()=>{
 const org={id:'00000000-0000-4000-ab00-000000000081',owner:'00000000-0000-4000-ab00-000000000080',name:'Two teachers',kind:'school',pass_mark:70},mine={id:'00000000-0000-4000-ab00-000000000082',org_id:org.id,name:'Own A1',level:'A1',teacher_id:'fixture'},theirs={id:'00000000-0000-4000-ab00-000000000083',org_id:org.id,name:'Colleague B1',level:'B1',teacher_id:'00000000-0000-4000-ab00-000000000084'};
 const own='00000000-0000-4000-ab00-000000000085',other='00000000-0000-4000-ab00-000000000086',free='00000000-0000-4000-ab00-000000000087';
 const s=await site('#/klasse',{account:true,profile:()=>Response.json([{user_id:'fixture',role:'teacher',unlocked:[],org_id:org.id}]),request:async u=>{
 if(u.pathname==='/rest/v1/orgs')return Response.json([org]);if(u.pathname==='/rest/v1/classes')return Response.json([mine,theirs]);
 if(u.pathname==='/rest/v1/org_members')return Response.json(u.searchParams.get('member_role')?[{org_id:org.id}]:[{org_id:org.id,user_id:own,member_role:'student',class_id:mine.id},{org_id:org.id,user_id:other,member_role:'student',class_id:theirs.id},{org_id:org.id,user_id:free,member_role:'student',class_id:null}]);
 if(u.pathname==='/rest/v1/profiles'&&(u.searchParams.get('user_id')||'').startsWith('in.'))return Response.json([own,other,free].map((user_id,i)=>({user_id,display_name:'Learner '+i,level:'A1',unlocked:['A1']})));
 }});try{await until(()=>s.document.querySelectorAll('.ks-cls').length===2);
 const [a,b]=s.document.querySelectorAll('.ks-cls'),has=(card,call)=>[...card.querySelectorAll('[onclick]')].some(x=>x.getAttribute('onclick').includes(call));
 for(const call of ["KONTO.checkInvitationMail('"+mine.id+"')","KONTO.invite('student','"+mine.id+"'","KONTO.sendClassInvite('"+mine.id+"')"])assert.ok(has(a,call),call);
 for(const call of ['KONTO.checkInvitationMail(','KONTO.invite(','KONTO.sendClassInvite(','KONTO.liveClassSheet('])assert.equal(has(b,call),false,call);assert.equal(b.querySelector('#mail_status_'+theirs.id),null);
 const choices=uid=>{s.window.KONTO.student(uid);const select=s.document.querySelector('#modal select, .sheet select')||[...s.document.querySelectorAll('select')].find(x=>/moveMember|disabled/.test(x.outerHTML));return {disabled:select.disabled,values:[...select.options].map(o=>o.value||o.textContent)}};
 assert.deepEqual(choices(own),{disabled:false,values:['no class',mine.id]});
 assert.deepEqual(choices(free),{disabled:false,values:['no class',mine.id]});
 assert.deepEqual(choices(other),{disabled:true,values:['Colleague B1 (B1)']});
 assert.deepEqual(s.errors,[]);
 }finally{await s.close()}
});
const session=id=>({access_token:'offline',refresh_token:'offline',expires_in:3600,user:{id,email:id+'@example.invalid'}});
const addButton=s=>[...s.document.querySelectorAll('.acts button')].find(b=>b.textContent.includes('Add to list'));
const type=(s,text)=>{const q=s.document.querySelector('#q');q.value=text;q.dispatchEvent(new s.window.Event('input'));return q};
const press=(s,key)=>s.document.querySelector('#q').dispatchEvent(new s.window.KeyboardEvent('keydown',{key,bubbles:true,cancelable:true}));
for(const openAccess of [true,false])test(`signed out${openAccess?' with open access':''}, "Add to list" asks for an account and signing in returns to the word`,async()=>{
 const s=await site('#/w/Garten',{openAccess,request:async(u,r)=>{
  if(u.pathname==='/auth/v1/token')return Response.json(session('fixture'));
 }});try{
 s.window.APP_CONFIG.readOnly=false;
 await until(()=>addButton(s));addButton(s).click();
 assert.equal(s.window.location.hash,'#/w/Garten');
 const sheet=s.document.querySelector('#sheet');
 assert.match(sheet.textContent,/Save “Garten” to a list/);assert.match(sheet.textContent,/Create a free account to make your own word lists/);
 assert.equal(s.document.querySelector('#nlq'),null);assert.equal(s.window.localStorage.getItem('gd_lists'),null);
 const button=text=>[...sheet.querySelectorAll('button')].find(b=>b.textContent===text);
 button('Create free account').click();
 assert.equal(sheet.querySelector('h3').textContent,'Create account');assert.ok(sheet.querySelector('#su_box'));
 s.window.closeSheet();addButton(s).click();button('Sign in').click();
 assert.equal(sheet.querySelector('h3').textContent,'Sign in');
 s.document.querySelector('#ac_em').value='fixture@example.invalid';s.document.querySelector('#ac_pw').value='offline';
 await s.window.ACCT.submit('in');
 await until(()=>s.document.querySelector('#nlq'));
 assert.equal(s.window.location.hash,'#/w/Garten');
 s.document.querySelector('#nlq').value='Meine Wörter';[...sheet.querySelectorAll('button')].find(b=>b.classList.contains('primary')).click();
 assert.deepEqual(JSON.parse(s.window.eval('JSON.stringify(Object.values(lists).map(l=>[l.name,l.words]))')),[['Meine Wörter',['Garten']]]);
 assert.deepEqual(s.errors,[]);
 }finally{await s.close()}
});
test('closing the account prompt forgets the word, and a new account returns to it',async()=>{
 const s=await site('#/w/Garten',{openAccess:true,request:async u=>{
  if(u.pathname==='/auth/v1/token'||u.pathname==='/auth/v1/signup')return Response.json(session('fixture'));
 }});try{
 s.window.APP_CONFIG.readOnly=false;
 const fill=()=>{s.document.querySelector('#ac_em').value='fixture@example.invalid';s.document.querySelector('#ac_pw').value='offline'};
 await until(()=>addButton(s));addButton(s).click();s.window.closeSheet();
 s.window.ACCT.sheet('in');fill();await s.window.ACCT.submit('in');
 await new Promise(r=>setTimeout(r,400));assert.equal(s.document.querySelector('#nlq'),null);
 await s.window.ACCT.signOut();await until(()=>!s.window.ACCT.user());
 addButton(s).click();s.window.ACCT.sheet('up');fill();await s.window.ACCT.submit('up');
 await until(()=>s.document.querySelector('#nlq'));
 assert.equal(s.window.location.hash,'#/w/Garten');assert.deepEqual(s.errors,[]);
 }finally{await s.close()}
});
test('a word waits for the e-mail confirmation link',async()=>{
 const s=await site('#/w/Garten',{openAccess:true,request:async u=>u.pathname==='/auth/v1/signup'?Response.json({id:'fixture',identities:[{}]}):null});
 let saved;try{
 s.window.APP_CONFIG.readOnly=false;
 await until(()=>addButton(s));addButton(s).click();s.window.ACCT.sheet('up');
 s.document.querySelector('#ac_em').value='fixture@example.invalid';s.document.querySelector('#ac_pw').value='offline';
 await s.window.ACCT.submit('up');
 assert.ok(s.document.querySelector('.acct-sent'));
 saved=JSON.parse(s.window.localStorage.getItem('gd_save_after'));
 assert.equal(saved.w,'Garten');assert.ok(saved.until>Date.now());
 }finally{await s.close()}
 const back=await site('#access_token=offline&refresh_token=offline&expires_in=3600&type=signup',{openAccess:true,
  stored:{gd_save_after:saved},request:async u=>u.pathname==='/auth/v1/user'?Response.json(session('fixture').user):null});
 try{
 await until(()=>back.document.querySelector('#nlq'));
 assert.equal(back.window.location.hash,'#/w/Garten');assert.equal(back.window.localStorage.getItem('gd_save_after'),null);
 assert.deepEqual(back.errors,[]);
 }finally{await back.close()}
});
test('signed in, "Add to list" opens the lists; signed out, saving a topic asks for an account',async()=>{
 const s=await site('#/w/Garten',{account:true});try{
 await until(()=>addButton(s)&&s.window.KONTO.can('lists'));addButton(s).click();
 assert.ok(s.document.querySelector('#nlq'));assert.deepEqual(s.errors,[]);
 }finally{await s.close()}
 const guest=await site('#/cat/tiere',{openAccess:true});try{
 const save=()=>[...guest.document.querySelectorAll('.category-actions button')].find(b=>b.textContent==='Save collection');
 await until(save);save().click();
 assert.match(guest.document.querySelector('#sheet').textContent,/Create a free account/);
 assert.equal(guest.window.location.hash,'#/cat/tiere');assert.equal(guest.window.eval('Object.keys(lists).length'),0);
 assert.deepEqual(guest.errors,[]);
 }finally{await guest.close()}
});
test('a word page searches like the dictionary, word after word, and Back returns through them',async()=>{
 const s=await site('#/w/Haus');const heading=()=>s.document.querySelector('.entry h1')?.textContent.replaceAll('·','');
 try{
 await until(()=>heading()==='Haus'&&s.document.querySelector('#q'));
 for(const word of ['Garten','Wasser','Schule']){
  const q=type(s,word);assert.equal(q.getAttribute('aria-expanded'),'true');
  const shown=[...s.document.querySelectorAll('#sug .hw')].map(x=>x.textContent);
  assert.deepEqual(shown,JSON.parse(s.window.eval(`JSON.stringify(search(${JSON.stringify(word)},40).map(e=>e.w))`)));
  if(word==='Wasser')[...s.document.querySelectorAll('#sug li')].find(li=>li.querySelector('.hw').textContent===word).click();
  else{const at=shown.indexOf(word);for(let i=0;i<=at;i++)press(s,'ArrowDown');assert.equal(q.getAttribute('aria-activedescendant'),'suggestion-'+at);press(s,'Enter')}
  await until(()=>heading()===word);
  assert.equal(s.document.querySelector('#q').value,'');
 }
 for(const word of ['Wasser','Garten','Haus']){s.window.history.back();await until(()=>heading()===word)}
 // the word already open: shown again, nothing added to the history
 const steps=s.window.history.length;type(s,'Haus');press(s,'Enter');
 await until(()=>s.document.querySelector('#q').value==='');
 assert.equal(heading(),'Haus');assert.equal(s.window.history.length,steps);
 // Escape and a tap outside close the suggestions; a sync redraw keeps what was typed
 const list=()=>s.document.querySelector('#sug').style.display;
 type(s,'Gart');press(s,'Escape');assert.equal(list(),'none');
 type(s,'Garte');s.document.querySelector('.entry').dispatchEvent(new s.window.Event('pointerdown',{bubbles:true}));assert.equal(list(),'none');
 s.document.querySelector('#q').focus();s.window.route();assert.equal(s.document.querySelector('#q').value,'Garte');
 // no results: the same offer as on the search page, also from a page without an entry
 type(s,'Xyzqwort');assert.ok(s.document.querySelector('#sug .sugai'));
 s.window.location.hash='#/w/Xyzqwort';await until(()=>s.document.querySelector('.quiet-empty')&&s.document.querySelector('#q'));
 type(s,'Garten');press(s,'Enter');await until(()=>heading()?.startsWith('Garten'));
 assert.deepEqual(s.errors,[]);
 }finally{await s.close()}
});

test("manual dictionary downloads skip private responses and keep public files for retry", async () => {
  const s = await site();
  try {
    const w = s.window, saved = new Map();
    assert.equal(s.document.querySelector('meta[name="referrer"]').content, 'strict-origin');
    Object.defineProperty(w.navigator, "serviceWorker", {value: {getRegistration: async () => ({}), ready: Promise.resolve()}});
    w.caches = {open: async () => ({match: url => saved.get(url), put: (url, response) => saved.set(url, response)})};
    const button = s.document.createElement("button");
    const data = s.document.querySelector("#data").dataset;
    const downloads = [];
    let policy = "no-store";
    const previous = w.fetch;
    w.fetch = async (url, opts) => {
      if (url !== data.src && url !== data.defs && !String(url).includes('content/english/')) return previous(url, opts);
      downloads.push([url, opts?.credentials]);
      return new Response('fixture', {headers: {'Cache-Control': url === data.defs ? policy : 'public'}});
    };
    await w.downloadDictionary(button);
    assert.equal(button.disabled, false);
    assert.ok(saved.has(data.src));
    assert.ok(!saved.has(data.defs));
    policy = "public";
    await w.downloadDictionary(button);
    assert.ok(saved.has(data.defs));
    assert.equal(downloads.filter(([url]) => url === data.src).length, 1);
    assert.ok(downloads.every(([,credentials]) => credentials === "omit"));
    assert.ok(button.textContent.includes("saved") || button.textContent.includes("gespeichert"));
  } finally {
    await s.close();
  }
});

const journey = s => s.document.querySelector('#learner-journey')?.shadowRoot;
const journeyAction = (s, name) => journey(s).querySelector(`[data-action="${name}"]`).click();

test('learner journey starts with illustrated levels, then saves chosen A1 topics and opens Liv', async () => {
  const profile = {user_id:'fixture', role:'learner', level:null, unlocked:[], ui_lang:'en'};
  let saved;
  const s = await site('#/start', {
    account: true,
    request(u, r) {
      if (u.pathname.endsWith('/profiles')) {
        if (r.method === 'PATCH') Object.assign(profile, JSON.parse(r.body));
        return Response.json([profile]);
      }
      if (u.pathname.endsWith('/user_data')) {
        if (r.method === 'POST') saved = JSON.parse(r.body);
        return Response.json(saved ? [saved] : []);
      }
    }
  });
  try {
    await until(() => journey(s)?.querySelector('.level-card.A1'));
    assert.equal(journey(s).querySelectorAll('.level-card img').length, 5);
    assert.equal(s.document.querySelector('#kv_lv'), null);
    journeyAction(s, 'level-A1');
    await until(() => journey(s)?.querySelector('.goal-editor'));
    assert.deepEqual(profile.unlocked, ['A1']);
    journeyAction(s, 'due-2');
    journeyAction(s, 'pick');
    journeyAction(s, 'clear');
    journey(s).querySelector('.choice-list input[value="2"]').click();
    journeyAction(s, 'use');
    journeyAction(s, 'save');
    await until(() => journey(s)?.querySelector('.hero a.primary')?.hash === '#/g/2/liv');
    await until(() => saved?.prefs.learning?.goals.A1);
    const goal = saved.prefs.learning.goals.A1;
    assert.deepEqual(goal.ids, [2]);
    assert.equal(Date.parse(goal.due)-Date.parse(goal.start), 14*86400000);
    assert.equal(s.window.ACCT.learning('another-account'), null);
    assert.deepEqual(s.errors, []);
  } finally { await s.close(); }
});

// Leaving a lesson ends the download of its film; jsdom reports that as an error.
const leftFilm = message => !message.startsWith('Could not load iframe');
test('learner journey resumes the saved C1 exercise and keeps the full chapter one click away', async () => {
  const profile = {user_id:'fixture', role:'learner', level:'C1', unlocked:['C1'], ui_lang:'en'};
  const lesson = {n:408, level:'C1', title:'Bekannt und neu', examples:[], intro:'Information', understand:[],
    exercises: [1,2,3].map(i=>({id:'ga8-u'+i, type:'choice', title:'Satz '+i, instr:'Wähle.', items:['Der Zug ((hält|halten)).']}))};
  const s = await site('#/start', {
    account: true, profile:()=>Response.json([profile]),
    request(u) {
      if (u.pathname.endsWith('/learner_places')) return Response.json([{place:{ch:408,part:'ue-ga8-u2'},at:'2025-01-01T12:00:00Z'}]);
      if (u.pathname.endsWith('/lessons')) {
        // jsdom cannot load a blob script. Register the fixture as that script would.
        s.window.GRAM.add(lesson);
        return new Response('');
      }
      if (u.pathname.endsWith('/public-pages.json')) return new Response(read('content/public-pages.json'));
    }
  });
  try {
    await until(() => journey(s)?.querySelector('.hero.C1'));
    assert.equal(journey(s).querySelector('.hero a.primary').hash, '#/g/408/learn-ga8-u2');
    assert.equal(journey(s).querySelector('.contents'), null);
    assert.ok(!s.calls.includes('/functions/v1/lessons'));
    journeyAction(s, 'content');
    assert.equal(journey(s).querySelector('.topic-actions .outline').hash, '#/g/408');
    const box = journey(s).querySelector('input[type=search]');
    box.value = 'Passiv';
    box.dispatchEvent(new s.window.Event('input'));
    assert.match(journey(s).querySelector('.results').textContent, /Passiv/);
    journeyAction(s, 'close');
    journey(s).querySelector('.hero a.primary').click();
    await until(() => s.document.querySelector('.focused-lesson #ue-ga8-u2'));
    assert.equal(s.document.querySelectorAll('.gr-ue').length, 1);
    s.document.querySelector('[data-focus-next]').click();
    // the last exercise of a concept leads to the next concept, and its exercises come after its clip
    await until(() => s.document.querySelector('.c1-guide h1').textContent === 'Zwei Objekte');
    assert.equal(s.document.querySelector('.cg-main').dataset.kind, 'watch');
    s.window.location.hash = '#/start';
    await until(() => journey(s)?.querySelector('.hero a.primary'));
    assert.equal(journey(s).querySelector('.hero a.primary').hash, '#/g/408/learn-clip-2');
    assert.deepEqual(s.errors.filter(leftFilm), []);
  } finally { await s.close(); }
});

test('learner journey respects teacher locks even on a direct level link', async () => {
  const profile = {user_id:'fixture', role:'learner', level:'A1', unlocked:['A1'], org_id:'school'};
  const s = await site('#/kurs/C1', {account:true, profile:()=>Response.json([profile])});
  try {
    await until(() => journey(s)?.querySelector('.level-card.C1'));
    assert.ok(!journey(s).querySelector('.hero'));
    journeyAction(s,'level-C1');
    assert.ok(s.document.querySelector('#sheet').textContent.includes('C1'));
    assert.equal(s.window.KONTO.canOpen('C1'), false);
    assert.ok(!s.calls.includes('/functions/v1/lessons'));
    assert.deepEqual(s.errors, []);
  } finally { await s.close(); }
});

test('learner journey uses the class pass mark and recommends the next unfinished exercise', async () => {
  const org = {id:'school', name:'Example', kind:'school', pass_mark:90};
  const s = await site('#/start', {
    account:true,
    profile:()=>Response.json([{user_id:'fixture', role:'learner', level:'C1', unlocked:['C1'], org_id:org.id}]),
    results:u=>Response.json(u.searchParams.get('id')==='gt.0' ? [
      {id:1,chapter:408,exercise:'ga8-u1',score:8,total:10,created_at:'2025-10-02T08:00:00Z'},
      {id:2,chapter:408,exercise:'ga8-u2',score:9,total:10,created_at:'2025-10-02T09:00:00Z'}
    ] : []),
    request:u=>u.pathname==='/rest/v1/rpc/my_org'?Response.json(org):undefined
  });
  try {
    await until(() => journey(s)?.querySelector('.hero.C1'));
    assert.equal(s.window.GRAM.pass(), .9);
    assert.match(journey(s).querySelector('.estimate').textContent, /^1\//);
    assert.equal(journey(s).querySelector('.hero a.primary').hash, '#/g/408/learn-ga8-u3');
    assert.deepEqual(s.errors, []);
  } finally { await s.close(); }
});

test('learner journey counts visible lesson time once and stops after long pauses', async () => {
  const s = await site('#/start', {account:true});
  try {
    await until(() => journey(s)?.querySelector('.hero.B1'));
    const {window:w, document:d} = s;
    let now = new w.Date(2025, 8, 1, 10).getTime();
    w.Date.now = () => now;
    const hidden = value => {
      Object.defineProperty(d,'hidden',{value, configurable:true});
      d.dispatchEvent(new w.Event('visibilitychange'));
    };
    hidden(false);
    const chapter = w.GRAM.chapters().find(c=>c.level==='B1' && !c.vocab && !c.ref);
    w.LearnerJourney.enter(chapter.n, 'B1', null);
    now += 12000;
    hidden(true);
    now += 600000;
    hidden(false);
    now += 600000;
    w.LearnerJourney.stop();
    w.LearnerJourney.stop();
    const {time} = w.ACCT.learning('fixture');
    assert.deepEqual(Object.values(time['2025-09-01']), [312]);
    assert.deepEqual(s.errors, []);
  } finally { await s.close(); }
});

test('the owner can preview the learner view without changing the account', async () => {
  const profile = {user_id:'fixture', role:'founder', level:null, unlocked:[], ui_lang:'en'};
  const writes = [];
  const s = await site('#/start', {account:true, profile:() => Response.json([profile]), request:async (u, r) => {
    if (u.pathname === '/rest/v1/profiles' && r?.method === 'PATCH') writes.push(u.pathname);
    return undefined;
  }});
  try {
    await until(() => s.window.KONTO?.profile());
    assert.equal(s.document.querySelector('#tabs a[data-t="home"] span').textContent, 'Dictionary');
    s.window.KONTO.startPreview();
    await until(() => journey(s)?.querySelector('.level-card.B2'));
    assert.ok(s.document.querySelector('.preview-bar'));
    journeyAction(s, 'level-B2');
    await until(() => journey(s)?.querySelector('.hero.B2'));
    assert.equal(writes.length, 0);
    assert.equal(s.window.KONTO.profile().role, 'founder');
    journeyAction(s,'close');
    journeyAction(s,'profile');
    journeyAction(s,'reset');
    assert.match(journey(s).querySelector('.reset-confirm').textContent,/preview/);
    journeyAction(s,'confirm');
    assert.ok(s.window.LearnerJourney.resetAt('B2'));
    assert.equal(s.window.ACCT.learning('fixture').resets, undefined);
    s.window.KONTO.endPreview();
    assert.equal(s.window.LearnerJourney.resetAt('B2'),0);
    await until(() => !s.document.querySelector('#learner-journey'));
    assert.equal(s.window.sessionStorage.getItem('dk_learner_preview'), null);
  } finally { await s.close(); }
});

test('learner journey jumps from a saved exercise to a C1 concept, checks a contrast and resumes it', async ()=>{
  const lesson={n:408,level:'C1',title:'Bekannt und neu',intro:'Information',understand:[],examples:[],
    exercises:[1,2,3].map(i=>({id:'ga8-u'+i,type:'choice',title:'Satz '+i,instr:'Wähle.',items:['Der Zug ((hält|halten)).']}))};
  const s=await site('#/start',{
    account:true,profile:()=>Response.json([{user_id:'fixture',role:'learner',level:'C1',unlocked:['C1'],ui_lang:'en'}]),
    request(u){
      if(u.pathname.endsWith('/learner_places'))return Response.json([{place:{ch:408,part:'ue-ga8-u1'},at:'2025-01-01T12:00:00Z'}]);
      if(u.pathname.endsWith('/lessons')){s.window.GRAM.add(lesson);return new Response('');}
    }
  });
  try{
    await until(()=>journey(s)?.querySelector('.hero.C1'));
    journeyAction(s,'content');
    const pick=journey(s).querySelector('.jump-section');
    assert.ok(pick.querySelector('option[value="#/g/408/learn-ga8-u3"]'));
    pick.value='#/g/408/learn-clip-2';
    pick.dispatchEvent(new s.window.Event('change'));
    const q=selector=>s.document.querySelector('.c1-guide '+selector);
    await until(()=>q('iframe'));
    const kind=()=>q('.cg-main').dataset.kind, steps=()=>[...s.document.querySelectorAll('.c1-guide .cg-way [data-go]')];
    assert.equal(kind(),'watch');
    assert.equal(q('h1').textContent,'Zwei Objekte');
    assert.ok(q('.lh-talk'));
    // every section has the same five parts, and each is one tap away
    assert.deepEqual(steps().map(b=>b.textContent.replace(/\d/,'')),['Watch','Understand','Remember','Say it','Practise']);
    steps()[1].click();
    assert.equal(kind(),'how');
    const built=()=>s.document.querySelectorAll('.cg-built li').length, all=s.window.C1Explain[408][1].length-2;
    assert.equal(built(),1,'the explanation begins with one line');
    for(let k=2;k<=all;k++){q('[data-focus-next]').click();assert.equal(kind(),'how');assert.equal(built(),k);}
    q('[data-focus-next]').click();
    await until(()=>kind()==='keep');
    // the overview shows the whole chapter, and the film keeps its place behind it
    const film=q('iframe');
    q('[data-sections]').click();
    await until(()=>q('.cg-hello'));
    assert.equal(s.window.location.hash,'#/g/408/learn');
    assert.equal(q('.cg-home [data-chapter]').options.length,48);
    assert.ok(q('.cg-home a[href="#/g/408/learn-try-ga8-u1"]'));
    assert.match(q('[data-begin]').textContent,/Continue/);
    q('[data-begin]').click();
    await until(()=>kind()==='keep');
    assert.equal(q('iframe'),film);
    steps()[4].click();
    await until(()=>kind()==='ask');
    const pill=text=>[...s.document.querySelectorAll('.cg-pill')].find(b=>b.textContent===text);
    assert.match(q('[data-focus-next]').textContent,/Skip for now/);
    pill('ihr es').click();
    assert.match(q('.cg-say').textContent,/Akkusativ/);
    assert.doesNotMatch(q('.cg-say').textContent,/Right/);
    pill('es ihr').click();
    assert.match(q('.cg-say').textContent,/Right/);
    assert.match(q('[data-focus-next]').textContent,/Next/);
    s.window.location.hash='#/start';
    await until(()=>journey(s)?.querySelector('.hero.C1'));
    assert.equal(journey(s).querySelector('.hero a.primary').hash,'#/g/408/learn-clip-2');
    assert.equal((await s.window.GRAM.results()).length,0);
    assert.deepEqual(s.errors.filter(leftFilm),[]);
  }finally{await s.close();}
});

test('learner journey resets one level only after confirmation and retains historical attempts',async()=>{
  const s=await site('#/start',{
    account:true,profile:()=>Response.json([{user_id:'fixture',role:'learner',level:'C1',unlocked:['A1','C1'],ui_lang:'en'}]),
    results:u=>Response.json(u.searchParams.get('id')==='gt.0'?
      [{id:1,chapter:408,exercise:'ga8-u1',score:10,total:10,created_at:'2025-09-01T08:00:00Z'}]:[]),
    request:u=>u.pathname.endsWith('/learner_places')?Response.json([{place:{ch:408,part:'ue-ga8-u3'},at:'2025-09-02T12:00:00Z'}]):undefined
  });
  try{
    await until(()=>journey(s)?.querySelector('.hero.C1'));
    const w=s.window;
    w.ACCT.learning('fixture',d=>({...d,goals:{C1:{ids:[408],due:'2030-10-01',start:'2025-12-18',at:1}},
      time:{'2025-09-01':{phone:180}},scenes:{1:true},places:{C1:{n:408,at:10},A1:{n:1,part:'liv',at:15}}}));
    assert.match(journey(s).querySelector('.estimate').textContent,/^1\//);
    journeyAction(s,'profile');
    journeyAction(s,'reset');
    journeyAction(s,'close');
    assert.equal(w.LearnerJourney.resetAt('C1'),0);
    w.location.hash='#/start/progress';
    await until(()=>journey(s)?.querySelector('.detail .reset-level'));
    journeyAction(s,'reset');
    journeyAction(s,'confirm');
    await until(()=>w.LearnerJourney.resetAt('C1')>0);
    w.location.hash='#/start';
    await until(()=>journey(s)?.querySelector('.hero.C1'));
    assert.equal(journey(s).querySelector('.hero a.primary').hash,'#/g/408/learn');
    assert.match(journey(s).querySelector('.estimate').textContent,/^0\//);
    const saved=w.ACCT.learning('fixture');
    assert.equal(saved.goals.C1.ids[0],408);
    assert.equal(saved.time['2025-09-01'].phone,180);
    assert.equal(saved.places.A1.part,'liv');
    assert.equal(saved.scenes[1],true);
    assert.equal(saved.places.C1,undefined);
    assert.equal((await w.GRAM.results()).length,1);
    assert.equal(w.LearnerJourney.resetAt('A1'),0);
    assert.deepEqual(s.errors,[]);
  }finally{await s.close();}
});

test('guided C1 offers the short film before animation and jumps directly to any clip or exercise',async()=>{
  const lesson={n:407,level:'C1',title:'Auch',intro:'Fokuspartikeln',understand:[],examples:[],
    exercises:[{id:'ga7-u1',type:'choice',title:'Auch im Satz',instr:'Wähle.',items:['Sie ((liest|lesen)) auch.']}]};
  const film={practice:[{kind:'order',q:'Say the same.',tiles:['Ich','kann','auch','nicht','gut','tanzen']}]};
  const s=await site('#/start',{
    account:true,profile:()=>Response.json([{user_id:'fixture',role:'learner',level:'C1',unlocked:['C1'],ui_lang:'en'}]),
    request(u){
      if(u.pathname.endsWith('/lessons')){s.window.GRAM.add(lesson);return new Response('');}
      if(u.pathname.endsWith('/film-audio'))return Response.json({cues:[{id:'k407-en-long|data|-',say:JSON.stringify(film)}]});
    }
  });
  try{
    await until(()=>journey(s)?.querySelector('.hero.C1'));
    const w=s.window, q=selector=>s.document.querySelector('.c1-guide '+selector);
    w.HTMLMediaElement.prototype.pause=w.HTMLMediaElement.prototype.load=()=>{};
    const {opening}=w.GRAM.journey;
    assert.deepEqual(Object.keys(w.C1Concepts).map(Number).filter(n=>opening(n)),[401,407,408,410,412,415,439,482]);
    w.location.hash='#/g/407/learn';
    await until(()=>q('.cg-hello'));
    assert.match(q('[data-begin]').textContent,/Start/);
    assert.equal(s.document.querySelectorAll('.cg-row').length,10);
    assert.equal(q('iframe'),null);
    q('[data-begin]').click();
    await until(()=>q('[data-open-play]'));
    assert.equal(q('.cg-main').dataset.kind,'intro');
    assert.ok(q('[data-opening="407"] video'));
    assert.equal(q('iframe'),null);
    q('[data-open-next]').click();
    assert.equal(w.location.hash,'#/g/407/learn-clip-0-watch');
    const frame=q('iframe');
    assert.ok(frame);
    assert.equal(q('video'),null);
    const jump=value=>{
      const el=q('[data-clip]'); el.value=value;
      el.dispatchEvent(new w.Event('change'));
    };
    jump('9.0');
    assert.equal(q('h1').textContent,'Further practice');
    assert.equal(q('.cg-main').dataset.kind,'watch');
    jump('1.0');
    q('.cg-way [data-go="4"]').click();
    assert.equal(s.document.querySelectorAll('.cg-dots [data-dot]').length,6);
    q('[data-dot="2"]').click();
    await until(()=>q('.cg-bank'));
    assert.equal(w.location.hash,'#/g/407/learn-clip-1-round-1');
    assert.match(q('.cg-how').textContent,/auch nicht schwimmen/);
    assert.doesNotMatch(q('.cg-how').textContent,/tanzen|Wien/);
    jump('0.0');
    assert.ok(q('video'));
    w.location.hash='#/g/407/learn-clip-1-round-1';
    await until(()=>q('.cg-bank'));
    assert.equal(q('iframe'),frame);
    jump('2.0');
    assert.equal(q('.cg-main').dataset.kind,'watch');
    assert.equal(w.location.hash,'#/g/407/learn-clip-2');
    assert.equal((await w.GRAM.results()).length,0);
    assert.deepEqual(s.errors.filter(leftFilm),[]);
  }finally{await s.close();}
});
