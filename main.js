(() => {
  const $ = s => document.querySelector(s);

  // Header rule once the page scrolls
  const top = $('.top');
  const onScroll = () => top && top.classList.toggle('scrolled', scrollY > 8);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  // Singapore time in the footer
  const clock = $('#clock');
  if (clock) {
    const fmt = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Singapore', hour: '2-digit', minute: '2-digit' });
    const tick = () => { clock.textContent = fmt.format(new Date()); };
    tick(); setInterval(tick, 20000);
  }

  // Copy email
  const copy = $('#copy'), email = $('#email'), msg = $('#copy-msg');
  if (copy && email) copy.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(email.textContent.trim()); msg.textContent = 'Copied'; }
    catch { msg.textContent = 'Select the address and copy it'; }
    setTimeout(() => { msg.textContent = ''; }, 2400);
  });

  // Highlight the nav link of the section in view
  const links = [...document.querySelectorAll('.nav a[href^="#"]')];
  const targets = links.map(a => document.querySelector(a.getAttribute('href'))).filter(Boolean);
  if ('IntersectionObserver' in window && targets.length) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (!e.isIntersecting) return;
        links.forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id));
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    targets.forEach(t => io.observe(t));
  }
})();
