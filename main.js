(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const ROOT = new URL('.', document.currentScript.src).href;
  const EMAIL = 'guptapranav404@gmail.com';
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const ease = t => 1 - Math.pow(1 - t, 3);

  // ---------- Toast ----------
  const toast = document.createElement('div');
  toast.className = 'toast'; toast.setAttribute('role', 'status');
  document.body.append(toast);
  let toastTimer;
  const say = text => {
    toast.textContent = text; toast.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => toast.classList.remove('show'), 2200);
  };
  const copyText = async (text, done) => {
    try { await navigator.clipboard.writeText(text); say(done); }
    catch { say('Select the text and copy it'); }
  };

  // ---------- Header: shadow, reading progress ----------
  const top = $('.top');
  const onScroll = () => {
    if (!top) return;
    top.classList.toggle('scrolled', scrollY > 8);
    const max = document.documentElement.scrollHeight - innerHeight;
    top.style.setProperty('--p', max > 0 ? Math.min(1, scrollY / max).toFixed(4) : 0);
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  // ---------- Nav: sliding marker under the section in view ----------
  const nav = $('.nav');
  const links = $$('.nav a[href^="#"]');
  if (nav && links.length && 'IntersectionObserver' in window) {
    const ink = document.createElement('span');
    ink.className = 'nav-ink'; ink.setAttribute('aria-hidden', 'true');
    nav.append(ink);
    let current = null;
    const place = () => {
      if (!current || getComputedStyle(current).display === 'none') { ink.style.opacity = 0; return; }
      ink.style.opacity = 1;
      ink.style.width = current.offsetWidth - 22 + 'px';
      ink.style.transform = `translate(${current.offsetLeft + 11}px, ${current.offsetTop + current.offsetHeight - 2}px)`;
    };
    const targets = links.map(a => $(a.getAttribute('href'))).filter(Boolean);
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (!e.isIntersecting) return;
        current = links.find(a => a.getAttribute('href') === '#' + e.target.id) || null;
        links.forEach(a => a.classList.toggle('on', a === current));
        place();
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    targets.forEach(t => io.observe(t));
    // Clear the marker at the very top of the page
    addEventListener('scroll', () => { if (scrollY < 120 && current) { current = null; links.forEach(a => a.classList.remove('on')); place(); } }, { passive: true });
    addEventListener('resize', place);
    document.fonts && document.fonts.ready.then(place);
  }

  // ---------- Footer clock ----------
  const clock = $('#clock');
  if (clock) {
    const fmt = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Singapore', hour: '2-digit', minute: '2-digit' });
    const tick = () => { clock.textContent = fmt.format(new Date()); };
    tick(); setInterval(tick, 20000);
  }

  // ---------- Copy email ----------
  const copy = $('#copy');
  if (copy) copy.addEventListener('click', async () => {
    await copyText(EMAIL, 'Email address copied');
    copy.textContent = 'Copied'; copy.classList.add('done');
    setTimeout(() => { copy.textContent = 'Copy'; copy.classList.remove('done'); }, 2200);
  });

  // ---------- Copy buttons on code blocks ----------
  $$('.prose pre').forEach(pre => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'pre-copy'; b.textContent = 'Copy';
    b.addEventListener('click', async () => {
      await copyText(pre.innerText.replace(/\s*Copy(ied)?$/, '').trim(), 'Commands copied');
      b.textContent = 'Copied'; setTimeout(() => { b.textContent = 'Copy'; }, 2000);
    });
    pre.classList.add('has-copy'); pre.append(b);
  });

  // ---------- Scroll reveals ----------
  const REVEAL = '.sec-h, .feature-head, .fg, .res, .findings li, .rows .row, .record > div, .contact > *, .prose > *, .plates > .plate';
  const items = $$(REVEAL).filter(el => !el.closest('.plates') || el.matches('.plate'));
  const show = el => el.classList.add('in');
  if (calm || !('IntersectionObserver' in window)) items.forEach(show);
  else {
    const io = new IntersectionObserver(entries => {
      const now = entries.filter(e => e.isIntersecting).map(e => e.target);
      now.forEach((el, i) => { el.style.setProperty('--d', Math.min(i, 6) * 70 + 'ms'); show(el); io.unobserve(el); });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    items.forEach(el => io.observe(el));
  }

  // ---------- Results: bars grow, numbers count up ----------
  $$('.res').forEach(fig => {
    const cells = $$('.res-table tbody td:nth-child(3)', fig);
    const finals = cells.map(td => td.textContent);
    if (calm) return;
    const run = () => {
      cells.forEach((td, i) => {
        const raw = finals[i], neg = raw.includes('−'), v = parseFloat(raw.replace(/[^\d.]/g, ''));
        const sign = neg ? '−' : '+', t0 = performance.now() + 200 + i * 90;
        const step = now => {
          const t = Math.max(0, Math.min(1, (now - t0) / 1100));
          td.textContent = sign + (v * ease(t)).toFixed(2);
          if (t < 1) requestAnimationFrame(step); else td.textContent = raw;
        };
        requestAnimationFrame(step);
      });
    };
    const mo = new MutationObserver(() => { if (fig.classList.contains('in')) { mo.disconnect(); run(); } });
    if (fig.classList.contains('in')) run(); else mo.observe(fig, { attributes: true, attributeFilter: ['class'] });
  });

  // ---------- Pointer light: hero and the finding cards ----------
  if (finePointer && !calm) {
    const follow = (el, cls) => {
      let raf = 0, x = 0, y = 0;
      el.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect(); x = e.clientX - r.left; y = e.clientY - r.top;
        if (!raf) raf = requestAnimationFrame(() => { el.style.setProperty('--mx', x + 'px'); el.style.setProperty('--my', y + 'px'); raf = 0; });
        el.classList.add(cls);
      });
      el.addEventListener('pointerleave', () => el.classList.remove(cls));
    };
    $$('.hero').forEach(h => follow(h, 'lit'));
    $$('.findings li').forEach(li => follow(li, 'lit'));
  }

  // ---------- Live terminal in the hero ----------
  const term = $('.term pre');
  if (term && !calm) liveTerminal(term);

  function liveTerminal(pre) {
    const SUITS = [['spades', '♠'], ['clubs', '♣'], ['hearts', '♥'], ['diamonds', '♦']];
    const RED = { hearts: 1, diamonds: 1 };
    const S = {
      tick: 4, cash: 285,
      book: {
        spades: { hold: 2, bid: null, ask: [33, 'Bot 2'] },
        clubs: { hold: 2, bid: null, ask: [26, 'Bot 2'] },
        hearts: { hold: 3, bid: [1, 'Bot 1'], ask: [22, 'Bot 1'] },
        diamonds: { hold: 4, bid: null, ask: [14, 'Bot 3'] },
      },
    };
    let log = '', typed = '', flash = {};
    const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
    const pick = arr => arr[Math.floor(Math.random() * arr.length)];
    const sym = s => SUITS.find(x => x[0] === s)[1];

    const quote = (q, key, w) => {
      if (!q) return '—' + ' '.repeat(Math.max(0, w - 1));
      const text = `$${q[0]} ${q[1]}`;
      const who = q[1] === 'You' ? '<span class="g">You</span>' : q[1];
      const fl = flash[key] ? ' fl-' + flash[key] : '';
      return `<span class="b${fl}">$${q[0]}</span> ${who}` + ' '.repeat(Math.max(0, w - text.length));
    };
    const lines = () => {
      const out = [
        `<span class="k">── Tick ${S.tick}/200 ── cash</span> <span class="g${flash.cash ? ' fl-' + flash.cash : ''}">$${S.cash}</span> <span class="k">──</span>`,
        `<span class="k">  suit        hold  best bid    best ask</span>`,
      ];
      SUITS.forEach(([s, y]) => {
        const b = S.book[s], name = `${y} ${s}`;
        const hold = `<span${flash[s + '.hold'] ? ' class="fl-' + flash[s + '.hold'] + '"' : ''}>${String(b.hold).padStart(4)}</span>`;
        out.push(`  ${RED[s] ? `<span class="r">${name}</span>` : name}${' '.repeat(12 - name.length)}${hold}  ${quote(b.bid, s + '.bid', 12)}${quote(b.ask, s + '.ask', 0)}`);
      });
      out.push(log || ' ');
      out.push(`<span class="g">&gt;</span> ${typed}<span class="c"></span>`);
      return out;
    };
    const render = (n = 8) => { pre.innerHTML = lines().slice(0, n).join('\n') + '\n '.repeat(8 - n); flash = {}; };

    // Pause while the terminal is off screen or the tab is hidden
    let visible = true, onScreen = true, wake = null;
    const active = () => visible && onScreen;
    const gate = () => active() ? Promise.resolve() : new Promise(r => { wake = r; });
    const nudge = () => { if (active() && wake) { wake(); wake = null; } };
    document.addEventListener('visibilitychange', () => { visible = !document.hidden; nudge(); });
    new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; nudge(); }).observe(pre);
    const wait = ms => sleep(ms).then(gate);

    const advance = () => { S.tick = S.tick >= 200 ? 1 : S.tick + 1; };

    function botMove() {
      advance();
      const mine = SUITS.map(x => x[0]).filter(s => (S.book[s].bid || [])[1] === 'You' || (S.book[s].ask || [])[1] === 'You');
      if (mine.length && Math.random() < 0.45) { // a bot trades against your quote
        const s = pick(mine), b = S.book[s], bot = 'Bot ' + rnd(1, 3);
        if (b.bid && b.bid[1] === 'You' && S.cash >= b.bid[0]) {
          const px = b.bid[0]; b.hold++; S.cash -= px; b.bid = null;
          flash[s + '.hold'] = 'up'; flash.cash = 'dn';
          log = `<span class="k">${bot} sold you ${sym(s)} at $${px}</span>`;
        } else if (b.ask && b.ask[1] === 'You' && b.hold > 0) {
          const px = b.ask[0]; b.hold--; S.cash += px; b.ask = [px + rnd(2, 5), bot];
          flash[s + '.hold'] = 'dn'; flash.cash = 'up';
          log = `<span class="k">${bot} bought ${sym(s)} from you at $${px}</span>`;
        }
        return render();
      }
      const s = pick(SUITS)[0], b = S.book[s];
      const bot = 'Bot ' + rnd(1, 3);
      if (Math.random() < 0.5 && b.ask && b.ask[1] !== 'You') {
        const floor = b.bid ? b.bid[0] + 1 : 4;
        const px = Math.max(floor, b.ask[0] + pick([-3, -2, -1, 1, 2]));
        flash[s + '.ask'] = px > b.ask[0] ? 'up' : 'dn'; b.ask = [px, bot];
      } else if (!b.bid || b.bid[1] !== 'You') {
        const cap = b.ask ? b.ask[0] - 1 : 40;
        const base = b.bid ? b.bid[0] : Math.max(1, cap - rnd(8, 14));
        const px = Math.max(1, Math.min(cap, base + pick([-2, -1, 1, 2, 3])));
        flash[s + '.bid'] = !b.bid || px >= b.bid[0] ? 'up' : 'dn'; b.bid = [px, bot];
      }
      render();
    }

    function nextCommand() {
      const names = SUITS.map(x => x[0]);
      const kind = pick(['bid', 'bid', 'take', 'offer']);
      if (kind === 'take') {
        const s = pick(names.filter(n => S.book[n].ask && S.book[n].ask[1] !== 'You' && S.book[n].ask[0] <= S.cash) || names);
        if (s) return { cmd: `buy ${s} ${S.book[s].ask[0]}`, run: () => {
          const b = S.book[s], [px, who] = b.ask; b.hold++; S.cash -= px; b.ask = [px + rnd(1, 4), who];
          flash[s + '.hold'] = 'up'; flash.cash = 'dn'; flash[s + '.ask'] = 'up';
          return `bought from ${who}`;
        } };
      }
      if (kind === 'offer') {
        const s = pick(names.filter(n => S.book[n].hold > 0 && S.book[n].ask));
        if (s) {
          const b = S.book[s], px = Math.max((b.bid ? b.bid[0] : 0) + 1, b.ask[0] - 1);
          return { cmd: `sell ${s} ${px}`, run: () => { b.ask = [px, 'You']; flash[s + '.ask'] = 'dn'; return 'offer posted'; } };
        }
      }
      const s = pick(names), b = S.book[s];
      const cap = b.ask ? b.ask[0] - 1 : 30;
      const px = Math.max(1, Math.min(cap, (b.bid ? b.bid[0] : cap - rnd(8, 12)) + rnd(1, 3)));
      return { cmd: `buy ${s} ${px}`, run: () => { b.bid = [px, 'You']; flash[s + '.bid'] = 'up'; return 'bid posted'; } };
    }

    async function typeOut(text) {
      for (const ch of text) { typed += ch; render(); await wait(55 + Math.random() * 70); }
    }

    (async () => {
      for (let n = 1; n <= 8; n++) { render(n); await sleep(70); }
      await wait(900);
      // The first command matches the screenshot in the README
      await typeOut('buy hearts 9'); await wait(380);
      S.book.hearts.bid = [9, 'You']; flash['hearts.bid'] = 'up'; advance();
      log = `<span class="g">&gt;</span> buy hearts 9   <span class="k">bid posted</span>`; typed = ''; render();
      for (;;) {
        for (let i = rnd(2, 3); i > 0; i--) { await wait(rnd(1100, 1700)); botMove(); }
        await wait(700);
        const c = nextCommand();
        await typeOut(c.cmd); await wait(380);
        advance();
        const result = c.run();
        log = `<span class="g">&gt;</span> ${c.cmd}${' '.repeat(Math.max(2, 18 - c.cmd.length))}<span class="k">${result}</span>`;
        typed = ''; render();
      }
    })();
  }

  // ---------- Command menu (Ctrl K / ⌘K) ----------
  const isMac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
  const onHome = !!$('#work');
  const fg = $('.fg');
  const cmds = [];
  $$('main section[id]').forEach(sec => {
    const h = $('h1, h2', sec); if (!h) return;
    cmds.push({ group: 'On this page', label: h.textContent.trim(), hint: 'Jump', run: () => go('#' + sec.id) });
  });
  if (fg) cmds.push({ group: 'Actions', label: 'Deal a Figgie hand', hint: 'Demo', keys: 'figgie demo cards play', run: () => {
    go(fg); setTimeout(() => $('[data-act="deal"]', fg).click(), calm ? 0 : 450);
  } });
  cmds.push({ group: 'Actions', label: 'Copy email address', hint: EMAIL, keys: 'contact mail', run: () => copyText(EMAIL, 'Email address copied') });
  if (!onHome) cmds.push({ group: 'Pages', label: 'Home', hint: 'Pranav Gupta', run: () => { location.href = ROOT; } });
  if (!/bayesian-trading-agents/.test(location.pathname)) cmds.push({ group: 'Pages', label: 'Bayesian trading agents', hint: 'Case study', keys: 'figgie project', run: () => { location.href = ROOT + 'projects/bayesian-trading-agents/'; } });
  cmds.push(
    { group: 'Pages', label: 'Resume', hint: 'PDF', keys: 'cv', run: () => open(ROOT + 'resume.pdf', '_blank', 'noopener') },
    { group: 'Links', label: 'GitHub', hint: 'PranavGupta184', keys: 'code source', run: () => { location.href = 'https://github.com/PranavGupta184'; } },
    { group: 'Links', label: 'LinkedIn', hint: 'pranavgupta184', run: () => { location.href = 'https://www.linkedin.com/in/pranavgupta184'; } },
    { group: 'Links', label: 'Figgie agents source code', hint: 'GitHub', keys: 'repository repo', run: () => { location.href = 'https://github.com/PranavGupta184/bayesian-trading-agents'; } },
    { group: 'Links', label: 'Send an email', hint: 'Opens your mail app', keys: 'contact', run: () => { location.href = 'mailto:' + EMAIL; } },
  );

  function go(target) {
    const el = typeof target === 'string' ? $(target) : target;
    if (!el) return;
    el.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' });
    if (typeof target === 'string') history.replaceState(null, '', target);
  }

  if (nav) {
    const btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'kbar-btn';
    btn.setAttribute('aria-haspopup', 'dialog');
    btn.innerHTML = `<span>Jump to</span><kbd>${isMac ? '⌘' : 'Ctrl'} K</kbd>`;
    const resume = $('.btn', nav);
    nav.insertBefore(btn, resume || null);

    const dlg = document.createElement('dialog');
    dlg.className = 'kbar'; dlg.setAttribute('aria-label', 'Jump to a section or run an action');
    dlg.innerHTML = `<div class="kbar-box">
      <input class="kbar-in" type="text" placeholder="Search sections, pages and actions" autocomplete="off" spellcheck="false"
        role="combobox" aria-expanded="true" aria-controls="kbar-list" aria-autocomplete="list" aria-label="Search">
      <ul class="kbar-list" id="kbar-list" role="listbox"></ul>
      <p class="kbar-foot"><span><kbd>↑</kbd><kbd>↓</kbd> move</span><span><kbd>Enter</kbd> choose</span><span><kbd>Esc</kbd> close</span></p>
    </div>`;
    document.body.append(dlg);
    const input = $('.kbar-in', dlg), list = $('.kbar-list', dlg);
    let shown = [], sel = 0;

    const draw = () => {
      const q = input.value.trim().toLowerCase();
      shown = cmds.filter(c => !q || (c.label + ' ' + c.group + ' ' + (c.keys || '') + ' ' + c.hint).toLowerCase().includes(q));
      sel = Math.min(sel, Math.max(0, shown.length - 1));
      let html = '', last = '';
      shown.forEach((c, i) => {
        if (c.group !== last) { html += `<li class="kbar-group" role="presentation">${c.group}</li>`; last = c.group; }
        html += `<li role="option" id="kb-${i}" data-i="${i}" aria-selected="${i === sel}"><span>${c.label}</span><small>${c.hint}</small></li>`;
      });
      list.innerHTML = html || '<li class="kbar-empty" role="presentation">Nothing matches. Try “demo”, “results” or “email”.</li>';
      input.setAttribute('aria-activedescendant', shown.length ? 'kb-' + sel : '');
      const on = $(`[data-i="${sel}"]`, list); on && on.scrollIntoView({ block: 'nearest' });
    };
    const openMenu = () => {
      if (dlg.open) return;
      input.value = ''; sel = 0; draw();
      dlg.showModal(); input.focus();
    };
    const choose = i => { const c = shown[i]; if (!c) return; dlg.close(); c.run(); };

    btn.addEventListener('click', openMenu);
    addEventListener('keydown', e => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); dlg.open ? dlg.close() : openMenu(); }
    });
    input.addEventListener('input', () => { sel = 0; draw(); });
    input.addEventListener('keydown', e => {
      if (e.key === 'ArrowDown') { e.preventDefault(); sel = (sel + 1) % Math.max(1, shown.length); draw(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); sel = (sel - 1 + shown.length) % Math.max(1, shown.length); draw(); }
      else if (e.key === 'Enter') { e.preventDefault(); choose(sel); }
    });
    list.addEventListener('pointermove', e => {
      const li = e.target.closest('[data-i]'); if (!li || +li.dataset.i === sel) return;
      sel = +li.dataset.i; $$('[role="option"]', list).forEach(o => o.setAttribute('aria-selected', o === li)); input.setAttribute('aria-activedescendant', li.id);
    });
    list.addEventListener('click', e => { const li = e.target.closest('[data-i]'); if (li) choose(+li.dataset.i); });
    dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
  }

  // ---------- Enlarge figures on the case study ----------
  const plates = $$('.plate img');
  if (plates.length) {
    const box = document.createElement('dialog');
    box.className = 'zoom'; box.setAttribute('aria-label', 'Enlarged figure');
    box.innerHTML = '<button type="button" class="zoom-x">Close</button><img alt=""><p></p>';
    document.body.append(box);
    const big = $('img', box), cap = $('p', box);
    plates.forEach(img => {
      img.tabIndex = 0; img.setAttribute('role', 'button');
      img.setAttribute('aria-label', 'Enlarge figure: ' + img.alt);
      const openIt = () => {
        big.src = img.currentSrc || img.src; big.alt = img.alt;
        cap.textContent = (img.closest('figure').querySelector('figcaption') || {}).textContent || '';
        box.showModal();
      };
      img.addEventListener('click', openIt);
      img.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openIt(); } });
    });
    box.addEventListener('click', e => { if (e.target === box || e.target.closest('.zoom-x')) box.close(); });
  }
})();
