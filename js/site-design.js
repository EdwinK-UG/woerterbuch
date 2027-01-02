/* A small, shared visual vocabulary: still illustrations, generous space and
   depth from light and shadow. No image requests or animation are required. */
(function () {
  let serial = 0;
  function art(kind = 'words', key) {
    const id = 'scene-'+(key || ++serial);
    const scenes = {
      school:`<ellipse cx="143" cy="184" rx="96" ry="12" fill="#b7a28c" opacity=".15"/><circle cx="142" cy="101" r="84" fill="#eee4d3"/><g transform="rotate(-12 115 109)"><rect x="62" y="43" width="104" height="133" rx="17" fill="#c8ad76"/><rect x="57" y="36" width="104" height="133" rx="17" fill="#fffcf4"/><path d="M84 71h50m-50 14h35" stroke="#c5b49a" stroke-width="4" stroke-linecap="round"/><path d="m85 115 13 13 30-34" stroke="#78967d" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" fill="none"/></g><g transform="rotate(12 194 113)"><rect x="150" y="88" width="87" height="62" rx="17" fill="#a9bea5"/><path d="m164 145-1 16 22-14" fill="#a9bea5"/><text x="193" y="128" text-anchor="middle" font-family="Georgia,serif" font-size="25" fill="#344b3a">Hallo!</text></g><path d="m218 35 4-11 4 11 11 4-11 4-4 11-4-11-11-4z" fill="#d9ad68"/><circle cx="47" cy="120" r="5" fill="#d6a58d"/>`,
      memory:`<g transform="rotate(-13 98 98)"><rect x="54" y="37" width="93" height="124" rx="17" fill="#e6b871"/><rect x="50" y="30" width="93" height="124" rx="17" fill="#fff9ee"/><path d="M85 95c-10-21 8-34 16-22 14-13 31 4 17 24l-16 18z" fill="#ec916f"/><path d="M101 74c-1-10 3-15 8-18" stroke="#648f70" stroke-width="4" fill="none"/></g><g transform="rotate(12 174 99)"><rect x="134" y="51" width="93" height="124" rx="17" fill="#c8b6e8"/><rect x="130" y="44" width="93" height="124" rx="17" fill="#f9f5ff"/><path d="M164 108c-10-21 8-34 16-22 14-13 31 4 17 24l-16 18z" fill="#ec916f"/><path d="M180 87c-1-10 3-15 8-18" stroke="#648f70" stroke-width="4" fill="none"/></g><path d="m232 35 3-9 3 9 9 3-9 3-3 9-3-9-9-3z" fill="#a68bd2"/>`,
      blitz:`<path d="m148 22-72 97h49l-11 64 82-108h-52l9-53" fill="#d5a548" transform="translate(5 8)"/><path d="m148 22-72 97h49l-11 64 82-108h-52l9-53" fill="#ffdc83"/><path d="M52 71h28M35 98h28m137 31h33m-48 25h27" stroke="#dfa955" stroke-width="5" stroke-linecap="round"/><circle cx="214" cy="45" r="6" fill="#ef9979"/><circle cx="62" cy="155" r="4" fill="#ef9979"/>`,
      quiz:`<ellipse cx="143" cy="103" rx="66" ry="76" fill="#a8bddf" transform="rotate(14 143 103)"/><ellipse cx="135" cy="96" rx="66" ry="76" fill="#e7f0ff" transform="rotate(14 135 96)"/><ellipse cx="135" cy="96" rx="43" ry="50" fill="#83a9e6" transform="rotate(14 135 96)"/><ellipse cx="135" cy="96" rx="21" ry="25" fill="#fff" transform="rotate(14 135 96)"/><path d="m132 99 72-52m-21 5 23-8-9 24" stroke="#ec987c" stroke-width="9" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="m57 37 3-9 3 9 9 3-9 3-3 9-3-9-9-3z" fill="#83a9e6"/>`,
      together:`<rect x="72" y="29" width="153" height="78" rx="20" fill="#d4dded"/><rect x="67" y="22" width="153" height="78" rx="20" fill="#fff"/><text x="144" y="74" text-anchor="middle" font-family="Georgia,serif" font-size="36" fill="#456ba7">1234</text><path d="m100 98 3 15 20-15" fill="#fff"/><g fill="#e8a68c"><circle cx="74" cy="132" r="16"/><path d="M49 179v-18c0-22 50-22 50 0v18z"/></g><g fill="#7fa9da"><circle cx="146" cy="144" r="16"/><path d="M121 191v-18c0-22 50-22 50 0v18z"/></g><g fill="#a397ce"><circle cx="215" cy="129" r="16"/><path d="M190 176v-18c0-22 50-22 50 0v18z"/></g>`,
      food:`<ellipse cx="138" cy="162" rx="70" ry="13" fill="#d0baa2" opacity=".35"/><path d="M73 88h116v43c0 48-116 48-116 0z" fill="#f1c7a7"/><ellipse cx="131" cy="88" rx="58" ry="15" fill="#fff7eb"/><path d="M190 93c48-12 48 51-3 41" stroke="#e4b593" stroke-width="14" fill="none"/><path d="M100 58c-15-18 17-17 0-35m33 35c-15-18 17-17 0-35" stroke="#b8a58d" stroke-width="4" stroke-linecap="round" fill="none"/>`,
      nature:`<path d="M112 171c0-58 12-102 48-136" stroke="#7d9677" stroke-width="5" fill="none"/><path d="M133 93c-60 0-68-45-68-45 46-6 66 9 68 45m-11 42c45-8 68-31 65-56-40-1-61 17-65 56m28-67c42-3 57-37 55-47-36-1-57 12-55 47" fill="#a8bfa2"/><path d="M90 139h72l-9 44h-54z" fill="#dfbaa1"/><ellipse cx="126" cy="139" rx="36" ry="8" fill="#f5dfcd"/>`,
      animal:`<path d="M100 150c-32-2-52 15-44 29 7 12 24 8 31 1" fill="none" stroke="#d6ac83" stroke-width="15" stroke-linecap="round"/><ellipse cx="139" cy="145" rx="43" ry="42" fill="#e9c7a5"/><path d="m99 80-5-42 35 20m22 0 35-20-5 46" fill="#d6ac83"/><ellipse cx="140" cy="86" rx="48" ry="40" fill="#efcfaf"/><path d="m113 82 6 0m42 0h6m-30 13 5 5 5-5m-5 5v7" stroke="#806652" stroke-width="4" stroke-linecap="round" fill="none"/><path d="M113 104 81 99m32 13-32 4m87-12 32-5m-32 13 32 4" stroke="#b38c6e" stroke-width="2"/>`,
      heart:`<path d="M139 162c-28-19-78-48-67-89 8-30 44-37 67-8 24-29 61-22 68 8 11 41-39 70-68 89" fill="#d89192" transform="translate(3 8)"/><path d="M139 162c-28-19-78-48-67-89 8-30 44-37 67-8 24-29 61-22 68 8 11 41-39 70-68 89" fill="#edb0ae"/><path d="M90 83c3-15 15-20 27-11" stroke="#ffddd3" stroke-width="6" fill="none" stroke-linecap="round"/>`,
      travel:`<circle cx="132" cy="98" r="67" fill="#a7c5e6"/><path d="M72 73c46 15 84 16 120 3M70 121c48-10 88-8 125 5m-63-95c-37 39-37 94 0 134m0-134c37 39 37 94 0 134" stroke="#e5f0fc" stroke-width="3" fill="none"/><path d="m162 43 62-13-31 30-20-5-10 18-7-4 5-20-26-8 3-6z" fill="#fff"/><path d="M103 183h63m-31-17v17" stroke="#7f99b8" stroke-width="6" stroke-linecap="round"/>`,
      work:`<rect x="105" y="42" width="70" height="40" rx="10" fill="none" stroke="#b29a86" stroke-width="10"/><rect x="60" y="73" width="167" height="105" rx="18" fill="#b69b86"/><rect x="54" y="66" width="167" height="105" rx="18" fill="#ddc7b3"/><path d="M55 102c52 19 111 19 165 0" fill="none" stroke="#f5e7d7" stroke-width="3"/><rect x="125" y="101" width="24" height="30" rx="5" fill="#96b6d9"/>`,
      words:`<g transform="rotate(-10 115 100)"><rect x="65" y="37" width="112" height="137" rx="17" fill="#b5c6e2"/><rect x="59" y="30" width="112" height="137" rx="17" fill="#f6f9ff"/><text x="114" y="113" text-anchor="middle" font-family="Georgia,serif" font-size="49" fill="#7194c5">Aa</text></g><g transform="rotate(13 190 119)"><rect x="157" y="97" width="75" height="65" rx="15" fill="#dac8b1"/><rect x="153" y="91" width="75" height="65" rx="15" fill="#fff3de"/><path d="m174 124 11 10 20-24" stroke="#c99f69" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" fill="none"/></g>`,
    };
    return `<svg viewBox="0 0 280 210" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="${id}"><stop stop-color="#8c95a8" stop-opacity=".22"/><stop offset="1" stop-color="#8c95a8" stop-opacity="0"/></radialGradient></defs><ellipse cx="141" cy="189" rx="111" ry="19" fill="url(#${id})"/>${scenes[kind] || scenes.words}</svg>`;
  }
  globalThis.SiteDesign = {art};
  const style = document.createElement('style');
  style.textContent = `
  :root{--radius:1.4rem}main{padding-top:2rem}header .bar{min-height:64px}.site-footer{font-size:.75rem}.ks-page{padding-bottom:1rem}
  h1.page{font-size:clamp(1.8rem,4vw,2.6rem);line-height:1.12;letter-spacing:-.035em;margin:.8rem 0 1.1rem}.sub{max-width:56ch;line-height:1.7}.btn{border-radius:.8rem;box-shadow:none;min-height:40px}.btn.primary{background:#1f6feb;color:#fff;border-color:#1f6feb}.input{border-radius:.8rem}
  .dashboard-extra{border-block:1px solid var(--line);margin:1.5rem 0;padding:.7rem 0;color:var(--mut);font-size:.84rem}.dashboard-extra>summary{cursor:pointer;padding:.5rem 0;font-size:.8rem;color:var(--fg)}.dashboard-extra[open]>.kd-lvs{margin:.9rem 0}.course-public-hero{display:grid;grid-template-columns:1.3fr 1fr;gap:2rem;align-items:center;padding:1rem 0 1.5rem}.course-public-hero h1{font:600 clamp(2.2rem,5vw,3.6rem)/1.1 Fraunces,serif;letter-spacing:-.035em;margin:.6rem 0 1rem}.course-public-hero p:not(.kd-eye){color:var(--mut);font-size:.95rem}.course-public-hero>svg{width:100%;max-height:250px}.quiet-empty{text-align:center;padding:1rem 0 2rem}.quiet-empty>svg{width:210px;max-width:70%;height:auto}.quiet-empty h2{font:600 1.6rem Fraunces,serif;letter-spacing:-.02em;margin:.3rem 0 .7rem}.quiet-empty p{color:var(--mut);font-size:.88rem;margin:.3rem auto 1.2rem;max-width:35ch}.sheet{border-radius:1.4rem}.sheet>h3{font-family:Fraunces,serif;font-size:1.5rem}#view>article.ks-page{max-width:680px;font-size:.94rem;line-height:1.8}#view>article.ks-page>h1{font:600 2.5rem/1.1 Fraunces,serif;letter-spacing:-.03em}#view>article.ks-page>h2{font:600 1.2rem Fraunces,serif;margin-top:2rem}
  #view .gr-top{background:none;border:0;padding:1rem 0 2rem;gap:2rem}#view .gr-top h1,#view .gr-hero h1{font-weight:500;letter-spacing:-.035em}#view .gr-top p{font-size:.95rem;line-height:1.7;max-width:35ch}#view .gr-stat{box-shadow:none;border:0;background:var(--card);font-size:.73rem}#view .gr-cards{gap:.8rem}#view .gr-card{padding:1rem;border-radius:1rem}#view .gr-card.ready{box-shadow:none}#view .gr-card .gr-ct b{font-weight:600}#view .gr-card .gr-ct small{font-size:.7rem}#view .gr-feat{box-shadow:none;padding:1rem;border-radius:1.3rem}#view .gr-filter{gap:.5rem;margin:1rem 0 1.4rem}
  .category-heading{display:flex;justify-content:space-between;align-items:center;gap:1rem;margin:.6rem 0 1.4rem}.category-heading>svg{width:210px;max-width:35%;height:auto}.category-heading h1{font:600 clamp(2rem,5vw,3.2rem)/1.1 Fraunces,serif;letter-spacing:-.03em;margin:.7rem 0}.category-heading p:not(.play-eyebrow){color:var(--mut);font-size:.8rem}.category-page #cat-filter{width:100%;margin:.4rem 0 1.5rem;padding:.8rem 1rem}.cat-filter-label{font-size:.75rem;color:var(--mut)}.category-page .wlist{gap:.7rem}.category-page .wrow{padding:.85rem 1rem;border-radius:1rem}.category-actions{display:flex;justify-content:space-between;gap:1rem;margin:1.5rem 0;flex-wrap:wrap}
  .term-create>summary{font-weight:600;font-size:.9rem}.term-create[open]>.ks-form{padding-top:1.2rem}
  .ks-page.kd .kd-card,.ks-page .ks-card{border-radius:1.2rem;padding:1.2rem 1.3rem;box-shadow:none}.ks-page .kd-grid2,.ks-page .kd-cols2{gap:1.2rem}.ks-page .ks-t th,.ks-page .ks-t td{padding:.8rem .55rem}.ks-page .ks-t th{font-size:.67rem;letter-spacing:.07em}.ks-page .kd-h{margin:1.8rem 0 .8rem}.ks-page .kd-lv{padding:1.2rem;border-radius:1.1rem}.ks-page .ks-form{gap:.9rem}.ks-page .kd-hero{padding:2rem;border-radius:1.4rem}.ks-page .kd-hero h1{font-size:clamp(1.8rem,4vw,2.7rem)}
  .dictionary-home .hero{padding:.8rem 0 1rem;max-width:600px}.dictionary-home .hero h1{font-size:clamp(2.4rem,5.8vw,4rem);line-height:1.07;letter-spacing:-.045em;margin:0 0 .8rem}.dictionary-home .hero p{font-size:.95rem;margin:0;color:var(--mut)}
  .dictionary-home .searchbox{margin:.7rem 0 1.5rem}.dictionary-home #q{font-family:Inter,system-ui,sans-serif;font-size:1rem;border-radius:1rem;padding:1.1rem 3rem 1.1rem 1.2rem;border:1px solid var(--line);box-shadow:0 8px 30px -20px #283d6166}.dictionary-home .chips{margin:.5rem 0 1.5rem}.dictionary-home .chipl{font-size:.7rem}
  .dictionary-home .searchbox .mag{left:auto;right:1.15rem}
  .discover-head{display:flex;justify-content:space-between;align-items:center;margin:2rem 0 1rem;gap:1rem}.discover-head h2{font-family:Fraunces,serif;font-weight:600;font-size:1.35rem;letter-spacing:-.025em;margin:0}.discover-head small{font-size:.75rem;color:var(--mut)}
  .topic-gallery{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:1rem}.topic-art{position:relative;display:flex;flex-direction:column;align-items:center;text-decoration:none;border-radius:1.4rem;padding:.5rem 1rem 1rem;background:var(--card);border:1px solid var(--line);overflow:hidden;transition:transform .18s,box-shadow .18s}.topic-art:hover{transform:translateY(-3px);box-shadow:0 12px 25px -20px #23344866}.topic-art>svg{width:100%;height:auto;max-height:155px}.topic-art b{font-size:.85rem;font-weight:600;align-self:flex-start}.topic-art small{align-self:flex-start;color:var(--mut);font-size:.7rem;margin-top:.2rem}
  .topic-more{border-top:1px solid var(--line);margin:1.2rem 0}.topic-more>summary{font-size:.8rem;color:var(--mut);cursor:pointer;padding:1rem 0}.topic-more .cgrid{gap:.5rem;padding:.5rem 0 1rem}.topic-more .ccard{padding:.8rem;border-radius:.8rem;box-shadow:none}.topic-more .badge{width:28px;height:28px;background:none;color:var(--mut);font-size:1rem}.topic-more .ccard .cl{font-size:.8rem}.topic-more .ccard .cc{font-size:.65rem}
  .dictionary-daily{display:flex;gap:1rem;align-items:center;justify-content:space-between;border-block:1px solid var(--line);margin:2rem 0;padding:1.2rem 0}.dictionary-daily a{text-decoration:none;display:grid;gap:.35rem}.dictionary-daily .eyebrow{font-size:.64rem;color:var(--mut)}.dictionary-daily strong{font:600 1.65rem Fraunces,serif;letter-spacing:-.02em}.dictionary-daily .art{font-size:.8rem;font-weight:500;margin-right:.3rem}.dictionary-daily .iconbtn{border-radius:50%;width:42px;height:42px}.dictionary-home .dictionary-foot{font-size:.72rem;color:var(--mut);margin-top:1.5rem}.dictionary-foot summary{cursor:pointer}.dictionary-foot .src{font-size:.68rem}
  .entry{padding:1.8rem;border-radius:1.5rem;box-shadow:0 12px 40px -32px #162f5766}.entry .top{gap:.6rem;align-items:center}.entry .hw{font-size:clamp(2.1rem,4vw,3.1rem);font-weight:500;letter-spacing:-.035em}.entry .def{font-size:1.04rem;line-height:1.65}.entry .dl{gap:1.25rem}.entry .dgram{font-size:.78rem;margin:1rem 0}.entry .dx{gap:.5rem}.entry .english-gloss{font-size:.83rem;font-weight:600;margin-bottom:.4rem}.entry .english-example{font-size:.79rem;margin-top:.25rem;line-height:1.6}.entry .english-toolbar{margin:1rem 0}.dictionary-extra{font:400 .78rem/1.6 Inter,system-ui,sans-serif;color:var(--mut);margin:.7rem 0}.dictionary-extra>summary{cursor:pointer;font-size:.74rem}.dictionary-extra .dk,.dictionary-extra .dn{margin-top:.6rem}.entry .acts{padding-top:.9rem;border-top:1px solid var(--line2);gap:.5rem}.entry .acts .btn{font-size:.73rem}.entry .more-senses>summary{font:500 .78rem Inter,sans-serif;padding:.8rem 0}.entry .more-senses[open]>.dl{margin-top:1rem}
  .play-hub{padding:.3rem 0 1rem}.play-heading{display:flex;align-items:flex-end;justify-content:space-between;gap:1rem;margin:0 0 1.6rem}.play-heading h1{font:600 clamp(2.5rem,6vw,4rem)/1.08 Fraunces,serif;letter-spacing:-.045em;margin:.3rem 0}.play-heading p{color:var(--mut);font-size:.9rem;margin:.6rem 0 0}.play-eyebrow{font-size:.65rem;text-transform:uppercase;letter-spacing:.1em;color:var(--ac);font-weight:700}.play-pin{display:inline-flex;align-items:center;gap:.45rem;font-size:.8rem;text-decoration:none;color:var(--ac);white-space:nowrap;min-height:44px}
  .play-shelf{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:1rem}.play-tile{display:flex;flex-direction:column;text-decoration:none;background:var(--card);border:1px solid var(--line);border-radius:1.5rem;overflow:hidden;padding:.6rem 1.2rem 1.2rem;transition:transform .18s,box-shadow .18s}.play-tile:hover{transform:translateY(-5px);box-shadow:0 20px 32px -24px #31456c66}.play-tile>svg{display:block;width:100%;height:auto;max-height:210px}.play-tile .tile-meta{display:flex;align-items:center;gap:.5rem;justify-content:space-between;color:var(--mut);font-size:.65rem;margin:.2rem 0 .7rem}.play-tile h2{font-family:Fraunces,serif;font-size:1.65rem;letter-spacing:-.025em;line-height:1.1;margin:0 0 .5rem}.play-tile p{font-size:.8rem;color:var(--mut);margin:0}.play-tile .tile-go{align-self:flex-end;display:grid;place-items:center;width:32px;height:32px;border-radius:50%;background:var(--ac-salt);color:var(--ac);margin-top:.7rem}.play-tile.memory{background:color-mix(in srgb,#ead6b9 16%,var(--card))}.play-tile.blitz{background:color-mix(in srgb,#ffe1a0 19%,var(--card))}.play-tile.quiz{background:color-mix(in srgb,#b8d1f3 17%,var(--card))}
  .play-together{display:grid;grid-template-columns:160px 1fr auto;align-items:center;gap:1.5rem;border-block:1px solid var(--line);margin-top:2rem;padding:1.4rem 0}.play-together svg{width:100%;height:auto}.play-together h2{font:600 1.6rem Fraunces,serif;letter-spacing:-.025em;margin:0 0 .5rem}.play-together p{color:var(--mut);font-size:.83rem;margin:0}.play-together .row{display:flex;gap:.5rem;flex-wrap:wrap}.play-more{margin-top:1.2rem}.play-more>summary{cursor:pointer;font-size:.8rem;color:var(--mut);padding:.7rem 0}.play-more .row{display:flex;flex-wrap:wrap;gap:.6rem;padding:.8rem 0}.play-more a{font-size:.8rem;text-decoration:none;color:var(--ac);padding:.6rem .8rem;border:1px solid var(--line);border-radius:.8rem}
  .game-setup-head{display:flex;align-items:center;gap:1.5rem;justify-content:space-between;max-width:720px;margin:.6rem 0 1rem}.game-setup-head svg{width:160px;flex-shrink:0}.game-setup-head h1{font:600 2.4rem/1.1 Fraunces,serif;letter-spacing:-.035em;margin:0 0 .5rem}.game-setup-head p{font-size:.9rem;color:var(--mut);margin:0}.game-options{margin-top:1rem;border-top:1px solid var(--line);padding-top:.5rem}.game-options>summary{cursor:pointer;font-size:.8rem;color:var(--mut);padding:.5rem 0}.game-options[open]{padding-bottom:.5rem}body .gset{padding:1.3rem 1.5rem;box-shadow:none;border-radius:1.3rem}body .gset label.f{font-size:.68rem;letter-spacing:.06em}body .gset .go{margin-top:1.2rem}body .gset .go .btn{padding:.75rem 1.4rem;font-size:.9rem}
  .word-space{padding:1.5rem 0 .5rem;margin-top:1.8rem;border-top:1px solid var(--line)}.wm-heading{display:flex;align-items:baseline;justify-content:space-between;gap:1rem}.wm-heading h4{font:600 1.25rem Fraunces,serif;text-transform:none;letter-spacing:-.02em;color:var(--fg);margin:0}.wm-heading>span{font-size:.68rem;color:var(--mut)}.word-space>svg{max-height:460px}.word-space .node-face{transition:stroke-opacity .15s}.word-space g.node:hover .node-face,.word-space g.node.act .node-face,.word-space g.node:focus-visible .node-face{fill:var(--ac-salt);stroke-opacity:1;stroke-width:1.7}.word-space .cn text{font-weight:500}.word-space .wmleg{font-size:.65rem;gap:.4rem 1rem}.wm-about{margin-top:.9rem;font:400 .7rem/1.6 Inter,sans-serif;color:var(--mut)}.wm-about>summary{cursor:pointer;font-size:.65rem}.wm-about p{max-width:58ch}
  .word-space .wmpop{width:min(340px,calc(100% - 16px));padding:1.2rem 1.3rem 1rem;border:1px solid var(--line);border-radius:1.4rem;background:var(--card);box-shadow:0 3px 10px #172b4810,0 22px 65px -22px #172b4866}.word-space .wmpop::before{display:none}.word-space .wmtag{font-size:.6rem;letter-spacing:.08em}.word-space .wmh{margin:.65rem 0 .45rem;padding-right:.5rem}.word-space .wmhw{font:500 1.9rem/1.1 Fraunces,serif;letter-spacing:-.025em}.wmclose{position:absolute;right:.65rem;top:.5rem;width:32px;height:32px;border:0;background:none;color:var(--mut);font-size:1.3rem;border-radius:50%}.wmclose:hover{background:var(--panel)}.word-space .wm-en{font:600 .82rem/1.5 Inter,sans-serif;color:var(--ac);margin:.5rem 0}.word-space .wmdef{font:400 1.05rem/1.55 Newsreader,serif;margin:0 0 .8rem}.word-space .wmex{border-left:2px solid var(--line);padding-left:.7rem;margin:.8rem 0}.word-space .wmex p{font:italic .93rem/1.45 Newsreader,serif;margin:0 0 .3rem}.word-space .wmex .wmex-en{font:400 .75rem/1.5 Inter,sans-serif;color:var(--mut)}.wm-en-status{font:400 .62rem/1.4 Inter,sans-serif;color:var(--mut);margin:.3rem 0 .7rem}.word-space .wmgo{font-size:.74rem;background:none;color:var(--ac);padding:.35rem 0;min-height:36px}.word-space .wmsay{border:0;background:var(--panel);width:36px;height:36px}.word-space .wmact{margin-top:.7rem;padding-top:.7rem}
  @media(max-width:640px){.word-space .wmpop{position:fixed!important;left:1rem!important;right:1rem!important;top:auto!important;bottom:calc(4.5rem + env(safe-area-inset-bottom))!important;width:auto;max-height:65vh;overflow:auto}:root[data-audience="member"] .word-space .wmpop{bottom:calc(8rem + env(safe-area-inset-bottom))!important}.wm-heading{align-items:flex-start;flex-direction:column;gap:.35rem}.wm-heading h4{font-size:1.15rem}.wm-heading>span{font-size:.65rem}}
  @media(max-width:480px){.course-public-hero{grid-template-columns:1fr;gap:.5rem}.course-public-hero>svg{width:180px;justify-self:center}.category-heading h1{font-size:2rem}.category-heading>svg{width:125px}}
  @media(max-width:360px){.play-tile{grid-template-columns:105px minmax(0,1fr);gap:0 .6rem}.play-tile>svg{height:120px}.play-tile h2{font-size:1.4rem;overflow-wrap:anywhere}.play-heading h1{font-size:2.5rem}}
  .word-space .wmpop{overflow:auto}
  @media(max-width:700px){main{padding-top:1.4rem}.topic-gallery{gap:.6rem}.topic-art{padding:.3rem .7rem .8rem;border-radius:1rem}.topic-art>svg{max-height:120px}.topic-art b{font-size:.77rem}.play-shelf{gap:.7rem}.play-tile{padding:.4rem .8rem 1rem}.play-tile h2{font-size:1.35rem}.play-together{grid-template-columns:120px 1fr;gap:1rem}.play-together .row{grid-column:2}.play-together svg{grid-row:1/3}.entry{padding:1.3rem}.ks-page.kd .kd-card,.ks-page .ks-card{padding:1rem}}
  @media(max-width:480px){.play-heading{align-items:flex-start;flex-direction:column;gap:.5rem}.play-heading h1{font-size:2.8rem}.play-heading p{font-size:.85rem}.play-shelf{grid-template-columns:1fr}.play-tile{display:grid;grid-template-columns:125px 1fr;gap:0 1rem;align-items:center;padding:.5rem .9rem;border-radius:1.2rem}.play-tile>svg{grid-row:1/5;height:132px}.play-tile .tile-meta{margin:.3rem 0 .35rem;align-self:end}.play-tile h2{font-size:1.6rem;margin:.2rem 0 .3rem}.play-tile p{font-size:.78rem}.play-tile .tile-go{display:none}.play-together{grid-template-columns:100px 1fr;margin-top:1.4rem;padding:1.2rem 0}.play-together h2{font-size:1.35rem}.play-together .row{grid-column:1/-1;justify-content:center}.play-together svg{grid-row:auto}.topic-gallery{grid-template-columns:repeat(2,minmax(0,1fr))}.dictionary-home .hero h1{font-size:2.7rem}.entry{padding:1.1rem;border-radius:1.3rem}.entry .hw{font-size:2.2rem}.entry .def{font-size:1.02rem}.game-setup-head{gap:.5rem}.game-setup-head svg{width:105px}.game-setup-head h1{font-size:1.9rem}.game-setup-head p{font-size:.82rem}.ks-page .kd-hero{padding:1.4rem}}
  .invite-summary{background:var(--panel);border:1px solid var(--line);border-radius:1rem;padding:1rem 1.2rem}.invite-summary h4{font:500 1.3rem Fraunces,serif;margin:.4rem 0}.invite-summary p{font-size:.82rem;line-height:1.7;color:var(--mut);margin:.4rem 0}.invite-summary summary{font-size:.75rem;cursor:pointer}.learner-term{margin-top:1.2rem}.learner-term h2{font:500 1.7rem Fraunces,serif}.learner-term p{font-size:.88rem;color:var(--mut)}.teacher-page .kd-hero{min-height:240px}.teacher-page .kd-logo{width:110px;height:110px;padding:.2rem;border-radius:1.5rem}.teacher-story{display:grid;grid-template-columns:2fr 1fr;gap:3rem;padding:2.5rem .2rem}.teacher-story h2,.teacher-terms h2{font:500 clamp(1.7rem,4vw,2.3rem) Fraunces,serif;letter-spacing:-.03em;margin:.5rem 0 1.2rem}.teacher-intro>svg{width:150px;max-height:120px;float:left;margin:0 1rem .5rem 0}.teacher-intro p{font-size:.85rem;color:var(--mut);line-height:1.8}.teacher-bio{font-size:.95rem;line-height:1.9;max-width:52ch}.teacher-story aside{padding-top:1.6rem;font-size:.82rem;color:var(--mut);line-height:1.8}.teacher-story aside p{display:flex;gap:.6rem;align-items:center}.teacher-story aside small{font-size:.68rem}.teacher-terms{border-top:1px solid var(--line);padding-top:2rem}.teacher-terms .kd-card p{font-size:.83rem;line-height:1.8;color:var(--mut)}.teacher-terms .kd-card h3{font:500 1.5rem Fraunces,serif}.teacher-terms .kd-card details{margin:1rem 0;font-size:.8rem}.teacher-terms .kd-card .btn{margin-top:1rem}.owner-accounts{margin:1.3rem 0}.owner-accounts>summary{cursor:pointer;font-weight:600}.ks-it{display:block}.wmap g.node{touch-action:manipulation;-webkit-tap-highlight-color:transparent}
  @media(max-width:560px){.teacher-story{grid-template-columns:1fr;gap:.5rem;padding:1.5rem .2rem}.teacher-story aside{padding-top:0}.teacher-page .kd-logo{width:90px;height:90px}.invite-summary{padding:.8rem 1rem}}
  @media(prefers-reduced-motion:reduce){.topic-art,.play-tile{transition:none}.topic-art:hover,.play-tile:hover{transform:none}}
  `;
  style.textContent += `
  header .bar{height:auto;flex-wrap:wrap;padding-block:.65rem}html #orgbrand{max-width:min(25rem,48vw);overflow:visible;white-space:normal;flex-shrink:0;color:var(--fg);line-height:1.25}html #orgbrand span{display:block;overflow-wrap:anywhere}#orgbrand img{flex-shrink:0}header nav.tabs{flex-shrink:0}
  @media(min-width:641px) and (max-width:1450px){header:has(#orgbrand) nav.tabs{order:5;flex-basis:100%;margin-left:0;justify-content:center}header:has(#orgbrand) #acct{margin-left:auto}}
  @media(max-width:640px){html #orgbrand{font-size:.7rem;max-width:42vw}html #orgbrand span{display:block}header .brand{font-size:1.1rem}}
  html .btn.primary,html .kd-home .btn.primary,html .btn.primary:hover{background:var(--ac);border-color:var(--ac);color:var(--ac-ink,#fff)}.kd-look{position:relative}#home-suggestions{position:absolute;top:calc(100% + .5rem);left:0;right:0;z-index:30;background:var(--card);border:1px solid var(--line);box-shadow:var(--shadow);border-radius:1rem;padding:.35rem}#home-suggestions[hidden]{display:none}#home-suggestions a{display:flex;justify-content:space-between;gap:1rem;padding:.65rem .8rem;border-radius:.65rem;text-decoration:none;color:var(--fg)}#home-suggestions a:hover,#home-suggestions a[aria-selected=true]{background:var(--ac-salt)}#home-suggestions small{color:var(--mut)}
  .ks-page,.ks-page>*,.kd-hero>div,.kd-kpi>* ,.kd-home-hero>*,.kd-home-live>*,.teacher-story>*{min-width:0}.ks-page h1,.ks-page h2,.ks-page p,.ks-inv li,.ks-it{overflow-wrap:anywhere}.ks-form input,.ks-form select,.ks-form textarea{min-width:0;max-width:100%}.kd-home-levels{grid-template-columns:repeat(auto-fit,minmax(min(220px,100%),1fr))}.kd-lvs{grid-template-columns:repeat(auto-fill,minmax(min(250px,100%),1fr))}.kd-cols{grid-template-columns:repeat(auto-fit,minmax(min(240px,100%),1fr))}
  @media(max-width:640px){
    header .bar{display:grid;grid-template-columns:minmax(0,1fr) 38px auto;gap:.45rem .6rem;padding-block:.6rem;min-width:0}header .brand{margin:0;min-width:0;font-size:clamp(.95rem,4.4vw,1.1rem)}header #theme{grid-column:2;grid-row:1;margin:0}header #acct{grid-column:3;grid-row:1;margin:0}html #orgbrand{grid-column:1/-1;grid-row:2;margin:0;max-width:none;min-width:0;font-size:.75rem;gap:.5rem}html #orgbrand img{width:28px;height:28px;max-width:28px;object-fit:contain}html #orgbrand span{min-width:0}header nav.tabs{min-width:0;width:100%;max-width:100%;gap:.1rem}header nav.tabs a{min-width:0;white-space:normal;text-align:center}header nav.tabs a span{overflow-wrap:anywhere}
    .ks-page .kd-hero{flex-direction:column;align-items:flex-start;padding:1.25rem;gap:.9rem}.ks-page .kd-hero>div{width:100%}.ks-page .kd-hero h1{font-size:clamp(1.7rem,7vw,2.3rem);overflow-wrap:anywhere}.ks-page .kd-hero .kd-logo{width:72px;height:72px}.ks-page .kd-hero .row{display:grid;grid-template-columns:1fr;gap:.5rem}.ks-page .kd-hero .btn{width:100%;justify-content:center;white-space:normal;text-align:center;min-width:0}.kd-kpis{grid-template-columns:repeat(2,minmax(0,1fr))}.kd-kpi{min-width:0;padding:.7rem;column-gap:.45rem}.kd-kpi .ic{width:30px;height:30px}.kd-kpi span:not(.ic),.kd-kpi small{white-space:normal;overflow-wrap:anywhere}.kd-kpi small{overflow:visible;text-overflow:clip}
    .ks-page .ks-card{min-width:0}.ks-row{min-width:0}.ks-row .input{min-width:0;max-width:100%}.ks-inv li>*{min-width:0;max-width:100%}.ks-inv li b,.ks-inv li code{overflow-wrap:anywhere}.ks-tw{max-width:100%;min-width:0;overscroll-behavior-x:contain}.ks-cls>summary>*{min-width:0;overflow-wrap:anywhere}.ks-cls .ks-row>.btn{white-space:normal;max-width:100%}.kd-grid2{grid-template-columns:minmax(0,1fr)}
    .kd-home-tools,.kd-look{min-width:0;max-width:100%;width:100%}.kd-home-hero,.kd-home-live{grid-template-columns:minmax(0,1fr)}.kd-home-art{max-width:260px;justify-self:center}.kd-home-live{padding-inline:0}.kd-home-class-art{max-width:180px;justify-self:center}.kd-home-intro>.btn{max-width:100%;white-space:normal;text-align:center}.kd-home h2,.kd-home-intro h1{overflow-wrap:anywhere}.sheet .row{flex-wrap:wrap}.sheet .input{min-width:0;max-width:100%}
  }
  `;
  style.textContent += `
  header .bar{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:.65rem 1.3rem;padding-block:.8rem}header .brand{grid-column:1;grid-row:1}html #orgbrand{grid-column:2;grid-row:1;max-width:none;min-width:0;margin:0;padding-left:1.2rem;border-left:1px solid var(--line);font-size:.8rem}header nav.tabs{grid-column:1/-1;grid-row:2;justify-content:center;margin:0;border-top:1px solid var(--line2);padding-top:.65rem;min-width:0}header:not(:has(#orgbrand)) nav.tabs{grid-column:2;grid-row:1;border:0;padding-top:0;justify-content:flex-end}
  .header-tools{grid-column:3;grid-row:1;display:flex;align-items:center;gap:.35rem;padding:.3rem;border:1px solid var(--line);border-radius:999px;background:var(--card);box-shadow:0 3px 12px #20242b05}header .header-tools #theme{margin:0;width:34px;height:34px;padding:0;border:0;border-radius:50%;background:transparent;color:var(--mut)}.header-tools #theme:hover{background:var(--panel);color:var(--fg)}#theme .lic{width:17px;height:17px}#theme .theme-moon{display:none}#theme[aria-pressed=true] .theme-sun{display:none}#theme[aria-pressed=true] .theme-moon{display:block}
  header .header-tools #acct{margin:0;grid-column:auto;grid-row:auto}header .header-tools #acct.in{display:flex;align-items:center;gap:.5rem;border:0;border-radius:999px;width:auto;height:34px;padding:0 .5rem 0 0;background:transparent;color:var(--fg);font-size:.75rem}.account-avatar{width:32px;height:32px;display:grid;place-items:center;flex-shrink:0;border-radius:50%;background:var(--ac-salt);border:1px solid color-mix(in srgb,var(--ac) 25%,var(--line));color:var(--fg);font-size:.78rem}.header-tools #acct.in>.lic{width:12px;height:12px;color:var(--mut)}header .header-tools #acct.signin{height:34px;font-size:.75rem;padding:0 .8rem;background:var(--fg);border-color:var(--fg);color:var(--bg)}header .header-tools #acct.signin .lic{width:15px;height:15px}
  .ks-page .kd-hero.school-hero{display:grid;grid-template-columns:minmax(0,1fr) 210px;gap:1.1rem 2rem;align-items:center;padding:2.1rem 2.3rem;background:linear-gradient(115deg,var(--card),color-mix(in srgb,var(--org) 7%,var(--card)));color:var(--fg);border:1px solid var(--line);border-radius:1.7rem;min-height:0}.ks-page .kd-hero.school-hero>.kd-logo{grid-column:1;grid-row:1;width:64px;height:64px;padding:.35rem;border:1px solid var(--line);border-radius:1.15rem;box-shadow:0 6px 20px #20242b06}.school-monogram{display:grid;place-items:center;font:500 2rem Fraunces,serif;color:var(--org)}.school-hero>.hero-copy{grid-column:1;grid-row:2;max-width:600px}.school-hero .kd-eye{color:var(--mut);font-size:.63rem;letter-spacing:.13em;opacity:1}.ks-page .kd-hero.school-hero h1{font-weight:500;font-size:clamp(2rem,4.2vw,3.1rem);line-height:1.08;letter-spacing:-.045em;margin:.65rem 0 .8rem}.school-hero .kd-hi{color:var(--mut);font-size:.94rem;line-height:1.7;margin-bottom:1.3rem}.school-hero>.school-scene{grid-column:2;grid-row:1/3;width:100%;max-width:250px;align-self:center}.school-scene>svg{display:block;width:100%;height:auto}.school-hero .row{display:flex;flex-wrap:wrap;gap:.6rem}
  #view .school-hero .btn.kd-cta{border-radius:999px;background:var(--fg)!important;border-color:var(--fg)!important;color:var(--bg)!important;font-size:.8rem;padding:.7rem 1rem;text-decoration:none;min-height:44px;gap:.65rem;width:auto}#view .school-hero .btn.kd-ghost{border-radius:999px;background:transparent!important;color:var(--fg)!important;border-color:var(--line)!important;font-size:.8rem;text-decoration:none}.school-hero .kd-cta .lic:last-child{width:16px;height:16px;color:var(--org)}
  .school-shortcuts{display:flex;gap:.5rem;flex-wrap:wrap;margin:.3rem 0 1.6rem}.school-shortcuts>:is(a,button){display:flex;align-items:center;gap:.5rem;text-decoration:none;font-size:.76rem;color:var(--mut);border:1px solid var(--line);border-radius:999px;padding:.55rem .9rem;background:var(--card);min-height:40px}.school-shortcuts>:is(a,button):hover{color:var(--fg);border-color:var(--ac)}.school-shortcuts>button{font-family:inherit;cursor:pointer}.school-shortcuts .lic{width:15px;height:15px}.school-shortcuts .lic:last-child:not(:first-child){width:12px;height:12px}
  .school-dashboard .kd-kpis{gap:0;border:1px solid var(--line);background:var(--card);border-radius:1.2rem;padding:1rem .2rem;margin-bottom:2rem}.school-dashboard .kd-kpi{border:0;border-right:1px solid var(--line);border-radius:0;background:none;padding:.3rem 1rem;display:flex;flex-direction:column;align-items:flex-start;gap:.35rem}.school-dashboard .kd-kpi:last-child{border:0}.school-dashboard .kd-kpi .ic{display:none}.school-dashboard .kd-kpi b{font:500 1.8rem Fraunces,serif}.school-dashboard .kd-kpi span:not(.ic){font-size:.68rem;font-weight:500}.school-dashboard .kd-kpi small{font-size:.63rem;white-space:normal}.school-dashboard .kd-h{font:500 1.4rem Fraunces,serif;letter-spacing:-.02em}.school-dashboard .kd-h .lic{width:19px;height:19px;color:var(--mut)}
  .school-welcome{display:grid;grid-template-columns:180px minmax(0,1fr);gap:1.5rem;align-items:center;border:1px solid var(--line);border-radius:1.5rem;padding:1.3rem 2rem;background:var(--card);margin-bottom:2rem}.school-welcome>svg{width:100%;height:auto}.school-welcome h3{font:500 1.8rem/1.2 Fraunces,serif;margin:.3rem 0 .7rem;letter-spacing:-.03em}.school-welcome p{font-size:.85rem;color:var(--mut);max-width:40ch;margin:0 0 1rem;line-height:1.75}.school-welcome .btn{border-radius:999px;font-size:.78rem;text-decoration:none}.teacher-page:has(.school-hero) .teacher-story{padding:2rem 1rem;gap:2rem}.teacher-page:has(.school-hero) .teacher-story aside{border-left:1px solid var(--line);padding:1.5rem}.teacher-page:has(.school-hero) .teacher-bio{font-size:1rem;line-height:1.9}
  @media(min-width:641px) and (max-width:1000px){header .bar{gap:.6rem .8rem}header .brand{font-size:1.12rem}.account-label{display:none}.ks-page .kd-hero.school-hero{grid-template-columns:minmax(0,1fr) 160px;padding:1.6rem}.school-dashboard .kd-kpi{padding:.3rem .6rem}}
  @media(max-width:640px){header .bar{grid-template-columns:minmax(0,1fr) auto;gap:.65rem .7rem;padding-block:.65rem}header .header-tools{grid-column:2;grid-row:1;gap:.2rem;padding:.22rem}header .header-tools #acct.in{gap:.2rem;padding:0 .1rem 0 0}.account-label,.header-tools #acct.in>.lic{display:none}html #orgbrand{grid-column:1/-1;grid-row:2;border:0;border-top:1px solid var(--line2);padding:.55rem 0 0;font-size:.7rem;gap:.5rem}html #orgbrand img{width:23px;height:23px;max-width:23px;border-radius:6px}header nav.tabs,header:not(:has(#orgbrand)) nav.tabs{grid-column:auto;grid-row:auto;border-top:1px solid var(--line);padding:.35rem .5rem calc(.35rem + env(safe-area-inset-bottom));justify-content:normal}header .header-tools #acct.signin{padding:0 .7rem}header .brand{font-size:1.05rem}.header-tools #theme{width:32px;height:32px}
    .ks-page .kd-hero.school-hero{grid-template-columns:minmax(0,1fr) 120px;gap:.7rem 1rem;padding:1.35rem;border-radius:1.5rem}.ks-page .kd-hero.school-hero>.kd-logo{width:62px;height:62px;grid-column:1;grid-row:1}.school-hero>.school-scene{grid-column:2;grid-row:1;max-width:120px}.school-hero>.hero-copy{grid-column:1/-1;grid-row:2}.ks-page .kd-hero.school-hero h1{font-size:clamp(2rem,8vw,2.6rem);margin:.6rem 0 .7rem}.school-hero .kd-hi{font-size:.86rem;margin-bottom:1.1rem}.ks-page .kd-hero.school-hero .row{display:flex}.ks-page .kd-hero.school-hero .btn{width:auto}.school-shortcuts{gap:.4rem;margin-bottom:1.2rem}.school-shortcuts>:is(a,button){padding:.5rem .7rem;font-size:.7rem;gap:.4rem;min-height:40px}.school-dashboard .kd-kpis{grid-template-columns:repeat(2,minmax(0,1fr));padding:.5rem .9rem;margin-bottom:1.7rem}.school-dashboard .kd-kpi{padding:.75rem .4rem;border:0;border-bottom:1px solid var(--line2)}.school-dashboard .kd-kpi:nth-child(odd){border-right:1px solid var(--line2)}.school-dashboard .kd-kpi:nth-child(even){padding-left:1rem}.school-dashboard .kd-kpi:last-child{grid-column:1/-1;border:0;flex-direction:row;align-items:center;gap:.6rem;padding:.7rem .4rem}.school-dashboard .kd-kpi:last-child b{font-size:1rem}.school-welcome{grid-template-columns:1fr;padding:1.3rem;gap:.2rem;text-align:center;justify-items:center}.school-welcome>svg{max-width:150px;height:115px}.school-welcome h3{font-size:1.65rem}.school-welcome p{font-size:.82rem}.teacher-page:has(.school-hero) .teacher-story{padding:1.4rem .3rem;gap:1rem}.teacher-page:has(.school-hero) .teacher-story aside{border:0;border-top:1px solid var(--line);padding:1rem 0}
  }
  `;
  style.textContent += `
  @media(max-width:640px){.school-shortcuts{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:.5rem}.school-shortcuts>:is(a,button){flex-direction:column;justify-content:center;gap:.4rem;padding:.65rem .3rem;border-radius:1rem;text-align:center;line-height:1.35;min-height:68px}.school-shortcuts>:is(a,button)>.lic:last-child:not(:first-child){display:none}}
  .ks-page:has(.ks-cls)>h1{font:500 clamp(2rem,4vw,2.8rem)/1.15 Fraunces,serif;letter-spacing:-.04em;margin:.7rem 0 1.5rem}.ks-cls>summary{padding:.4rem 0 1rem;margin-bottom:.8rem;border-bottom:1px solid var(--line2)}.ks-cls>summary>b{font:500 1.3rem Fraunces,serif}.ks-cls .ks-row{margin:.8rem 0}.ks-cls>.ks-tip{line-height:1.7}.ks-cls>details{border-top:1px solid var(--line2);padding-top:1rem;margin-top:1rem}.term-create{background:color-mix(in srgb,var(--ac) 5%,var(--card))}.term-create>summary{min-height:44px;font-size:.9rem;gap:.7rem}
  `;
  style.textContent += `
  :root{--brand:var(--ac);--brand-ink:var(--ac-ink,#fff)}html .btn.primary,html .kd-home .btn.primary,html .btn.primary:hover{background:var(--brand);border-color:var(--brand);color:var(--brand-ink)}.site-footer{display:flex;flex-wrap:wrap;align-items:center;gap:.65rem 1.2rem}.site-footer>a{font-size:.75rem}.powered-by{margin-left:auto;font-size:.65rem;color:var(--faint)}.powered-by a{text-decoration:none}.school-footer-name{font-weight:600;color:var(--fg)}
  html[data-school=true] header .bar{grid-template-columns:minmax(0,1fr) auto}html[data-school=true] header .brand{grid-column:1;grid-row:1;max-width:100%;white-space:normal;min-width:0;gap:.7rem;color:var(--fg)}html[data-school=true] .school-brand-name{font:600 1rem/1.25 Inter,sans-serif;overflow-wrap:anywhere;max-width:38ch}html[data-school=true] header .header-tools{grid-column:2}html[data-school=true] header nav#tabs.tabs{grid-column:1/-1;grid-row:2;border-top:1px solid var(--line2);padding-top:.65rem;justify-content:center}html[data-school=true] .school-brand-logo{width:38px;height:38px;object-fit:contain;border-radius:.65rem;background:var(--card);padding:2px;flex-shrink:0}.school-brand-monogram{display:grid;place-items:center;width:38px;height:38px;flex-shrink:0;border-radius:.75rem;background:var(--brand);color:var(--brand-ink);font:500 1.7rem Fraunces,serif}
  .ks-page .kd-hero.school-hero.cv-dots{background:radial-gradient(color-mix(in srgb,var(--org) 10%,transparent) 1px,transparent 1px) 0 0/16px 16px,var(--card)}.ks-page .kd-hero.school-hero.cv-grid{background:linear-gradient(color-mix(in srgb,var(--org) 6%,transparent) 1px,transparent 1px) 0 0/24px 24px,linear-gradient(90deg,color-mix(in srgb,var(--org) 6%,transparent) 1px,transparent 1px) 0 0/24px 24px,var(--card)}.ks-page .kd-hero.school-hero.cv-plain{background:var(--card)}
  @media(max-width:640px){html[data-school=true] header .bar{gap:.5rem .6rem}html[data-school=true] .school-brand-name{font-size:.8rem;max-width:28ch}html[data-school=true] .school-brand-logo,.school-brand-monogram{width:34px;height:34px}html[data-school=true] header nav#tabs.tabs{grid-column:auto;grid-row:auto;border-top:1px solid var(--line);padding:.35rem .5rem calc(.35rem + env(safe-area-inset-bottom));justify-content:normal}.powered-by{margin-left:0;flex-basis:100%}}
  `;
  style.textContent += `
  /* Header and bottom tabs can each occupy one or two rows. Leave the actual occupied
     space clear when scrolling to a field or showing the next action. */
  html{-webkit-text-size-adjust:100%;text-size-adjust:100%}
  :root[data-theme=dark]{color-scheme:dark}
  @media(prefers-color-scheme:dark){:root:not([data-theme=light]){color-scheme:dark}}
  /* Keep the native picker. WebKit may otherwise draw dark-theme labels on a white field. */
  #view :is(.gset,.gr-round-nav,.gr-hl,.vw-exercise-controls) select:not([multiple]){
    appearance:none;-webkit-appearance:none;padding-right:1.7rem;
    min-width:0;max-width:100%;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;
    background-image:linear-gradient(45deg,transparent 50%,currentColor 50%),linear-gradient(135deg,currentColor 50%,transparent 50%);
    background-position:right 14px center,right 9px center;background-size:5px 5px;background-repeat:no-repeat
  }
  #view .gr-toc{top:var(--dk-header,65px)}
  #view .gr-round-nav label,#view .gr-rows{grid-template-columns:minmax(0,1fr)}
  #view :is(.gr-feat>span,.gr-top>div,.gr-hero>*,.gr-acc .gr-gt,.gr-row,.vk-wg){min-width:0}
  #view :is(.gr-feat,.gr-gt,.gr-ct,.gr-cl .t,.gr-ch h1,.gr-ch h2,.gr-ch h3,.gr-ch h4,.vk-wg){overflow-wrap:anywhere;hyphens:auto}
  #view .gr-row .gr-card{padding-right:3.5rem}
  #view .gr-row.open .gr-card{border-bottom-left-radius:0;border-bottom-right-radius:0}
  .dictionary-daily a,.entry .hw,.entry .def,.wrow .hw,.flashcard .fhw,.topic-art b{
    min-width:0;overflow-wrap:anywhere;hyphens:auto
  }
  @media(max-width:640px){
    html{scroll-padding-bottom:calc(var(--dk-tabs,7rem) + .75rem)}
    body #toast,#view .grades{bottom:calc(var(--dk-tabs,7rem) + .5rem)}
    body #toast{max-width:calc(100% - 2rem);width:max-content;white-space:normal;overflow-wrap:anywhere}
    header .bar{padding-block:.45rem}
    header .header-tools #theme,header .header-tools #acct:is(.in,.signin){height:40px;min-width:40px}
    header .header-tools #theme{width:40px}
    .modal{grid-template-columns:minmax(0,1fr)}
    .modal .sheet{max-height:calc(100dvh - 2rem);overscroll-behavior:contain;overflow-wrap:anywhere}
    .modal .input,.kd-look .input,.ks-page .input,.gr-filter #grq{font-size:1rem;min-height:44px}
    #view :is(.gset,.gr-round-nav,.gr-hl,.vw-exercise-controls) select{font-size:1rem;min-height:44px}
    .gr-round-nav .btn{min-width:44px;min-height:44px}
    #view .vocab-chapter .vocab-title{font-size:clamp(2rem,9vw,3.45rem);overflow-wrap:anywhere}
    .modal .btn,.wordtop .btn,.kd-home-intro>.btn,.gr-toc a,.gr-tocbar .btn{min-height:44px}
    .entry .top .say,#view .gr-say{width:40px;height:40px}
    /* a finger needs about 40 px; the small marks in running text keep their size and only grow around it */
    .exsay{position:relative}.exsay::after{content:"";position:absolute;inset:-10px -13px}
    #view .gr-conj .gr-chip{min-height:40px;padding-inline:.9rem}
    #view .gr-msel{min-height:42px}
    .site-footer{row-gap:0}.site-footer>a{display:inline-block;padding:.6rem 0}
    #view .row.gr-top{padding:0;gap:.65rem;border-radius:0;overflow:visible}
    #view section.gr-top{padding:.4rem 0 1.25rem;gap:.85rem;margin-bottom:.65rem}
    #view .gr-topart{width:min(58vw,14rem)}
    #view .gr-top p.gr-eyebrow{font-size:.68rem;color:var(--mut);margin-bottom:.4rem}
    #view section.gr-top h1{font-size:clamp(2rem,9vw,2.65rem)}
    #view .gr-top .gr-stats{gap:.4rem;margin-top:.75rem}
    #view .gr-stat{padding:.35rem .5rem}
    #view .gr-filter{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:.25rem}
    #view .gr-filter input{grid-column:1/-1;width:100%;margin-top:.3rem}
    #view .gr-filter .gr-chip{min-height:44px;max-width:100%;overflow-wrap:anywhere;white-space:normal}
    #view .gr-filter [data-lv]{padding:.25rem 0}
  }
  /* iPhones and iPads zoom into a field with letters under 16 px, also sideways */
  @media(pointer:coarse){#view :is(#grq,.gset select,.gr-round-nav select,.gr-hl select,.vw-exercise-controls select,.cg-jump){font-size:1rem}}
  @media(min-width:480px) and (max-width:640px) and (max-height:430px){
    /* The seven member destinations normally occupy two rows on a phone. */
    html[data-audience=member] header nav#tabs.tabs{grid-template-columns:repeat(auto-fit,minmax(3.85rem,1fr))}
    html[data-audience=member] header nav#tabs.tabs a{font-size:clamp(.625rem,2vw,.72rem)}
  }
  @media(max-width:480px){
    .kd-home .kd-home-intro h1,.dictionary-home .hero h1,.play-hub .play-heading h1{
      font-size:clamp(2.25rem,10.8vw,2.9rem);line-height:1.09;text-wrap:balance
    }
    .kd-home .kd-home-art{max-width:min(68vw,16rem)}
    .discover-head{flex-direction:column;align-items:flex-start;gap:.2rem;margin-block:1.5rem .8rem}
    .entry .hw{font-size:clamp(1.5rem,7.5vw,2.1rem)}
    #view .gr-feat{display:grid;grid-template-columns:2.5rem auto minmax(0,1fr);gap:.5rem;padding:.9rem}
    #view .gr-feat .th{width:2.5rem}
    #view .gr-feat>span:not(.th){display:contents}
    #view .gr-feat :is(b,p){grid-column:1/-1;margin:0;overflow-wrap:anywhere}
    #view .gr-feat b{line-height:1.2}
    .gr-tocbar .spacer{display:none}
    #view .gr-tocbar{display:grid;grid-template-columns:repeat(2,minmax(0,1fr))}
    .gr-tocbar b{grid-column:1/-1}
    #view .gr-tocbar .btn{justify-content:center;padding-inline:.2rem;gap:.25rem;white-space:normal}
    #view .gr-row .gr-card{min-height:55px;padding:.8rem 3.15rem .8rem .5rem;gap:.4rem}
    #view .gr-row .gr-num{width:1.8rem;font-size:1.05rem}
    #view .gr-row .gr-exp{top:.45rem;right:.35rem;width:40px;height:40px}
    #view .gr-row .gr-ct small{white-space:normal;line-height:1.35;margin-top:.2rem}
    #view .gr-row .gr-ct small:empty{display:none}
    #view .gr-acc>summary{gap:.45rem;padding:.75rem .6rem}
    #view .gr-acc>summary .chev{margin-left:auto}
    #view .gr-acc>summary .gr-gt{font-size:1.05rem;line-height:1.3}
    #view .gr-acc>summary .gr-gl{flex-wrap:wrap;justify-content:flex-end}
    #view .gr-cl a{min-height:42px}
  }
  `;
  // Small screens, last word: one slim header, one slim row of links that makes room while reading, and nothing but the
  // lesson during a lesson.
  style.textContent += `
  .tab-more{display:none}
  @media(max-width:640px){
    html body>header{top:0;transition:top .22s}
    html header .bar{grid-template-columns:auto minmax(0,1fr) auto;gap:.6rem;padding-block:.35rem;min-height:54px}
    html header .header-tools,html[data-school=true] header .header-tools{grid-column:3;border-color:transparent;box-shadow:none;background:none;padding:0}
    html header .header-tools #theme{width:40px;height:40px}html header .header-tools #acct.in{height:40px}
    html #orgbrand{grid-column:2;grid-row:1;border:0;padding:0;justify-content:flex-end;white-space:nowrap;font-size:.75rem;overflow:hidden}
    html #orgbrand span{overflow:hidden;text-overflow:ellipsis;overflow-wrap:normal}html #orgbrand>.lic{display:none}
    html header nav#tabs.tabs,html[data-audience=member] header nav#tabs.tabs,html[data-school=true] header nav#tabs.tabs{
      grid-template-columns:repeat(5,minmax(0,1fr));gap:0;padding:.15rem .4rem calc(.15rem + env(safe-area-inset-bottom));
      background:var(--card);backdrop-filter:none;-webkit-backdrop-filter:none;transition:transform .22s,visibility .22s}
    html header nav#tabs.tabs :is(a,button){min-height:48px;padding:.3rem .1rem;gap:.15rem;font-size:.6875rem;line-height:1.1;border-radius:.7rem}
    html header nav#tabs.tabs :is(a,button) .lic{width:21px;height:21px;font-size:21px}
    html[data-audience=visitor] header nav#tabs.tabs{grid-template-columns:repeat(3,minmax(0,1fr))}
    html[data-audience=member] .tab-more{display:flex;flex-direction:column;align-items:center;justify-content:center;border:0;background:none;color:var(--mut);font-family:inherit;font-weight:600;cursor:pointer}
    html[data-audience=member] .tab-more.on{color:var(--ac)}
    html[data-audience=member] nav#tabs.tabs a:is([data-t=lists],[data-t=decks],[data-t=play]){order:-1;display:none}
    html[data-audience=member] nav#tabs.tabs.more a:is([data-t=lists],[data-t=decks],[data-t=play]):not([hidden]){display:flex}
    html[data-audience=member] nav#tabs.tabs.more a[data-t=lists]{grid-column:1/3}
    html[data-audience=member] nav#tabs.tabs a[data-t=start]{grid-column:1}
    html.tabs-away body>header{top:-9rem}
    html.tabs-away header nav#tabs.tabs:not(:focus-within),html:has(:is(input:not([type=checkbox],[type=radio],[type=range],[type=button]),textarea,select):focus) header nav#tabs.tabs{transform:translateY(105%);visibility:hidden}
    html.tabs-away{--dk-header:0px!important;--dk-tabs:0px!important}
    html .site-footer,html[data-audience] .site-footer{padding-bottom:calc(4.6rem + env(safe-area-inset-bottom))}
    #main .wrap,header .wrap{padding-inline:1rem}
    #main{padding-top:.9rem}
    #view .ks-page .kd-hero .row,.ks-page .kd-hero .row{grid-template-columns:repeat(2,minmax(0,1fr))}
    .ks-page .kd-hero .row>:first-child:nth-last-child(odd){grid-column:1/-1}
    .ks-page .kd-hero .row:empty{display:none}.ks-page .kd-hero .btn{min-height:44px;padding-inline:.6rem;text-decoration:none}
    #view .gr-top:not(.row){display:block;padding:0;margin-bottom:.6rem}#view .gr-top h1{font-size:2rem;margin:.1rem 0 .3rem}#view .gr-topart,#view .gr-top .gr-eyebrow{display:none}
    #view .gr-top p{font-size:.95rem;margin:.2rem 0 .6rem}
  }
  /* A lesson fills the window under the site header, whatever its height. The page around it never scrolls: it used to
     push the lesson's own bar under the header. */
  html:has(#view>.gr-liv-frame) .site-footer{display:none}
  html body:has(#view>.gr-liv-frame){display:flex;flex-direction:column;height:100vh;height:100dvh;min-height:0;overflow:hidden}
  html body:has(#view>.gr-liv-frame)>main{flex:1 1 0;min-height:0;width:100%;max-width:none;padding:0}
  html body:has(#view>.gr-liv-frame) #view{height:100%}
  html #view>.gr-liv-frame{height:100%;min-height:0}
  @media(max-width:1100px),(max-height:500px){
    html:has(#view>.gr-liv-frame) :is(body>header,.site-footer){display:none}
    html:has(#view>.gr-liv-frame){--dk-header:0px!important;--dk-tabs:0px!important}
  }
  @media(max-width:640px){
    #view :is(.gr-row .gr-ct small,.gr-lv,.gr-eyebrow,.gr-stat,.gr-uen,.gr-row th,table th,p>small,.topic-art small,.cc,.src,.eyebrow,.kd-eye,.tag,.tile-meta,.play-eyebrow,.vk-more>span,.wm-heading>span,.wmleg span,.wm-about,.wm-about summary,.pos,.sn,.imgai,.imgnext,figcaption a,.btn,.dictionary-foot summary,.dictionary-extra summary){font-size:max(.75rem,12px)}
    #view .btn{font-size:.85rem}
    #view .kd-lvtabs a{min-height:42px;padding-inline:.9rem}#view .dashboard-extra>summary{min-height:44px;display:flex;align-items:center}
  }
  @media(max-width:350px){html header nav#tabs.tabs :is(a,button){font-size:.6rem;letter-spacing:-.01em}}
  @media(max-width:640px) and (prefers-reduced-motion:reduce){html body>header,html header nav#tabs.tabs{transition:none!important}}
  `;
  document.head.appendChild(style);
  if (window.ResizeObserver) {
    const header = document.querySelector('body > header'), tabs = document.getElementById('tabs');
    const bars = new ResizeObserver(entries => {
      for (const {target, borderBoxSize} of entries) {
        const pinned = ['sticky', 'fixed'].includes(getComputedStyle(target).position);
        const height = borderBoxSize?.[0]?.blockSize ?? target.offsetHeight;
        document.documentElement.style.setProperty(target === tabs ? '--dk-tabs' : '--dk-header',
          (pinned ? Math.ceil(height) : 0) + 'px');
      }
    });
    if (header) bars.observe(header, {box:'border-box'});
    if (tabs) bars.observe(tabs, {box:'border-box'});
  }
  // The bars slide away while someone reads downwards and come back with the first movement up.
  const root = document.documentElement;
  let last = 0, turn = 0;
  const bars = away => root.classList.toggle('tabs-away', away);
  addEventListener('scroll', () => {
    const y = Math.max(0, scrollY), down = y > last;
    if (down !== (last > turn)) turn = last;   // where the finger changed direction
    last = y;
    if (y < 60) bars(false);
    else if (down && y - turn > 24) { bars(true); document.getElementById('tabs')?.classList.remove('more'); }
    else if (!down && turn - y > 24) bars(false);
  }, {passive: true});
  addEventListener('hashchange', () => { last = turn = 0; bars(false); });
})();
