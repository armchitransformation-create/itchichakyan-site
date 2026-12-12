// itchichakyan.com: the Copy buttons for the email address, and the old one-page anchors sent to their new pages.
(() => {
  const old = { services: '/services/', process: '/process/', questions: '/process/', contact: '/contact/' };
  const h = location.hash.slice(1);
  if (location.pathname === '/' && old[h] && !document.getElementById(h + '-h')) location.replace(old[h]);

  document.querySelectorAll('[data-copy]').forEach(btn => {
    const label = btn.querySelector('[data-copy-label]');
    const was = label ? label.textContent : '';
    const status = btn.closest('section, footer')?.querySelector('[data-copy-status]');
    btn.addEventListener('click', async () => {
      const text = btn.dataset.copy;
      let ok = false;
      try { await navigator.clipboard.writeText(text); ok = true; } catch (e) {
        const t = document.createElement('textarea'); t.value = text; t.setAttribute('readonly', '');
        t.style.position = 'fixed'; t.style.opacity = '0'; document.body.append(t); t.select();
        try { ok = document.execCommand('copy'); } catch (e2) { ok = false; }
        t.remove();
      }
      if (label) label.textContent = ok ? 'Copied' : text;
      if (status) status.textContent = ok ? 'The address is copied.' : 'Copying is blocked here: select the address and copy it.';
      btn.classList.toggle('is-copied', ok);
      setTimeout(() => { if (label) label.textContent = was; btn.classList.remove('is-copied'); if (status) status.textContent = ''; }, 2400);
    });
  });
})();

/* reduced motion switched on or off while the page is open: fragments follow at once (diagrams follow on their own) */
(() => {
  const mq = matchMedia('(prefers-reduced-motion: reduce)');
  if (!mq.addEventListener) return;
  mq.addEventListener('change', async () => {
    const ui = (await import('/assets/ui/ui.js')).default;
    document.querySelectorAll('[data-ui]').forEach(el => {
      if (mq.matches) ui.hold(el);
      else { el.removeAttribute('data-ui-still'); el.closest('[data-ui-still]')?.removeAttribute('data-ui-still'); ui.restart(el); }
    });
  });
})();

/* one pause button per picture: the frame's button also pauses the diagram inside it */
document.addEventListener('click', e => {
  const b = e.target.closest('.hero__art--page > .loop-pause, .hero__media > .loop-pause');
  if (!b) return;
  b.parentElement.querySelectorAll('.dg-pause, .ui-pause').forEach(inner => { if (inner !== b && inner.parentElement !== b.parentElement) inner.click(); });
});

/* review 3-12: the iris opens with the scroll; a section reached by a jump (an anchor, End, a reload mid-page)
   or one that cannot scroll further up the screen (the page's end) shows its finished frame at once */
(() => {
  const iris = [...document.querySelectorAll('[data-moment="iris-opens"]')];
  if (!iris.length) return;
  const seen = s => { const r = s.getBoundingClientRect(); return r.top < innerHeight && r.bottom > 0; };
  const openSeen = () => iris.forEach(s => { if (seen(s)) s.classList.add('mo-io--jumped'); });
  let last = scrollY, idle;
  addEventListener('scroll', () => {
    const d = Math.abs(scrollY - last); last = scrollY;
    if (d > innerHeight * 0.6) openSeen();
    iris.forEach(s => { if (s.getBoundingClientRect().top > innerHeight) s.classList.remove('mo-io--jumped'); });
    clearTimeout(idle);
    idle = setTimeout(() => { if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) openSeen(); }, 120);
  }, { passive: true });
  addEventListener('hashchange', () => requestAnimationFrame(openSeen));
  addEventListener('load', () => { if (location.hash || scrollY > 0) requestAnimationFrame(openSeen); });
})();
