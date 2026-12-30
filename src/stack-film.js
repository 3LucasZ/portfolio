(() => {
  const figure = document.querySelector('[data-stack-film]');
  if (!figure) return;

  const svg = figure.querySelector('.film-svg');
  const spec = JSON.parse(figure.querySelector('[data-film-spec]').textContent);
  const duration = spec.duration;

  const cameraEl = svg.querySelector('[data-track="camera"]');
  const trackEls = [...svg.querySelectorAll('[data-track]')].filter(el => el !== cameraEl);
  const pulseEls = [...svg.querySelectorAll('[data-pulse]')];
  const glintEls = [...svg.querySelectorAll('[data-glint]')];

  const controls = figure.querySelector('[data-film-controls]');
  const range = figure.querySelector('[data-film-range]');
  const play = figure.querySelector('[data-film-play]');
  const replay = figure.querySelector('[data-film-replay]');
  const jumpButtons = [...figure.querySelectorAll('[data-film-jump]')];
  const captionEl = figure.querySelector('[data-film-caption]');
  const chapterEl = figure.querySelector('[data-film-chapter]');
  const linkEl = figure.querySelector('[data-film-link]');
  const linkText = linkEl ? linkEl.querySelector('span') : null;

  const clamp = v => Math.min(1, Math.max(0, v));
  const mix = (a, b, t) => a + (b - a) * t;
  const ease = {
    linear: t => t,
    inOut: t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2,
    inCubic: t => t * t * t,
    outCubic: t => 1 - Math.pow(1 - t, 3),
    outQuad: t => 1 - (1 - t) * (1 - t),
    inQuad: t => t * t,
  };
  const interp = (a, b, t) => Array.isArray(a) ? a.map((v, i) => mix(v, b[i], t)) : mix(a, b, t);

  function sample(keys, t) {
    if (t <= keys[0][0]) return keys[0][1];
    const last = keys[keys.length - 1];
    if (t >= last[0]) return last[1];
    let i = 1;
    while (i < keys.length && keys[i][0] <= t) i++;
    const [t0, v0] = keys[i - 1];
    const [t1, v1, easing = 'inOut'] = keys[i];
    const u = ease[easing] ? ease[easing]((t - t0) / (t1 - t0)) : ease.inOut((t - t0) / (t1 - t0));
    return interp(v0, v1, u);
  }

  function channel(tracks, channel, t) {
    const keys = tracks[channel];
    return keys ? sample(keys, t) : undefined;
  }

  function pathFrom(values) {
    return `M${values[0].toFixed(2)} ${values[1].toFixed(2)}C${values[2].toFixed(2)} ${values[3].toFixed(2)},${values[4].toFixed(2)} ${values[5].toFixed(2)},${values[6].toFixed(2)} ${values[7].toFixed(2)}`;
  }

  function cubicPoint(d, u) {
    const [x0, y0, x1, y1, x2, y2, x3, y3] = d;
    const v = 1 - u;
    const a = v * v * v, b = 3 * v * v * u, c = 3 * v * u * u, e = u * u * u;
    return [a * x0 + b * x1 + c * x2 + e * x3, a * y0 + b * y1 + c * y2 + e * y3];
  }

  function setTransform(el, x, y, s) {
    el.setAttribute('transform', `translate(${x.toFixed(2)} ${y.toFixed(2)}) scale(${s.toFixed(4)})`);
  }

  function paintTrack(el, tracks, t) {
    const id = el.dataset.track;
    const x = channel(tracks, 'x', t);
    const y = channel(tracks, 'y', t);
    const s = channel(tracks, 's', t);
    if (x !== undefined || y !== undefined || s !== undefined) {
      el.setAttribute('transform', `translate(${(x ?? 0).toFixed(2)} ${(y ?? 0).toFixed(2)}) scale(${(s ?? 1).toFixed(4)})`);
    }
    const o = channel(tracks, 'o', t);
    if (o !== undefined) el.style.opacity = o.toFixed(3);
    const d = channel(tracks, 'd', t);
    if (d !== undefined) el.setAttribute('d', pathFrom(d));
    for (const key of Object.keys(tracks)) {
      if (key === 'x' || key === 'y' || key === 's' || key === 'o' || key === 'd') continue;
      el.style.setProperty(`--${key}`, channel(tracks, key, t).toFixed(3));
    }
  }

  function paintCamera(t) {
    const x = sample(spec.camera.x, t);
    const y = sample(spec.camera.y, t);
    const s = sample(spec.camera.s, t);
    cameraEl.setAttribute('transform', `translate(320 215) scale(${s.toFixed(4)}) translate(${(-x).toFixed(2)} ${(-y).toFixed(2)})`);
  }

  function paintPulses(t) {
    const wires = spec.tracks;
    for (const el of pulseEls) {
      const pulse = spec.pulses.find(p => p.path === el.dataset.pulse);
      const d = wires[pulse.path].d[0][1];
      const u = clamp((t - pulse.from) / (pulse.to - pulse.from));
      if (u <= 0 || u >= 1) {
        el.style.opacity = '0';
        continue;
      }
      const [x, y] = cubicPoint(d, u);
      el.setAttribute('cx', x.toFixed(2));
      el.setAttribute('cy', y.toFixed(2));
      el.style.opacity = Math.pow(Math.sin(Math.PI * u), .45).toFixed(3);
    }
  }

  function paintGlints(t) {
    for (const el of glintEls) {
      const glint = spec.glints[Number(el.dataset.glint)];
      const u = clamp((t - glint.from) / (glint.to - glint.from));
      if (u <= 0 || u >= 1) {
        el.style.opacity = '0';
        continue;
      }
      el.setAttribute('cx', mix(glint.x1, glint.x2, u).toFixed(2));
      el.setAttribute('cy', mix(glint.y1, glint.y2, u).toFixed(2));
      el.style.opacity = Math.sin(Math.PI * u).toFixed(3);
    }
  }

  let activeCaption = '';
  let activeChapter = '';
  function paintCaption(t) {
    let current = spec.captions[0];
    for (const item of spec.captions) if (t >= item.t) current = item;
    if (current.text !== activeCaption) {
      activeCaption = current.text;
      captionEl.textContent = current.text;
    }
    const chapter = [...spec.chapters].reverse().find(item => item.t <= t) || spec.chapters[0];
    if (chapter.name !== activeChapter) {
      activeChapter = chapter.name;
      chapterEl.textContent = chapter.name;
      let activeButton = null;
      for (const button of jumpButtons) {
        const active = button.textContent.trim() === chapter.name;
        button.toggleAttribute('aria-current', active);
        if (active) activeButton = button;
      }
      if (activeButton && linkEl) {
        linkEl.setAttribute('href', activeButton.dataset.filmChapterLink);
        if (linkText) linkText.textContent = activeButton.dataset.filmLinkLabel;
      }
    }
  }

  let elapsed = 0;
  let playing = true;
  let raf = null;
  let previous = null;

  function draw() {
    paintCamera(elapsed);
    for (const el of trackEls) {
      const tracks = spec.tracks[el.dataset.track];
      if (tracks) paintTrack(el, tracks, elapsed);
    }
    paintPulses(elapsed);
    paintGlints(elapsed);
    paintCaption(elapsed);
    range.value = elapsed.toFixed(2);
    range.style.setProperty('--film-progress', `${(elapsed / duration) * 100}%`);
  }

  let inView = true;
  function schedule() {
    if (playing && inView && !document.hidden) {
      if (raf === null) raf = requestAnimationFrame(tick);
    } else {
      if (raf !== null) cancelAnimationFrame(raf);
      raf = null;
      previous = null;
    }
  }

  function setPlaying(value) {
    playing = value;
    const label = value ? 'Pause animation' : 'Play animation';
    play.setAttribute('aria-label', label);
    play.title = label;
    figure.toggleAttribute('data-playing', value);
    previous = null;
    schedule();
  }

  function tick(timestamp) {
    raf = null;
    if (previous !== null) elapsed = Math.min(duration, elapsed + (timestamp - previous) / 1000);
    previous = timestamp;
    draw();
    if (elapsed >= duration) setPlaying(false);
    else schedule();
  }

  play.addEventListener('click', () => {
    if (!playing && elapsed >= duration) {
      elapsed = 0;
      draw();
    }
    setPlaying(!playing);
  });
  replay.addEventListener('click', () => {
    elapsed = 0;
    draw();
    setPlaying(true);
  });
  range.addEventListener('pointerdown', () => setPlaying(false));
  range.addEventListener('input', () => {
    setPlaying(false);
    elapsed = Number(range.value);
    draw();
  });
  for (const button of jumpButtons) {
    button.addEventListener('click', () => {
      setPlaying(false);
      elapsed = Number(button.dataset.filmJump);
      draw();
    });
  }
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting && entry.intersectionRatio >= .01;
      schedule();
    }, { threshold: [.01] });
    observer.observe(figure.querySelector('.film-viewport'));
  }
  document.addEventListener('visibilitychange', schedule);

  draw();
  controls.hidden = false;
  if (linkEl) linkEl.hidden = false;
  const fallback = figure.querySelector('.stack-fallback');
  if (fallback) fallback.hidden = true;
  setPlaying(true);
})();
