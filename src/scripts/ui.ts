/** Theme toggle, email reveal and language cookie. Without JS: OS theme, toggle hidden, email shown as "user [at] domain". */
const root = document.documentElement;

const btn = document.getElementById('theme') as HTMLButtonElement | null;
if (btn) {
  const mq = matchMedia('(prefers-color-scheme: dark)');
  const isDark = () => {
    const a = root.getAttribute('data-theme');
    return a ? a === 'dark' : mq.matches;
  };
  const sync = () => btn.setAttribute('aria-pressed', isDark() ? 'true' : 'false');
  btn.hidden = false;
  sync();
  btn.addEventListener('click', () => {
    const next = isDark() ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    try {
      localStorage.setItem('theme', next);
    } catch {}
    sync();
  });
  mq.addEventListener?.('change', sync);
}

// Email: assembled at runtime so the address never appears in the HTML.
document.querySelectorAll<HTMLElement>('[data-email]').forEach((src) => {
  const addr = `${src.dataset.u}@${src.dataset.d}`;
  const a = document.createElement('a');
  a.href = `mailto:${addr}`;
  a.className = src.className;
  a.textContent = addr;
  src.replaceWith(a);
  const b = a.parentElement?.querySelector<HTMLButtonElement>('[data-copy]');
  const status = a.parentElement?.querySelector<HTMLElement>('[data-copy-status]');
  if (!b || !navigator.clipboard?.writeText) return;
  const label = b.textContent;
  let resetTimer = 0;
  b.hidden = false;
  b.addEventListener('click', () => {
    const scheduleReset = (delay: number) => {
      window.clearTimeout(resetTimer);
      resetTimer = window.setTimeout(() => {
        b.textContent = label;
        if (status) status.textContent = '';
      }, delay);
    };
    navigator.clipboard.writeText(addr).then(
      () => {
        const msg = b.dataset.copied ?? 'Copied';
        b.textContent = msg;
        if (status) status.textContent = msg;
        scheduleReset(1600);
      },
      () => {
        const msg = b.dataset.copyFailed ?? 'Copy failed';
        b.textContent = msg;
        if (status) status.textContent = msg;
        scheduleReset(2000);
      },
    );
  });
});

// Mobile header contact disclosure: keeps contact links one tap away without bloating mobile chrome.
const headerEl = document.querySelector<HTMLElement>('header.top');
const contactBtn = document.getElementById('contact-toggle') as HTMLButtonElement | null;
if (headerEl && contactBtn) {
  contactBtn.hidden = false;
  const setContactOpen = (open: boolean) => {
    contactBtn.setAttribute('aria-expanded', String(open));
    headerEl.dataset.contact = open ? 'open' : 'closed';
  };
  setContactOpen(false);
  contactBtn.addEventListener('click', () => setContactOpen(contactBtn.getAttribute('aria-expanded') !== 'true'));
  document.addEventListener('keydown', (ev) => {
    if (ev.key === 'Escape' && headerEl.dataset.contact === 'open') {
      setContactOpen(false);
      contactBtn.focus();
    }
  });
  document.addEventListener('click', (ev) => {
    if (headerEl.dataset.contact === 'open' && !headerEl.contains(ev.target as Node)) setContactOpen(false);
  });
}

// Language switch: remember the choice (T3 reads this cookie to skip auto-detection).
document.querySelectorAll<HTMLAnchorElement>('a[data-lang]').forEach((a) => {
  a.addEventListener('click', () => {
    document.cookie = `lang=${a.dataset.lang}; Max-Age=31536000; Path=/; SameSite=Lax`;
  });
});

export {};

// Phones: the main nav is one swipeable line; bring the current page's link into view and keep edge fades scroll-aware.
const navUl = document.querySelector<HTMLElement>('.mainnav');
if (navUl) {
  const navCur = navUl.querySelector<HTMLElement>('a[aria-current="page"]');
  if (navCur && navUl.scrollWidth > navUl.clientWidth) {
    const over = navCur.offsetLeft + navCur.offsetWidth + 32 - navUl.clientWidth;
    if (over > 0) navUl.scrollLeft = over;
  }
  const syncFade = () => {
    const max = navUl.scrollWidth - navUl.clientWidth;
    if (max <= 2) {
      navUl.dataset.fade = 'none';
      return;
    }
    const left = navUl.scrollLeft > 4;
    const right = navUl.scrollLeft < max - 4;
    navUl.dataset.fade = left && right ? 'both' : left ? 'left' : right ? 'right' : 'none';
  };
  syncFade();
  navUl.addEventListener('scroll', syncFade, { passive: true });
  window.addEventListener('resize', syncFade, { passive: true });
}
