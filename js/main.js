/* Studio 208. Four small parts, each only runs on a page that has it:
   the glass headline, the process stages, the project notes and the enquiry form. */
(() => {
  'use strict';
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v) => Math.min(1, Math.max(0, v));

  /* ---------- headline behind reeded glass ---------- */
  const REST = 0.17;    // strength once settled. Lower is clearer.
  const ARRIVE = 0.45;  // extra strength while the page opens
  const box = document.querySelector('[data-stage]');
  if (box) glass(box);

  function glass(stage) {
    const cv = stage.querySelector('canvas'), scene = stage.querySelector('.scene'), trees = stage.querySelector('.trees');
    if (!cv || !cv.getContext) return;
    // the opening image is drawn at 2416 x 3420; the glass covers the sky between these lines
    const SW = 2416, SH = 3420, TOP = 420, END = 1560, TREE_TOP = 890, TREE_H = 390;
    const S = document.createElement('canvas'), out = cv.getContext('2d');
    let sky, oaks, soft, W = 0, H = 0, small = false, open = reduced ? 1 : 0, fx = 0.86, aim = 0.86, raf = 0, ready = false, t0 = 0;

    const blur = (across) => {
      const c = document.createElement('canvas');
      c.width = Math.max(8, Math.round(S.width / across)); c.height = Math.max(8, Math.round(S.height / 3));
      const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(S, 0, 0, c.width, c.height);
      return c;
    };
    const build = () => {
      const d = Math.min(window.devicePixelRatio || 1, 2), w = stage.clientWidth;
      if (w < 40) return;
      small = w < 700;
      const k = w * d / SW, n = sky.naturalWidth / SW;
      W = Math.round(w * d); H = Math.round((END - TOP) * k);
      cv.style.top = (TOP / SH * 100) + '%'; cv.style.height = ((END - TOP) / SH * 100) + '%';
      cv.width = S.width = W; cv.height = S.height = H;
      const c = S.getContext('2d');
      c.drawImage(sky, 0, TOP * n, sky.naturalWidth, (END - TOP) * n, 0, 0, W, H);
      stage.querySelectorAll('text').forEach((t) => {
        const cs = getComputedStyle(t), y = parseFloat(t.getAttribute('y')), s = t.textContent;
        c.font = '700 ' + parseFloat(cs.fontSize) * k + 'px ' + cs.fontFamily;
        c.fillStyle = cs.fill; c.globalAlpha = parseFloat(cs.fillOpacity) || 1;
        for (let i = 0; i < s.length; i++) if (s[i] !== ' ') c.fillText(s[i], t.getStartPositionOfChar(i).x * k, (y - TOP) * k);
      });
      c.globalAlpha = 1;
      c.drawImage(oaks, 0, (TREE_TOP - TOP) * k, W, TREE_H * k);
      soft = blur(small ? 14 : 26); ready = true; draw();
    };
    const strength = (mid) => {
      let s = clamp((Math.abs(mid - fx) - 0.2) / 0.66);
      s = s * s * (3 - 2 * s);
      return s * REST + (1 - open) * ARRIVE;
    };
    const draw = () => {
      if (!ready) return;
      const ribs = small ? 16 : 30, bendMax = small ? 2.2 : 2.6, rw = W / ribs, sub = 5, gx = soft.width / W;
      out.globalCompositeOperation = 'source-over'; out.globalAlpha = 1; out.clearRect(0, 0, W, H);
      for (let i = 0; i < ribs; i++) {
        const s = clamp(strength((i + 0.5) / ribs));
        if (s < 0.004) continue;
        const x = i * rw, c = x + rw / 2, bend = s * bendMax;
        const src = (u) => c + u * (rw / 2) * (1 + bend * (0.35 + 0.65 * u * u));
        for (let j = 0; j < sub; j++) {
          const a = Math.max(0, Math.min(W - 2, src(-1 + 2 * j / sub))), b = Math.max(a + 1, Math.min(W, src(-1 + 2 * (j + 1) / sub)));
          const dx = Math.floor(x + rw * j / sub), dw = Math.ceil(x + rw * (j + 1) / sub) - dx;
          out.globalAlpha = 1; out.drawImage(S, a, 0, b - a, H, dx, 0, dw, H);
          out.globalAlpha = Math.min(0.9, s * 0.95); out.drawImage(soft, a * gx, 0, Math.max(0.5, (b - a) * gx), soft.height, dx, 0, dw, H);
        }
        out.globalAlpha = Math.min(1, s * 1.4);
        const l = out.createLinearGradient(x, 0, x + rw, 0);
        l.addColorStop(0, 'rgba(255,250,238,.10)'); l.addColorStop(0.09, 'rgba(255,250,238,.02)');
        l.addColorStop(0.55, 'rgba(8,14,18,0)'); l.addColorStop(1, 'rgba(8,14,18,.11)');
        out.fillStyle = l; out.fillRect(Math.floor(x), 0, Math.ceil(x + rw) - Math.floor(x), H);
      }
      out.globalAlpha = 1; out.globalCompositeOperation = 'destination-in';
      const m = out.createLinearGradient(0, 0, 0, H);
      m.addColorStop(0, '#000'); m.addColorStop(0.62, '#000'); m.addColorStop(1, 'rgba(0,0,0,0)');
      out.fillStyle = m; out.fillRect(0, 0, W, H); out.globalCompositeOperation = 'source-over';
    };
    const tick = (t) => {
      raf = 0;
      if (!t0) t0 = t;
      const p = reduced ? 1 : clamp((t - t0 - 250) / 2100);
      open = 1 - Math.pow(1 - p, 3); fx += (aim - fx) * 0.06; draw();
      if (p < 1 || Math.abs(aim - fx) > 0.002) raf = requestAnimationFrame(tick);
    };
    const go = () => { if (!raf && ready) raf = requestAnimationFrame(tick); };
    stage.addEventListener('pointermove', (e) => {
      if (reduced || e.pointerType === 'touch') return;
      const r = stage.getBoundingClientRect(); aim = clamp((e.clientX - r.left) / r.width); go();
    });
    stage.addEventListener('pointerleave', () => { aim = 0.86; go(); });
    new ResizeObserver(() => { if (ready) build(); }).observe(stage);
    const loaded = (im) => (im.complete && im.naturalWidth ? Promise.resolve() : new Promise((ok) => im.addEventListener('load', ok, { once: true })));
    // read the file the browser chose at its true pixel size, whatever the screen
    const plain = (im) => loaded(im).then(() => { const p = new Image(); p.src = im.currentSrc || im.src; return loaded(p).then(() => p); });
    Promise.all([plain(scene), plain(trees), document.fonts ? document.fonts.load('700 100px Poppins', 'Spaces') : 0])
      .then(([a, b]) => { sky = a; oaks = b; build(); go(); }).catch(() => {});
  }

  /* ---------- process: each stage grows out of the one above ---------- */
  const ol = document.querySelector('.steps');
  if (ol && !reduced) {
    const li = [...ol.children], mouse = window.matchMedia('(hover: hover)').matches;
    let last = 0, wait = 0, w = ol.clientWidth;
    const mark = () => li.forEach((e, i) => { e.classList.toggle('open', i <= last); e.classList.toggle('tip', i === last); });
    const grow = (n) => { n = Math.min(li.length - 1, n); if (n > last) { last = n; mark(); } };
    const hold = () => { ol.style.minHeight = ''; ol.classList.remove('live'); const h = ol.offsetHeight; ol.classList.add('live'); ol.style.minHeight = h + 'px'; };
    mark(); hold();
    new ResizeObserver(() => { if (ol.clientWidth !== w) { w = ol.clientWidth; hold(); } }).observe(ol);
    if (document.fonts) document.fonts.ready.then(hold);
    li.forEach((e, i) => {
      e.addEventListener('pointerenter', (ev) => { if (ev.pointerType === 'mouse') grow(i + 1); });
      e.addEventListener('focusin', () => grow(i + 1));
      e.addEventListener('click', () => grow(i + 1));
    });
    // on a touch screen each stage grows as you scroll to it; with a mouse, anyone who scrolls past still gets the rest
    const look = () => {
      if (wait || last >= li.length - 1) return;
      const low = mouse ? ol.getBoundingClientRect().bottom < innerHeight * 0.55 : li[last].getBoundingClientRect().bottom < innerHeight * 0.88;
      if (low) { grow(last + 1); wait = setTimeout(() => { wait = 0; look(); }, mouse ? 260 : 800); }
    };
    addEventListener('scroll', look, { passive: true });
    if (!mouse) wait = setTimeout(() => { wait = 0; look(); }, 600);
  }

  /* ---------- project notes: each one lights a cross on the render ---------- */
  document.querySelectorAll('[data-shot]').forEach((f) => {
    const marks = [...f.querySelectorAll('.mark')], notes = [...f.querySelectorAll('.note')];
    let held = -1;
    const lit = (n) => {
      marks.forEach((m, i) => m.classList.toggle('lit', i === n));
      notes.forEach((b, i) => { b.classList.toggle('lit', i === n); b.setAttribute('aria-pressed', i === held ? 'true' : 'false'); });
    };
    if (window.matchMedia('(hover: none)').matches) {
      const frame = f.querySelector('.frame');
      addEventListener('scroll', () => {
        const foot = frame.getBoundingClientRect().bottom, line = foot + (innerHeight - foot) * 0.27;
        let best = -1;
        notes.forEach((b, i) => { const r = b.getBoundingClientRect(); if (r.top < line && r.bottom > foot) best = i; });
        lit(best);
      }, { passive: true });
      notes.forEach((b, i) => b.addEventListener('click', () => lit(i)));
      return;
    }
    notes.forEach((b, i) => {
      b.addEventListener('pointerenter', (e) => { if (e.pointerType !== 'touch') lit(i); });
      b.addEventListener('pointerleave', () => lit(held));
      b.addEventListener('focus', () => { if (b.matches(':focus-visible')) lit(i); });
      b.addEventListener('blur', () => lit(held));
      b.addEventListener('click', () => { held = held === i ? -1 : i; lit(held); });
    });
  });

  /* ---------- enquiry: fill the gaps, then send to the studio inbox ---------- */
  const f = document.querySelector('[data-form]');
  if (f) {
    const wrap = f.parentElement, say = f.querySelector('.say'), send = f.querySelector('.send'), words = wrap.querySelector('[data-words]');
    const field = (n) => f.querySelector('[data-gap="' + n + '"]'), val = (n) => field(n).value.trim();
    f.noValidate = true;
    f.querySelectorAll('.gap').forEach((g) => {
      const m = g.querySelector('span'), i = g.querySelector('input, select'), hint = m.textContent;
      const fit = () => {
        const v = i.tagName === 'SELECT' ? (i.value ? i.options[i.selectedIndex].text : '') : i.value;
        m.textContent = v || hint; g.classList.toggle('on', !!v.trim()); g.classList.remove('miss');
      };
      i.addEventListener('input', fit); i.addEventListener('change', fit); fit();
      addEventListener('pageshow', fit);
    });
    const missing = () => ['name', 'email'].filter((n) => (n === 'email' ? !/^\S+@\S+\.\S+$/.test(val(n)) : !val(n)));
    f.addEventListener('input', () => { if (say.textContent && !missing().length) say.textContent = ''; });
    const theirs = (t) => { const s = document.createElement('strong'); s.className = 'theirs'; s.textContent = t; return s; };
    f.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (send.disabled) return;
      const need = missing();
      if (need.length) {
        need.forEach((n) => field(n).parentElement.classList.add('miss'));
        say.textContent = need.length === 2 ? 'Nearly there. Add your name and an email address so we can reply.' : need[0] === 'name' ? 'Nearly there. Add your name so we know who to reply to.' : 'Nearly there. Add an email address, like name@example.com, so we can reply.';
        field(need[0]).focus();
        return;
      }
      const label = send.textContent;
      send.disabled = true; send.textContent = 'Sending'; say.textContent = '';
      try {
        const r = await fetch(f.action, { method: 'POST', body: new FormData(f), headers: { Accept: 'application/json' } });
        if (!r.ok) throw new Error(r.status);
        words.replaceChildren('Great to meet you too, ', theirs(val('name')), '. We’ll be in touch at ', theirs(val('email')), ' about your project', ...(val('place') ? [' in ', theirs(val('place'))] : []), '.');
        wrap.classList.add('sent'); words.focus();
      } catch (err) {
        const a = document.createElement('a'); a.href = 'mailto:joe@studio208.uk'; a.textContent = 'joe@studio208.uk';
        say.replaceChildren('Sorry, that didn’t send. Please try again, or email ', a, '.');
      }
      send.disabled = false; send.textContent = label;
    });
    wrap.querySelector('.again').addEventListener('click', () => { wrap.classList.remove('sent'); field('name').focus(); });
  }
})();
