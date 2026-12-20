/**
 * Session replay player (loaded only on the build-session pages).
 * Progressive enhancement over the server-rendered transcript:
 *  - no JS: the full transcript is already there;
 *  - JS: starts playing once the stage enters view, with Play/Pause, explicit Full-transcript toggle,
 *    speed controls, chapter select + Prev/Next, and a pointer-hardened progress slider;
 *  - deliberate click or Enter/Space on the stage (never accidental scroll/touch) pauses into browse mode;
 *  - prefers-reduced-motion: starts paused as the full transcript; Play reveals items without typing.
 */
import { truncateHtml } from '../lib/markdown';
import { chapterIndexAt, liveAnnouncement, resolveReplayStartIndex, sliderIndexFromClientX, stepChapter } from '../lib/replay-controls';

const root = document.querySelector<HTMLElement>('[data-replay]');
if (root) init(root);

function init(root: HTMLElement) {
  const bar = root.querySelector<HTMLElement>('[data-bar]')!;
  const stage = root.querySelector<HTMLElement>('[data-stage]')!;
  const playBtn = root.querySelector<HTMLButtonElement>('[data-play]')!;
  const browseBtn = root.querySelector<HTMLButtonElement>('[data-browse]')!;
  const speedBtns = [...root.querySelectorAll<HTMLButtonElement>('[data-speed]')];
  const prevChBtn = root.querySelector<HTMLButtonElement>('[data-prev-ch]')!;
  const nextChBtn = root.querySelector<HTMLButtonElement>('[data-next-ch]')!;
  const chapterSelect = root.querySelector<HTMLSelectElement>('[data-chapter-select]')!;
  const track = root.querySelector<HTMLElement>('[data-track]')!;
  const fill = root.querySelector<HTMLElement>('[data-fill]')!;
  const ticks = root.querySelector<HTMLElement>('[data-ticks]')!;
  const now = root.querySelector<HTMLElement>('[data-now]')!;
  const live = root.querySelector<HTMLElement>('[data-live]')!;
  const trSwitch = root.querySelector<HTMLElement>('[data-tr-switch]')!;
  const trAll = root.querySelector<HTMLInputElement>('[data-tr-all]')!;
  const tocDetails = document.querySelector<HTMLDetailsElement>('details.bs-toc');
  const stageLabel = root.dataset.lStage ?? '';
  const items = [...root.querySelectorAll<HTMLElement>('[data-seq]')];
  const L = root.dataset;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const N = items.length;
  if (!N) return;

  // Message content is read once from the server markup and restored from here. Model messages
  // (data-md) are trusted renderer output, kept as HTML; user messages are plain text.
  const pres = items.map((el) => el.querySelector<HTMLElement>('.orig'));
  const isMd = pres.map((p) => p?.hasAttribute('data-md') ?? false);
  const fullHtml = pres.map((p, i) => (isMd[i] ? (p?.innerHTML ?? '') : ''));
  const full = pres.map((p) => p?.textContent ?? '');
  const chapters = items.flatMap((el, i) => (el.dataset.chapter ? [{ i, n: el.dataset.chapter, title: el.dataset.title ?? '' }] : []));
  const chapterText = (n: string, title: string) => (L.lChapter ?? '').replace('{n}', n).replace('{title}', title);

  let mode: 'player' | 'browse' = 'browse';
  let playing = false;
  let speed = 1;
  let idx = 0;
  let elapsed = 0;
  let last = 0;
  let raf = 0;
  let announcedChapter = '';
  let userInteracted = false;
  let activePointerId: number | null = null;
  let browseTarget: number | null = null;

  const typeMs = (i: number) => (pres[i] && full[i] ? Math.min((full[i].length / 45) * 1000, 12000) : 0);
  const dwellMs = (i: number) => (pres[i] ? 600 : items[i].dataset.chapter ? 700 : 350);

  function setMode(next: 'player' | 'browse') {
    mode = next;
    root.dataset.mode = next;
    browseBtn.textContent = next === 'player' ? (L.lBrowse ?? 'Full transcript') : (L.lReplayMode ?? 'Replay mode');
    browseBtn.setAttribute('aria-pressed', String(next === 'browse'));
    if (next === 'player') {
      stage.setAttribute('tabindex', '0');
      stage.setAttribute('role', 'region');
      stage.setAttribute('aria-label', stageLabel);
    } else {
      stage.removeAttribute('tabindex');
      stage.removeAttribute('role');
      stage.removeAttribute('aria-label');
    }
  }

  function showItem(i: number, chars: number) {
    const el = items[i];
    el.classList.add('seen');
    const pre = pres[i];
    if (!pre) return;
    const text = full[i];
    const done = chars >= text.length;
    const n = Math.max(0, Math.floor(chars));
    if (isMd[i]) pre.innerHTML = done ? fullHtml[i] : truncateHtml(fullHtml[i], n);
    else pre.textContent = done ? text : text.slice(0, n);
    if (done) pre.removeAttribute('aria-hidden');
    else pre.setAttribute('aria-hidden', 'true');
    el.classList.toggle('typing', !done);
  }

  function announce(nextChapter: string, modeText?: string) {
    const msg = liveAnnouncement({ prevChapter: announcedChapter, nextChapter, modeText });
    if (nextChapter) announcedChapter = nextChapter;
    if (msg) live.textContent = msg;
  }

  function render() {
    const at = Math.min(idx, N);
    track.setAttribute('aria-valuemax', String(N));
    track.setAttribute('aria-valuenow', String(at));
    fill.style.width = `${(at / N) * 100}%`;
    const chIdx = chapterIndexAt(chapters, Math.min(idx, N - 1));
    const ch = chIdx >= 0 ? chapters[chIdx] : undefined;
    const label = ch ? chapterText(ch.n, ch.title) : '';
    now.textContent = label;
    track.setAttribute('aria-valuetext', label);
    if (ch) chapterSelect.value = ch.n;
    prevChBtn.disabled = chIdx <= 0;
    nextChBtn.disabled = chIdx < 0 || chIdx >= chapters.length - 1;
    announce(label);
  }

  function setPlaying(p: boolean) {
    playing = p;
    playBtn.textContent = p ? (L.lPause ?? '') : idx >= N ? (L.lRestart ?? '') : (L.lPlay ?? '');
  }

  /** Reveal everything before n instantly and start item n. */
  function seek(n: number) {
    idx = Math.max(0, Math.min(n, N));
    elapsed = 0;
    items.forEach((el, i) => {
      if (i < idx) showItem(i, Infinity);
      else {
        el.classList.remove('seen', 'typing');
        pres[i]?.removeAttribute('aria-hidden');
      }
    });
    if (idx < N) showItem(idx, reduced ? Infinity : 0);
    render();
    stage.scrollTop = stage.scrollHeight;
  }

  function loop() {
    cancelAnimationFrame(raf);
    last = performance.now();
    raf = requestAnimationFrame(tick);
  }

  function tick(t: number) {
    if (!playing) return;
    elapsed += (t - last) * speed;
    last = t;
    const tm = reduced ? 0 : typeMs(idx);
    if (pres[idx] && tm) showItem(idx, full[idx].length * Math.min(elapsed / tm, 1));
    if (elapsed >= tm + dwellMs(idx)) {
      showItem(idx, Infinity);
      idx++;
      elapsed = 0;
      if (idx >= N) {
        render();
        pause();
        return;
      }
      showItem(idx, reduced ? Infinity : 0);
      render();
    }
    stage.scrollTop = stage.scrollHeight;
    raf = requestAnimationFrame(tick);
  }

  function play() {
    if (mode === 'browse') {
      idx = resolveReplayStartIndex(browseTarget, firstInView());
      browseTarget = null;
      setMode('player');
    }
    if (idx >= N) idx = 0;
    seek(idx);
    setPlaying(true);
    loop();
  }

  function pause() {
    cancelAnimationFrame(raf);
    setPlaying(false);
    if (idx < N) showItem(idx, Infinity);
  }

  /** Leave player mode: show the whole transcript with the current item in view. */
  function toBrowse(keepPosition = true) {
    if (mode !== 'player') return;
    browseTarget = null;
    const hadFocus = stage.contains(document.activeElement);
    pause();
    const current = items[Math.min(idx, N - 1)];
    const before = keepPosition ? current.getBoundingClientRect().top : 0;
    setMode('browse');
    items.forEach((el, i) => {
      el.classList.remove('seen', 'typing');
      const pre = pres[i];
      if (pre) {
        pre.removeAttribute('aria-hidden');
        if (isMd[i]) pre.innerHTML = fullHtml[i];
        else pre.textContent = full[i];
      }
    });
    announce(now.textContent ?? '', L.lPaused ?? '');
    if (keepPosition) window.scrollBy({ top: current.getBoundingClientRect().top - before, behavior: 'instant' });
    if (hadFocus) browseBtn.focus({ preventScroll: true });
  }

  function toPlayerPaused() {
    if (mode === 'player') return;
    idx = resolveReplayStartIndex(browseTarget, firstInView());
    browseTarget = null;
    setMode('player');
    seek(idx);
    pause();
  }

  function goToChapterHash(hash: string): boolean {
    if (!/^#ch-\d+$/.test(hash)) return false;
    const target = document.getElementById(hash.slice(1));
    if (!target || !stage.contains(target)) return false;
    if (mode === 'player') toBrowse(false);
    const chNum = hash.slice(4);
    const ch = chapters.find((c) => c.n === chNum);
    if (ch) {
      idx = ch.i;
      browseTarget = ch.i;
      render();
      setPlaying(false);
    }
    target.scrollIntoView({ behavior: reduced ? 'instant' : 'smooth', block: 'start' });
    return true;
  }

  function firstInView(): number {
    const top = Math.max(0, bar.getBoundingClientRect().bottom);
    const i = items.findIndex((el) => el.getBoundingClientRect().bottom > top + 4);
    return i < 0 ? 0 : i;
  }

  function jump(i: number) {
    userInteracted = true;
    const wasPlaying = playing;
    if (mode === 'browse') {
      idx = Math.max(0, Math.min(i, N - 1));
      browseTarget = idx;
      render();
      setPlaying(false);
      items[idx]?.scrollIntoView({ behavior: reduced ? 'instant' : 'smooth', block: 'start' });
      return;
    }
    browseTarget = null;
    seek(i);
    if (wasPlaying) {
      setPlaying(true);
      loop();
    } else {
      pause();
    }
  }

  // Controls (hidden until JS runs; without JS the transcript is simply static).
  bar.hidden = false;
  trSwitch.hidden = false;

  playBtn.addEventListener('click', () => {
    userInteracted = true;
    if (playing) pause();
    else play();
  });

  browseBtn.addEventListener('click', () => {
    userInteracted = true;
    if (mode === 'player') toBrowse(true);
    else toPlayerPaused();
  });

  speedBtns.forEach((b) =>
    b.addEventListener('click', () => {
      userInteracted = true;
      speed = Number(b.dataset.speed) || 1;
      speedBtns.forEach((o) => o.setAttribute('aria-pressed', String(o === b)));
    }),
  );

  prevChBtn.addEventListener('click', () => jump(stepChapter(chapters, idx, -1)));
  nextChBtn.addEventListener('click', () => jump(stepChapter(chapters, idx, 1)));
  chapterSelect.addEventListener('change', () => {
    const ch = chapters.find((c) => c.n === chapterSelect.value);
    if (ch) jump(ch.i);
  });

  trAll.addEventListener('change', () => {
    root.querySelectorAll<HTMLDetailsElement>('details.trd').forEach((d) => (d.open = trAll.checked));
  });

  document.querySelectorAll<HTMLAnchorElement>('.bs-toc a[href^="#ch-"]').forEach((a) => {
    a.addEventListener('click', (ev) => {
      userInteracted = true;
      const href = a.getAttribute('href') ?? '';
      if (tocDetails) tocDetails.open = false;
      if (goToChapterHash(href)) {
        ev.preventDefault();
        history.replaceState(null, '', href);
      }
    });
  });

  window.addEventListener('hashchange', () => {
    userInteracted = true;
    goToChapterHash(location.hash);
  });

  // Decorative chapter tick marks along the progress track (interactive navigation lives in Prev/Select/Next).
  chapters.forEach((c) => {
    const tickEl = document.createElement('span');
    tickEl.className = 'rp-tick';
    tickEl.style.left = `${(c.i / N) * 100}%`;
    ticks.append(tickEl);
  });

  // Hardened pointer scrub on progress track: single active pointer, clean cancel/blur recovery.
  const scrubAt = (clientX: number) => {
    const r = track.getBoundingClientRect();
    jump(sliderIndexFromClientX(clientX, r.left, r.width, N));
  };
  const endDrag = () => {
    if (activePointerId === null) return;
    if (track.hasPointerCapture?.(activePointerId)) {
      try {
        track.releasePointerCapture(activePointerId);
      } catch {}
    }
    activePointerId = null;
    track.classList.remove('dragging');
  };
  track.addEventListener('pointerdown', (ev) => {
    if (ev.button !== 0 && ev.pointerType === 'mouse') return;
    if (activePointerId !== null) return;
    activePointerId = ev.pointerId;
    track.classList.add('dragging');
    try {
      track.setPointerCapture?.(ev.pointerId);
    } catch {}
    scrubAt(ev.clientX);
  });
  track.addEventListener('pointermove', (ev) => {
    if (activePointerId === null || ev.pointerId !== activePointerId) return;
    scrubAt(ev.clientX);
  });
  track.addEventListener('pointerup', (ev) => {
    if (ev.pointerId === activePointerId) endDrag();
  });
  track.addEventListener('pointercancel', endDrag);
  track.addEventListener('lostpointercapture', endDrag);
  window.addEventListener('blur', endDrag);

  track.addEventListener('keydown', (ev) => {
    const k = ev.key;
    if (k === 'ArrowRight' || k === 'ArrowUp') jump(Math.min(N - 1, idx + 1));
    else if (k === 'ArrowLeft' || k === 'ArrowDown') jump(Math.max(0, idx - 1));
    else if (k === 'Home') jump(0);
    else if (k === 'End') jump(N - 1);
    else return;
    ev.preventDefault();
  });

  // Deliberate click or Enter/Space on the stage switches to browse mode (never accidental scroll/touch).
  stage.addEventListener('click', (ev) => {
    if (mode !== 'player') return;
    if ((ev.target as Element).closest('a,button,summary,details,input,select')) return;
    if (window.getSelection?.()?.toString()) return;
    userInteracted = true;
    toBrowse(true);
  });
  stage.addEventListener('keydown', (ev) => {
    if (mode !== 'player' || ev.target !== stage) return;
    if (ev.key !== 'Enter' && ev.key !== ' ') return;
    ev.preventDefault();
    userInteracted = true;
    toBrowse(true);
  });

  render();
  setPlaying(false);
  const hasChapterHash = /^#ch-\d+$/.test(location.hash);
  if (reduced || hasChapterHash) {
    setMode('browse');
    if (hasChapterHash) goToChapterHash(location.hash);
  } else {
    setMode('player');
    seek(0);
    // Defer autoplay until the replay player actually enters the viewport.
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(
        (entries) => {
          if (!entries.some((e) => e.isIntersecting)) return;
          io.disconnect();
          if (!userInteracted && mode === 'player' && !playing) play();
        },
        { threshold: 0.12 },
      );
      io.observe(root);
    } else {
      play();
    }
  }
}
