/* Meinung: the feedback button and form of a scene (the owner shares the scenes in WhatsApp groups and wants to
   know what people think). Kept small on purpose: stars for the version being watched (and for any other version
   this browser has watched), which one helps most once there is more than one, and a box to write freely. One quiet
   link opens four short sections that follow the parts of a scene: understanding the film, pictures and animation,
   practice, problems. Sent to the Worker (POST /scene-feedback); nothing about the person is sent.
   Versions: de-long, en-long, sw-long, fr-long (one per explaining language; the short versions de, en, sw, fr were
   archived on 24 Nov 2026, and their old ratings stay in their own columns). */
import { $, LANG, VERSION, esc } from './stage.js?v=2248705470';
import { screenshotAccept, screenshotCount, screenshotSize } from './feedback-attachments.mjs?v=2001176042';

const TXT = {
  de: { btn: 'Feedback', title: 'Wie war’s?', sub: 'Ehrlich und gern kritisch – das hilft uns am meisten. Anonym.', which: 'Was hilft dir am meisten?', same: 'Gleich',
    free: 'Was sollen wir besser machen? Schreib einfach los …', more: 'Genauer: Verstehen, Bilder, Üben, Probleme', less: 'Weniger', send: 'Senden', close: 'Schließen',
    sending: 'Wird gesendet …', thanks: 'Danke! Du kannst jederzeit mehr schicken.', fail: 'Das hat nicht geklappt. Bitte noch einmal.',
    v: { de: 'Deutsch', en: 'Englisch', sw: 'Swahili', fr: 'Französisch' } },
  en: { btn: 'Feedback', title: 'How was it?', sub: 'Honest, critical feedback helps us most. Anonymous.', which: 'Which helps you most?', same: 'Same',
    free: 'What should we do better? Just write …', more: 'In detail: understanding, pictures, practice, problems', less: 'Less', send: 'Send', close: 'Close',
    sending: 'Sending …', thanks: 'Thank you! You can send more any time.', fail: "That didn't work. Please try again.",
    v: { de: 'German', en: 'English', sw: 'Swahili', fr: 'French' } },
  sw: { btn: 'Maoni', title: 'Ilikuwaje?', sub: 'Maoni ya kweli, hata makali, yanatusaidia zaidi. Bila jina.', which: 'Lipi linakusaidia zaidi?', same: 'Sawa tu',
    free: 'Tuboreshe nini? Andika tu …', more: 'Kwa undani: kuelewa, picha, mazoezi, matatizo', less: 'Punguza', send: 'Tuma', close: 'Funga',
    sending: 'Inatumwa …', thanks: 'Asante! Unaweza kutuma zaidi wakati wowote.', fail: 'Haikufaulu. Tafadhali jaribu tena.',
    v: { de: 'Kijerumani', en: 'Kiingereza', sw: 'Kiswahili', fr: 'Kifaransa' } },
  fr: { btn: 'Avis', title: 'C’était comment\u202f?', sub: 'Un avis honnête, même critique, nous aide le plus. Anonyme.', which: 'Laquelle t’aide le plus\u202f?', same: 'Pareil',
    free: 'Que devrions-nous améliorer\u202f? Écris simplement …', more: 'En détail\u202f: comprendre, images, exercices, problèmes', less: 'Moins', send: 'Envoyer', close: 'Fermer',
    sending: 'Envoi …', thanks: 'Merci\u202f! Tu peux en envoyer plus à tout moment.', fail: 'Ça n’a pas marché. Réessaie, s’il te plaît.',
    v: { de: 'Allemand', en: 'Anglais', sw: 'Swahili', fr: 'Français' } },
}[LANG];
const attachmentText = {
  en: { label: 'Attach screenshots (optional)', hint: 'Up to {count} PNG, JPEG or WebP files, {size} MB each.',
    invalid: 'Choose PNG, JPEG or WebP files within the size limit.', many: 'You can attach up to {count} screenshots.',
    remove: 'Remove', need: 'Give stars, write something, or attach a screenshot.' },
  de: { label: 'Screenshots anhängen (optional)', hint: 'Bis zu {count} PNG-, JPEG- oder WebP-Dateien mit je {size} MB.',
    invalid: 'Wähle PNG-, JPEG- oder WebP-Dateien innerhalb der Größenbeschränkung.', many: 'Du kannst bis zu {count} Screenshots anhängen.',
    remove: 'Entfernen', need: 'Gib Sterne, schreib etwas oder hänge einen Screenshot an.' },
  sw: { label: 'Ambatisha picha za skrini (si lazima)', hint: 'Hadi faili {count} za PNG, JPEG au WebP, MB {size} kila moja.',
    invalid: 'Chagua faili za PNG, JPEG au WebP zisizozidi kikomo cha ukubwa.', many: 'Unaweza kuambatisha hadi picha {count} za skrini.',
    remove: 'Ondoa', need: 'Toa nyota, andika kitu au ambatisha picha ya skrini.' },
  fr: { label: 'Joindre des captures d’écran (facultatif)', hint: 'Jusqu’à {count} fichiers PNG, JPEG ou WebP de {size} Mo chacun.',
    invalid: 'Choisis des fichiers PNG, JPEG ou WebP dans la limite de taille.', many: 'Tu peux joindre jusqu’à {count} captures d’écran.',
    remove: 'Retirer', need: 'Donne des étoiles, écris quelque chose ou joins une capture d’écran.' },
}[LANG];
const attachmentHint = attachmentText.hint.replace('{count}', screenshotCount).replace('{size}', screenshotSize / 1024 ** 2);
// the sections follow the parts of a scene; each question is the placeholder of its box
const PARTS = {
  de: [['understand', 'Verstehen', 'Wo bist du nicht mitgekommen? Was sollten wir einfacher oder mit einem anderen Beispiel erklären?'],
    ['pictures', 'Bilder & Animation', 'Was sollten wir zeichnen oder animieren, damit ein Satz klarer wird? Kreative Ideen willkommen!'],
    ['practice', 'Üben', 'Wie könnten die Übungen mehr Spaß machen?'],
    ['bugs', 'Probleme', 'Was war kaputt, langsam oder abgeschnitten? Welcher Teil?']],
  en: [['understand', 'Understanding', 'Where did you get lost? What should we explain more simply, or with another example?'],
    ['pictures', 'Pictures & animation', 'What should we draw or animate to make a sentence clearer? Creative ideas welcome!'],
    ['practice', 'Practice', 'How could the exercises be more fun?'],
    ['bugs', 'Problems', 'What was broken, slow or cut off? Which part?']],
  sw: [['understand', 'Kuelewa', 'Ulipotea wapi? Tueleze nini kwa urahisi zaidi, au kwa mfano mwingine?'],
    ['pictures', 'Picha na michoro', 'Tuchore au tuhuishe nini ili sentensi ieleweke zaidi? Mawazo mapya yanakaribishwa!'],
    ['practice', 'Mazoezi', 'Mazoezi yangekuwa ya kufurahisha zaidi vipi?'],
    ['bugs', 'Matatizo', 'Nini kiliharibika, kilikuwa polepole au kilikatika? Sehemu gani?']],
  fr: [['understand', 'Comprendre', 'Où t’es-tu perdu·e\u202f? Que devrions-nous expliquer plus simplement, ou avec un autre exemple\u202f?'],
    ['pictures', 'Images et animation', 'Que devrions-nous dessiner ou animer pour rendre une phrase plus claire\u202f? Les idées créatives sont bienvenues\u202f!'],
    ['practice', 'Exercices', 'Comment rendre les exercices plus amusants\u202f?'],
    ['bugs', 'Problèmes', 'Qu’est-ce qui était cassé, lent ou coupé\u202f? Quelle partie\u202f?']],
}[LANG];
const POSITIVE = {
  en: ['What worked', 'Which explanation, picture or practice round helped you?'],
  de: ['Was gut war', 'Welche Erklärung, Animation oder Aufgabe hat dir geholfen?'],
  sw: ['Kilichosaidia', 'Ni maelezo, picha au zoezi gani lililokusaidia?'],
  fr: ['Points positifs', 'Quelle explication, animation ou activité t’a aidé·e ?'],
}[LANG];
const SECTIONS = [...PARTS, ['good', ...POSITIVE]];
const FIELDS = ['free', ...SECTIONS.map((p) => p[0])];

// the kind of device, for tracing bugs (nothing that identifies a person): 'phone · iOS · Safari'
function device() {
  const ua = navigator.userAgent, w = Math.min(screen.width, screen.height) || innerWidth;
  const kind = /iPad|Tablet/i.test(ua) || (w >= 600 && /Mobi|Android/i.test(ua)) ? 'tablet' : /Mobi|iPhone|Android/i.test(ua) ? 'phone' : 'desktop';
  const os = /iPhone|iPad|iPod/.test(ua) ? 'iOS' : /Android/.test(ua) ? 'Android' : /Windows/.test(ua) ? 'Windows' : /Mac OS X/.test(ua) ? 'macOS' : /Linux/.test(ua) ? 'Linux' : 'other';
  const br = /SamsungBrowser/.test(ua) ? 'Samsung' : /Edg\//.test(ua) ? 'Edge' : /Firefox|FxiOS/.test(ua) ? 'Firefox' : /CriOS|Chrome/.test(ua) ? 'Chrome' : /Safari/.test(ua) ? 'Safari' : 'other';
  return `${kind} · ${os} · ${br}`;
}
export function createMeinung(B, { scene, versions, animation = '' }) {
  const btn = document.createElement('button'); btn.type = 'button'; btn.id = 'fbBtn'; btn.innerHTML = `★ <span class="t">${TXT.btn}</span>`; btn.title = TXT.title; btn.setAttribute('aria-label', TXT.btn);
  ($('meta') || $('ctl')).appendChild(btn);
  const box = document.createElement('div'); box.className = 'fb'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', TXT.title);
  document.body.appendChild(box);
  const label = (v) => TXT.v[v.slice(0, 2)];
  const state = { ratings: {}, prefer: null, text: {}, more: Boolean(animation), attachments: [], sending: false };
  const seen = () => { try { return JSON.parse(localStorage.getItem('buehne-seen-' + (animation ? 'a1-' + scene : scene)) || '[]'); } catch (e) { return []; } };
  // the version being watched first, then the others this browser has watched
  const rated = () => [VERSION, ...versions.filter((v) => v !== VERSION && seen().includes(v))];
  const stars = (v) => `<div class="fb-row"><span>${esc(label(v))}</span><div class="fb-stars" role="radiogroup" aria-label="${esc(label(v))}">${[1, 2, 3, 4, 5].map((n) => `<button type="button" data-v="${v}" data-n="${n}" role="radio" aria-checked="false" aria-label="${n} ★">★</button>`).join('')}</div></div>`;
  function draw() {
    const rs = rated();
    box.innerHTML = `<div class="fb-card"><button type="button" class="fb-x" data-x aria-label="${TXT.close}">✕</button><h3>${TXT.title}</h3><p>${TXT.sub}</p>
      ${rs.map(stars).join('')}
      ${rs.length > 1 ? `<div class="fb-pick" role="group" aria-label="${esc(TXT.which)}"><span>${TXT.which}</span>${[...rs, 'same'].map((v) => `<button type="button" data-p="${v}" aria-pressed="false">${esc(v === 'same' ? TXT.same : label(v))}</button>`).join('')}</div>` : ''}
      <textarea data-f="free" maxlength="4000" rows="3" placeholder="${esc(TXT.free)}" aria-label="${esc(TXT.free)}"></textarea>
      <button type="button" class="fb-more" data-more aria-expanded="${state.more}">${state.more ? '– '+TXT.less : '+ '+TXT.more}</button>
      <div class="fb-parts"${state.more ? '' : ' hidden'}>${SECTIONS.map(([k, h, q]) => `<label class="fb-part"><span>${esc(h)}</span><textarea data-f="${k}" maxlength="4000" rows="2" placeholder="${esc(q)}"></textarea></label>`).join('')}</div>
      <label class="fb-part"><span>${esc(attachmentText.label)}</span>
        <input type="file" data-screenshots multiple accept="${screenshotAccept}" aria-describedby="fb-screenshot-hint">
      </label>
      <p id="fb-screenshot-hint">${esc(attachmentHint)}</p>
      <div data-attachments></div>
      <p data-attachment-message role="status" hidden></p>
      <div class="fb-act"><span class="fb-msg" aria-live="polite"></span><button type="button" class="main" data-send>${TXT.send}</button></div></div>`;
    for (const input of box.querySelectorAll('[data-f]')) input.value = state.text[input.dataset.f] || '';
    paint();
    paintAttachments();
    if (state.sending) msg(TXT.sending);
  }
  function paint() {
    box.querySelectorAll('.fb-stars button').forEach((b) => { const r = state.ratings[b.dataset.v] || 0; b.classList.toggle('on', r >= +b.dataset.n); b.setAttribute('aria-checked', String(r === +b.dataset.n)); });
    box.querySelectorAll('.fb-pick button').forEach((b) => { b.classList.toggle('on', state.prefer === b.dataset.p); b.setAttribute('aria-pressed', String(state.prefer === b.dataset.p)); });
  }
  const msg = (t, cls = '') => { const m = box.querySelector('.fb-msg'); m.textContent = t; m.className = 'fb-msg ' + cls; };
  function attachmentMessage(text) {
    const output = box.querySelector('[data-attachment-message]');
    output.hidden = !text;
    output.textContent = text;
  }
  function paintAttachments() {
    const list = box.querySelector('[data-attachments]');
    list.replaceChildren();
    state.attachments.forEach(({ file, url }, index) => {
      const row = document.createElement('div');
      row.className = 'fb-row';
      const thumbnail = document.createElement('img');
      thumbnail.alt = '';
      thumbnail.src = url;
      thumbnail.style.cssText = 'width:48px;height:36px;object-fit:contain';
      const name = document.createElement('span');
      name.textContent = file.name;
      name.style.overflowWrap = 'anywhere';
      const remove = document.createElement('button');
      remove.type = 'button';
      remove.dataset.removeAttachment = String(index);
      remove.textContent = '✕';
      remove.setAttribute('aria-label', attachmentText.remove + ' ' + file.name);
      row.append(thumbnail, name, remove);
      list.append(row);
    });
    box.querySelectorAll('[data-send], [data-screenshots], [data-remove-attachment], textarea, .fb-stars button, .fb-pick button')
      .forEach(control => { control.disabled = state.sending; });
  }
  let wasPaused = false;
  const open = () => {
    wasPaused = B.S.paused;
    const openedAt = new Date().toISOString();
    B.setPaused(true);
    // A draft keeps the position it was about when first opened, including across attachment picks.
    if (!state.context || (!state.sending && !state.attachments.length && !state.prefer &&
        !Object.values(state.ratings).some(Boolean) && !Object.values(state.text).some(text => text.trim()))) {
      const position = B.feedbackPosition?.() || null;
      state.context = {
        openedAt, position,
        act: position?.part === 'watch' ? position.index : null,
        line: position?.cue || '',
      };
    }
    draw(); box.classList.add('on'); box.querySelector('.fb-stars button').focus();
  };
  const close = () => { box.classList.remove('on'); B.setPaused(wasPaused); btn.focus({ preventScroll: true }); };
  btn.onclick = open;
  box.addEventListener('input', (e) => { if (e.target.dataset.f) state.text[e.target.dataset.f] = e.target.value; });
  box.addEventListener('change', (event) => {
    const input = event.target;
    if (!input.matches('[data-screenshots]') || state.sending) return;
    const files = [...input.files];
    input.value = '';
    if (state.attachments.length + files.length > screenshotCount) {
      attachmentMessage(attachmentText.many.replace('{count}', screenshotCount));
      return;
    }
    if (files.some(file => !file.size || file.size > screenshotSize ||
      !(file.type ? /^image\/(png|jpeg|webp)$/.test(file.type) : /\.(png|jpe?g|webp)$/i.test(file.name)))) {
      attachmentMessage(attachmentText.invalid);
      return;
    }
    for (const file of files) state.attachments.push({ file, url: URL.createObjectURL(file) });
    attachmentMessage('');
    paintAttachments();
  });
  box.addEventListener('click', async (e) => {
    const t = e.target;
    if (t === box || t.closest('[data-x]')) { close(); return; }
    const remove = t.closest('[data-remove-attachment]');
    if (remove && !state.sending) {
      const [attachment] = state.attachments.splice(Number(remove.dataset.removeAttachment), 1);
      URL.revokeObjectURL(attachment.url);
      attachmentMessage('');
      paintAttachments();
      box.querySelector('[data-screenshots]').focus();
      return;
    }
    const star = t.closest('.fb-stars button'); if (star) { const v = star.dataset.v; state.ratings[v] = state.ratings[v] === +star.dataset.n ? null : +star.dataset.n; paint(); return; }
    const pick = t.closest('.fb-pick button'); if (pick) { state.prefer = state.prefer === pick.dataset.p ? null : pick.dataset.p; paint(); return; }
    const more = t.closest('[data-more]'); if (more) { const p = box.querySelector('.fb-parts'); p.hidden = !p.hidden; state.more = !p.hidden; more.setAttribute('aria-expanded', String(!p.hidden)); more.textContent = p.hidden ? '+ ' + TXT.more : '– ' + TXT.less; if (!p.hidden) p.querySelector('textarea').focus(); return; }
    if (t.closest('[data-send]') && !state.sending) {
      const text = Object.fromEntries(FIELDS.map((f) => [f, box.querySelector(`[data-f="${f}"]`).value.trim()]));
      if (!Object.values(state.ratings).some((x) => x) && !state.prefer && FIELDS.every((f) => !text[f]) && !state.attachments.length) { msg(attachmentText.need, 'no'); return; }
      const cfg = window.APP_CONFIG || (window.parent !== window && window.parent.APP_CONFIG) || {};
      msg(TXT.sending);
      state.sending = true;
      paintAttachments();
      try {
        const feedback = JSON.stringify({ scene, animation, ...state.context, version: VERSION, ratings: state.ratings, prefer: state.prefer, ...text, device: device(), watched: seen(), lang: LANG });
        const request = { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: feedback };
        if (state.attachments.length) {
          const multipart = new FormData();
          multipart.append('feedback', feedback);
          for (const { file } of state.attachments) multipart.append('screenshot', file);
          request.body = multipart;
          delete request.headers['Content-Type'];
        }
        const r = await fetch((cfg.workerUrl || '') + '/scene-feedback', request);
        if (!r.ok) throw Error(r.status);
        state.ratings = {}; state.prefer = null; state.text = {};
        for (const { url } of state.attachments) URL.revokeObjectURL(url);
        state.attachments = [];
        box.querySelectorAll('textarea').forEach((x) => (x.value = ''));
        attachmentMessage('');
        paint(); msg(TXT.thanks, 'ok');
      } catch { msg(TXT.fail, 'no'); }
      finally { state.sending = false; paintAttachments(); }
    }
  });
  box.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') close();
    if (e.key !== 'Tab') return;
    const focusable = [...box.querySelectorAll('button, textarea, input')].filter((x) => !x.disabled && x.getClientRects().length);
    const first = focusable[0], last = focusable[focusable.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });
}
