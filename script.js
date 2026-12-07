(() => {
  'use strict';

  /* -------------------------------------------
   * 1. Falling Petals (run on DOMContentLoaded)
   * ------------------------------------------- */
  document.addEventListener('DOMContentLoaded', () => {
    const colors = ['#e9b3be', '#f7d9df', '#7a1d37', '#cfe3f2', '#8d935f', '#f2c4cd'];
    const box = document.getElementById('petals');
    if (box) {
      for (let i = 0; i < 16; i++) {
        const p = document.createElement('span');
        p.className = 'petal';
        const r = (a, b) => a + Math.random() * (b - a);
        p.style.cssText = `left:${r(0, 100)}%;--s:${r(7, 13)}px;--c:${colors[i % colors.length]};--o:${r(0.45, 0.85)};--t:${r(9, 16)}s;--d:${-r(0, 16)}s;--dx:${r(-70, 70)}px;--r:${r(180, 720)}deg`;
        box.appendChild(p);
      }
    }
  });

  /* -------------------------------------------
   * 2. Cover -> Opening Sequence + Hero
   * ------------------------------------------- */
  const cover = document.getElementById('cover');
  const openVideo = document.getElementById('openVideo');

  document.body.classList.add('locked');

  function startHero() {
    const hero = document.getElementById('hero');
    if (hero) {
      hero.classList.add('go');
      hero.querySelectorAll('.calli').forEach((el) => el.classList.add('in'));
    }
  }

  let finished = false;
  let scheduleAutoScroll = () => {};

  const openInvitation = () => {
    if (!cover || cover.classList.contains('play')) return;
    cover.classList.add('play');

    const finish = () => {
      if (finished) return;
      finished = true;
      cover.classList.add('fade');
      document.body.classList.remove('locked');
      startHero();
      scheduleAutoScroll();
      window.setTimeout(() => {
        if (cover.parentNode) cover.remove();
      }, 900);
    };

    if (openVideo) {
      openVideo.muted = true;
      openVideo.playsInline = true;
      openVideo.currentTime = 0;
      openVideo.play().then(() => {
        openVideo.onended = finish;
      }).catch(finish);
      window.setTimeout(finish, 8000); // safety if video stalls
    } else {
      finish();
    }
  };

  if (cover) {
    cover.addEventListener('click', openInvitation, { once: false });
    cover.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openInvitation();
      }
    });
  }

  /* -------------------------------------------
   * 3. Reveal on Scroll (IntersectionObserver)
   * ------------------------------------------- */
  const io = new IntersectionObserver(
    (es) => es.forEach((e) => {
      if (e.isIntersecting) {
        if (e.target.closest('#hero') && !document.getElementById('hero').classList.contains('go')) {
          return;
        }
        e.target.classList.add('in');
        io.unobserve(e.target);
      }
    }),
    { threshold: 0.15, rootMargin: '0px 0px -40px 0px' }
  );
  document.querySelectorAll('.rv,.rvs,.rvx,.calli').forEach((el) => io.observe(el));

  /* -------------------------------------------
   * 4. Floating Hearts + Live Countdown
   * ------------------------------------------- */
  const cdFloat = document.getElementById('cdFloat');
  if (cdFloat) {
    const hCols = ['#f7d9df', '#e9b3be', '#f2c4cd', '#ffffff', '#cfe3f2'];
    const rnd = (a, b) => a + Math.random() * (b - a);
    for (let i = 0; i < 14; i++) {
      const h = document.createElement('span');
      h.className = 'fh';
      h.style.cssText = `left:${rnd(2, 94)}%;--s:${rnd(8, 18)}px;--o:${rnd(0.25, 0.6)};--t:${rnd(7, 13)}s;--d:${-rnd(0, 13)}s;--h:${rnd(420, 720)}px;--w:${rnd(6, 18)}px`;
      h.innerHTML = `<svg viewBox="0 0 100 92"><path d="M50 89C22 69 3 51 3 30 3 15 14 4 28 4c9 0 17 5 22 13 5-8 13-13 22-13 14 0 25 11 25 26 0 21-19 39-47 59Z" fill="${hCols[i % hCols.length]}"/></svg>`;
      cdFloat.appendChild(h);
    }
  }

  // countdown — only the seconds heart beats on change
  const target = new Date('2027-02-15T17:00:00+02:00').getTime();
  const pad2 = (n) => String(n).padStart(2, '0');
  const cdD = document.getElementById('cdD');
  const cdH = document.getElementById('cdH');
  const cdM = document.getElementById('cdM');
  const cdS = document.getElementById('cdS');
  const secHeart = document.getElementById('cdSecHeart');
  let lastSec = null;

  function tick() {
    let t = Math.max(0, target - Date.now());
    const d = Math.floor(t / 864e5); t %= 864e5;
    const h = Math.floor(t / 36e5);  t %= 36e5;
    const m = Math.floor(t / 6e4);   t %= 6e4;
    const s = Math.floor(t / 1e3);
    if (cdD) cdD.textContent = pad2(d);
    if (cdH) cdH.textContent = pad2(h);
    if (cdM) cdM.textContent = pad2(m);
    if (cdS) cdS.textContent = pad2(s);
    if (secHeart && lastSec !== null && s !== lastSec) {
      secHeart.classList.remove('beat');
      void secHeart.offsetWidth;
      secHeart.classList.add('beat');
    }
    lastSec = s;
  }
  tick();
  window.setInterval(tick, 1000);

  /* -------------------------------------------
   * 5. Add to Calendar (.ics download)
   * ------------------------------------------- */
  const addCalBtn = document.getElementById('addCalBtn');
  if (addCalBtn) {
    addCalBtn.addEventListener('click', () => {
      const ics = [
        'BEGIN:VCALENDAR',
        'VERSION:2.0',
        'PRODID:-//Rosewater Wedding//Mohammed and Menna//EN',
        'BEGIN:VEVENT',
        'UID:mohammed-menna-20270215@rosewater',
        'DTSTAMP:20261206T120000Z',
        'DTSTART:20270215T150000Z',
        'DTEND:20270215T170000Z',
        'SUMMARY:زفاف محمد ومنة | Mohammed & Menna Wedding',
        'DESCRIPTION:نحتفل بزفاف محمد ومنة في قاعة الماسة – شاطئ بحر غزة، غزة',
        'LOCATION:قاعة الماسة – شاطئ بحر غزة، غزة',
        'END:VEVENT',
        'END:VCALENDAR'
      ].join('\r\n');

      const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'mohammed-menna-wedding.ics';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    });
  }

  /* -------------------------------------------
   * 6. RSVP Form + LocalStorage + Zoom Reveal
   * ------------------------------------------- */
  const STORAGE_KEY = 'rosewater_rsvp_v1';
  const rsvpForm = document.getElementById('rsvpForm');
  const rsvpThanks = document.getElementById('rsvpThanks');
  const rsvpResetBtn = document.getElementById('rsvpResetBtn');
  const formErr = document.getElementById('formErr');
  const thanksAr = document.getElementById('thanksAr');
  const thanksEn = document.getElementById('thanksEn');
  const thanksSubAr = document.getElementById('thanksSubAr');
  const thanksSubEn = document.getElementById('thanksSubEn');

  const renderThanks = (data) => {
    if (!rsvpForm || !rsvpThanks) return;
    const isYes = data.attend === 'yes';
    const safeName = (data.name || '').trim();

    if (isYes) {
      if (thanksAr) thanksAr.textContent = `شكراً لتأكيد حضورك${safeName ? `، ${safeName}` : ''}`;
      if (thanksEn) thanksEn.textContent = 'Thank you for confirming';
      if (thanksSubAr) thanksSubAr.textContent = 'يسعدنا ويشرفنا حضوركم ومشاركتنا فرحتنا.';
      if (thanksSubEn) thanksSubEn.textContent = 'We are overjoyed to celebrate our special day with you.';
    } else {
      if (thanksAr) thanksAr.textContent = `شكراً لإبلاغنا${safeName ? `، ${safeName}` : ''}`;
      if (thanksEn) thanksEn.textContent = 'Thank you for letting us know';
      if (thanksSubAr) thanksSubAr.textContent = 'سنفتقد وجودكم معنا، ونتمنى لكم كل الخير.';
      if (thanksSubEn) thanksSubEn.textContent = 'We will miss having you with us and send you our warmest wishes.';
    }

    rsvpForm.hidden = true;
    rsvpThanks.hidden = false;
    rsvpThanks.classList.remove('show');
    void rsvpThanks.offsetWidth;
    rsvpThanks.classList.add('show');
  };

  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed && parsed.name && parsed.attend) {
        renderThanks(parsed);
      }
    }
  } catch {
    // Ignore storage access issues
  }

  if (rsvpForm) {
    rsvpForm.addEventListener('submit', (e) => {
      e.preventDefault();
      if (formErr) {
        formErr.hidden = true;
        formErr.textContent = '';
      }

      const name = document.getElementById('guestName')?.value.trim() || '';
      const attendInput = rsvpForm.querySelector('input[name="attend"]:checked');
      const attend = attendInput ? attendInput.value : '';
      const message = document.getElementById('guestMessage')?.value.trim() || '';

      if (!name) {
        if (formErr) {
          formErr.textContent = 'يرجى إدخال اسمك • Please enter your name';
          formErr.hidden = false;
        }
        return;
      }

      if (!attend) {
        if (formErr) {
          formErr.textContent = 'يرجى اختيار حالة الحضور • Please select whether you will attend';
          formErr.hidden = false;
        }
        return;
      }

      const payload = {
        name,
        attend,
        message,
        submittedAt: new Date().toISOString()
      };

      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
      } catch {
        // Ignore storage write issues
      }

      renderThanks(payload);
    });
  }

  if (rsvpResetBtn && rsvpForm && rsvpThanks) {
    rsvpResetBtn.addEventListener('click', () => {
      try {
        localStorage.removeItem(STORAGE_KEY);
      } catch {
        // Ignore storage issues
      }
      rsvpForm.reset();
      rsvpThanks.classList.remove('show');
      rsvpThanks.hidden = true;
      rsvpForm.hidden = false;
    });
  }

  /* -------------------------------------------
   * 7. Gentle Auto-Scroll (after cover opens)
   * ------------------------------------------- */
  const autoScrollDock = document.getElementById('autoScrollDock');
  const autoScrollBtn = document.getElementById('autoScrollBtn');
  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const SCROLL_SPEED = 50; // px per second

  let isAutoScrolling = false;
  let rafId = null;
  let scrollDelayTimer = null;
  let lastFrameTime = 0;
  let scrollYAcc = 0;
  let lastAppliedY = 0;

  const updateScrollBtn = () => {
    if (!autoScrollBtn) return;
    autoScrollBtn.classList.toggle('is-scrolling', isAutoScrolling);
    autoScrollBtn.setAttribute('aria-pressed', String(isAutoScrolling));
    autoScrollBtn.setAttribute(
      'aria-label',
      isAutoScrolling
        ? 'إيقاف التمرير التلقائي / Pause auto-scroll'
        : 'تشغيل التمرير التلقائي / Resume auto-scroll'
    );
  };

  const pauseAutoScroll = () => {
    if (scrollDelayTimer !== null) {
      window.clearTimeout(scrollDelayTimer);
      scrollDelayTimer = null;
    }
    if (rafId !== null) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    }
    isAutoScrolling = false;
    document.documentElement.style.scrollBehavior = '';
    updateScrollBtn();
  };

  const stepAutoScroll = (now) => {
    if (!isAutoScrolling) return;

    if (Math.abs(window.scrollY - lastAppliedY) > 6) {
      pauseAutoScroll();
      return;
    }

    const dt = Math.min((now - lastFrameTime) / 1000, 0.05);
    lastFrameTime = now;

    const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    if (scrollYAcc >= maxScroll - 1) {
      pauseAutoScroll();
      return;
    }

    scrollYAcc = Math.min(maxScroll, scrollYAcc + SCROLL_SPEED * dt);
    window.scrollTo(0, scrollYAcc);
    lastAppliedY = window.scrollY;

    rafId = window.requestAnimationFrame(stepAutoScroll);
  };

  const startAutoScroll = (fromButton = false) => {
    if (reducedMotionQuery.matches || document.body.classList.contains('locked')) return;
    if (scrollDelayTimer !== null) {
      window.clearTimeout(scrollDelayTimer);
      scrollDelayTimer = null;
    }
    if (rafId !== null) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    }

    const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    if (window.scrollY >= maxScroll - 2) {
      if (!fromButton) {
        pauseAutoScroll();
        return;
      }
      document.documentElement.style.scrollBehavior = 'auto';
      window.scrollTo(0, 0);
    } else {
      document.documentElement.style.scrollBehavior = 'auto';
    }

    scrollYAcc = window.scrollY;
    lastAppliedY = scrollYAcc;
    lastFrameTime = performance.now();
    isAutoScrolling = true;
    updateScrollBtn();
    rafId = window.requestAnimationFrame(stepAutoScroll);
  };

  scheduleAutoScroll = () => {
    if (reducedMotionQuery.matches) return;
    if (autoScrollDock) autoScrollDock.hidden = false;
    updateScrollBtn();
    scrollDelayTimer = window.setTimeout(() => {
      scrollDelayTimer = null;
      startAutoScroll(false);
    }, 2600);
  };

  if (!cover) {
    document.body.classList.remove('locked');
    startHero();
    scheduleAutoScroll();
  }

  if (autoScrollBtn) {
    autoScrollBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (isAutoScrolling) {
        pauseAutoScroll();
      } else {
        startAutoScroll(true);
      }
    });
  }

  const onManualInteract = (e) => {
    if (autoScrollBtn && e.target instanceof Node && autoScrollBtn.contains(e.target)) return;
    if (isAutoScrolling || scrollDelayTimer !== null) {
      pauseAutoScroll();
    }
  };

  window.addEventListener('wheel', onManualInteract, { passive: true });
  window.addEventListener('touchstart', onManualInteract, { passive: true });
  window.addEventListener('keydown', (e) => {
    const scrollKeys = ['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '];
    if (scrollKeys.includes(e.key)) {
      onManualInteract(e);
    }
  });
  document.addEventListener('focusin', (e) => {
    if (
      e.target instanceof Element &&
      e.target !== autoScrollBtn &&
      e.target.closest('input, textarea, select, button, a, iframe')
    ) {
      onManualInteract(e);
    }
  });
})();
