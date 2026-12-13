// Figgie belief demo: an exact port of the level-1 posterior from
// github.com/PranavGupta184/bayesian-trading-agents (src/btagents/beliefs/figgie_exact.py).
// 40 cards: one 12-card suit, two 10-card suits, one 8-card suit. The goal suit is the
// same colour as the 12-card suit. With a uniform prior over the 12 layouts,
// P(layout | hand) ∝ ∏ C(n_s, h_s).
(function (global) {
  'use strict';
  const SUITS = ['spades', 'clubs', 'hearts', 'diamonds'];
  const SYMBOL = { spades: '♠', clubs: '♣', hearts: '♥', diamonds: '♦' };
  const PARTNER = { spades: 'clubs', clubs: 'spades', hearts: 'diamonds', diamonds: 'hearts' };

  const comb = (n, k) => {
    if (k < 0 || k > n) return 0;
    let r = 1;
    for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i;
    return Math.round(r);
  };

  const LAYOUTS = [];
  for (const twelve of SUITS) for (const eight of SUITS) {
    if (eight === twelve) continue;
    const counts = {};
    SUITS.forEach(s => { counts[s] = s === twelve ? 12 : s === eight ? 8 : 10; });
    LAYOUTS.push({ twelve, eight, counts, goal: PARTNER[twelve] });
  }

  function goalProbabilities(hand) {
    const probs = { spades: 0, clubs: 0, hearts: 0, diamonds: 0 };
    let total = 0;
    const w = LAYOUTS.map(L => SUITS.reduce((p, s) => p * comb(L.counts[s], hand[s] || 0), 1));
    w.forEach(x => { total += x; });
    LAYOUTS.forEach((L, i) => { probs[L.goal] += w[i] / total; });
    return probs;
  }

  function deal(rand = Math.random) {
    const layout = LAYOUTS[Math.floor(rand() * LAYOUTS.length)];
    const deck = [];
    SUITS.forEach(s => { for (let i = 0; i < layout.counts[s]; i++) deck.push(s); });
    const hand = { spades: 0, clubs: 0, hearts: 0, diamonds: 0 };
    for (let i = 0; i < 10; i++) { // partial Fisher–Yates: the first 10 cards are a uniform draw
      const j = i + Math.floor(rand() * (deck.length - i));
      [deck[i], deck[j]] = [deck[j], deck[i]];
      hand[deck[i]]++;
    }
    return { layout, hand };
  }

  const argmax = probs => SUITS.reduce((a, s) => (probs[s] > probs[a] ? s : a), SUITS[0]);

  function simulate(n, rand = Math.random) {
    let hits = 0, brier = 0;
    for (let i = 0; i < n; i++) {
      const { layout, hand } = deal(rand);
      const p = goalProbabilities(hand);
      if (argmax(p) === layout.goal) hits++;
      SUITS.forEach(s => { const y = s === layout.goal ? 1 : 0; brier += (p[s] - y) ** 2; });
    }
    return { n, hitRate: hits / n, brier: brier / (4 * n) };
  }

  const api = { SUITS, SYMBOL, PARTNER, LAYOUTS, comb, goalProbabilities, deal, argmax, simulate };
  if (typeof module !== 'undefined' && module.exports) { module.exports = api; return; }
  global.Figgie = api;

  // ---------- UI ----------
  const pct = x => (x * 100).toFixed(1) + '%';
  const nf = new Intl.NumberFormat('en-US');

  const calm = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const frame = fn => (typeof requestAnimationFrame === 'function' ? requestAnimationFrame(fn) : setTimeout(() => fn(Date.now()), 16));

  function mount(root) {
    const rows = {};
    root.querySelectorAll('[data-suit]').forEach(r => {
      rows[r.dataset.suit] = { row: r, pips: r.querySelector('.fg-pips'), n: r.querySelector('.fg-n'), bar: r.querySelector('.fg-bar i'), p: r.querySelector('.fg-p'), shown: 0 };
    });
    const out = root.querySelector('.fg-out');
    const btnDeal = root.querySelector('[data-act="deal"]');
    const btnReveal = root.querySelector('[data-act="reveal"]');
    const btnSim = root.querySelector('[data-act="sim"]');
    const head = root.querySelector('.fg-head');
    const score = document.createElement('span');
    score.className = 'fg-score'; score.hidden = true;
    head && head.insertBefore(score, head.querySelector('.fg-live'));
    const prog = document.createElement('div');
    prog.className = 'fg-prog'; prog.setAttribute('aria-hidden', 'true'); prog.innerHTML = '<i></i>';
    out.after(prog);
    let state = null, dealt = 0, right = 0, checked = 0, first = true;

    // Percentages count from their old value to the new one
    function tween(r, to) {
      const from = r.shown, t0 = performance.now();
      r.shown = to;
      if (calm || first) { r.p.textContent = pct(to); return; }
      const step = now => {
        const t = Math.min(1, (now - t0) / 550), e = 1 - Math.pow(1 - t, 3);
        r.p.textContent = pct(from + (to - from) * e);
        if (t < 1 && r.shown === to) frame(step);
      };
      frame(step);
    }

    function render() {
      const { hand } = state;
      const p = goalProbabilities(hand), top = argmax(p);
      let card = 0;
      SUITS.forEach(s => {
        const r = rows[s];
        let html = '';
        for (let k = 0; k < hand[s]; k++) html += `<b class="new" style="--i:${card++}"></b>`;
        r.pips.innerHTML = html;
        r.n.textContent = hand[s];
        r.bar.style.setProperty('--w', (p[s] * 100).toFixed(2) + '%');
        tween(r, p[s]);
        r.row.classList.toggle('best', s === top);
        r.row.classList.remove('goal', 'twelve');
      });
      first = false;
      state.top = top; state.revealed = false;
      btnReveal.disabled = false;
      const tied = SUITS.filter(s => s !== top && Math.abs(p[s] - p[top]) < 1e-12);
      const tie = tied.length ? ` (tied with ${tied.map(s => SYMBOL[s] + ' ' + s).join(' and ')})` : '';
      out.textContent = `Best guess: ${SYMBOL[top]} ${top}, at ${pct(p[top])}${tie}. A blind guess would be 25%.`;
    }

    function newDeal() { state = deal(); dealt++; render(); }

    btnDeal.addEventListener('click', newDeal);
    btnReveal.addEventListener('click', () => {
      if (!state || state.revealed) return;
      state.revealed = true; btnReveal.disabled = true;
      const { layout } = state;
      rows[layout.goal].row.classList.add('goal');
      rows[layout.twelve].row.classList.add('twelve');
      const ok = state.top === layout.goal; if (ok) right++;
      checked++;
      score.hidden = false;
      score.innerHTML = `Best guess right <b>${right} of ${checked}</b>`;
      out.textContent = `${SYMBOL[layout.twelve]} ${layout.twelve} had 12 cards, so the goal suit was ${SYMBOL[layout.goal]} ${layout.goal}. ` +
        (ok ? 'The best guess was right.' : 'The best guess was wrong this time.') +
        ` Your score so far: ${right} of ${checked}.`;
    });

    // Run the simulation in slices so the hit rate can be watched settling towards its true value
    btnSim.addEventListener('click', () => {
      const N = 100000, SLICE = calm ? N : 5000;
      btnSim.disabled = true; prog.classList.add('on'); prog.style.setProperty('--f', 0);
      let done = 0, hits = 0, brier = 0, ms = 0;
      const run = () => {
        const t0 = performance.now(), n = Math.min(SLICE, N - done);
        const r = simulate(n);
        ms += performance.now() - t0;
        hits += r.hitRate * n; brier += r.brier * n; done += n;
        prog.style.setProperty('--f', done / N);
        if (done < N) {
          out.textContent = `Dealt ${nf.format(done)} of ${nf.format(N)} hands. The best guess has been right ${pct(hits / done)} of the time so far.`;
          setTimeout(run, 45);
        } else {
          out.textContent = `Across ${nf.format(N)} random deals, the best guess was the goal suit ${pct(hits / N)} of the time, against 25% for a blind guess. Brier score ${(brier / N).toFixed(4)}. The maths took ${Math.round(ms)} ms in your browser.`;
          btnSim.disabled = false;
          setTimeout(() => prog.classList.remove('on'), 900);
        }
      };
      setTimeout(run, 30);
    });
    newDeal();
  }

  const boot = () => document.querySelectorAll('.fg').forEach(mount);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})(typeof window !== 'undefined' ? window : globalThis);
