(() => {
  const figure = document.querySelector('[data-stack-film]');
  if (!figure) return;

  const svg = figure.querySelector('.film-svg');
  const spec = JSON.parse(figure.querySelector('[data-film-spec]').textContent);
  const duration = spec.duration;

  const cameraEl = svg.querySelector('[data-camera]');
  const trackEls = [...svg.querySelectorAll('[data-track]')];
  const pulseEls = [...svg.querySelectorAll('[data-pulse]')];
  const glintEls = [...svg.querySelectorAll('[data-glint]')];

  const controls = figure.querySelector('[data-film-controls]');
  const range = figure.querySelector('[data-film-range]');
  const play = figure.querySelector('[data-film-play]');
  const replay = figure.querySelector('[data-film-replay]');
  const jumpButtons = [...figure.querySelectorAll('[data-film-jump]')];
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
  const near = (a, b) => Array.isArray(a) ? a.every((v, i) => Math.abs(v - b[i]) < 1e-6) : Math.abs(a - b) < 1e-6;

  /* Deterministic keyframe sampling: [time, value, ease]. Easing is explicit and
     defaults to linear, so a value only moves when a keyframe says it should. */
  function sample(keys, t) {
    if (t <= keys[0][0]) return keys[0][1];
    const last = keys[keys.length - 1];
    if (t >= last[0]) return last[1];
    let i = 1;
    while (i < keys.length && keys[i][0] <= t) i++;
    const [t0, v0] = keys[i - 1];
    const [t1, v1, easing = 'linear'] = keys[i];
    if (near(v0, v1)) return v0;
    const u = (t - t0) / (t1 - t0);
    return interp(v0, v1, (ease[easing] || ease.linear)(clamp(u)));
  }

  function pathFrom(values) {
    return `M${values[0].toFixed(2)} ${values[1].toFixed(2)}C${values[2].toFixed(2)} ${values[3].toFixed(2)},${values[4].toFixed(2)} ${values[5].toFixed(2)},${values[6].toFixed(2)} ${values[7].toFixed(2)}`;
  }

  function transformString(x, y, s) {
    let out = `translate(${(x ?? 0).toFixed(2)} ${(y ?? 0).toFixed(2)})`;
    if (s !== undefined) out += ` scale(${s.toFixed(4)})`;
    return out;
  }

  /* Build a registry once. Static channels are written a single time at init;
     only channels whose keyframes actually change are updated per frame, and
     even then the DOM is touched only when the sampled value changes. */
  const tracked = [];
  for (const el of trackEls) {
    const def = spec.tracks[el.dataset.track];
    if (!def) continue;
    const channels = Object.entries(def).map(([name, keys]) => ({
      name,
      keys,
      animated: keys.length > 1 && keys.some(key => !near(key[1], keys[0][1])),
    }));
    const get = name => channels.find(channel => channel.name === name);
    const entry = { el, moving: false, lastTransform: null, lastO: null, lastD: null, vars: [] };

    for (const name of ['x', 'y', 's']) {
      const channel = get(name);
      if (!channel) continue;
      entry[name] = channel;
      if (channel.animated) entry.moving = true;
      else channel.value = channel.keys[0][1];
    }
    if ((entry.x || entry.y || entry.s) && !entry.moving) {
      const str = transformString(entry.x?.value, entry.y?.value, entry.s?.value);
      el.setAttribute('transform', str);
      entry.lastTransform = str;
    }

    const opacity = get('o');
    if (opacity) {
      entry.o = opacity;
      if (!opacity.animated) el.style.opacity = Number(opacity.keys[0][1]).toFixed(3);
    }
    const d = get('d');
    if (d) {
      entry.d = d;
      if (!d.animated) el.setAttribute('d', pathFrom(d.keys[0][1]));
    }
    for (const channel of channels) {
      if (['x', 'y', 's', 'o', 'd'].includes(channel.name)) continue;
      if (channel.animated) entry.vars.push(channel);
      else el.style.setProperty(`--${channel.name}`, Number(channel.keys[0][1]).toFixed(3));
    }
    tracked.push(entry);
  }

  const pulses = pulseEls.map(el => {
    const pulse = spec.pulses.find(item => item.path === el.dataset.pulse);
    return { el, pulse, d: spec.tracks[pulse.path].d[0][1], active: false };
  });
  const glints = glintEls.map(el => ({ el, glint: spec.glints[Number(el.dataset.glint)], active: false }));

  function cubicPoint(d, u) {
    const [x0, y0, x1, y1, x2, y2, x3, y3] = d;
    const v = 1 - u;
    const a = v * v * v, b = 3 * v * v * u, c = 3 * v * u * u, e = u * u * u;
    return [a * x0 + b * x1 + c * x2 + e * x3, a * y0 + b * y1 + c * y2 + e * y3];
  }

  function paintTrack(entry, t) {
    const { el } = entry;
    if (entry.moving) {
      const x = entry.x ? (entry.x.animated ? sample(entry.x.keys, t) : entry.x.value) : undefined;
      const y = entry.y ? (entry.y.animated ? sample(entry.y.keys, t) : entry.y.value) : undefined;
      const s = entry.s ? (entry.s.animated ? sample(entry.s.keys, t) : entry.s.value) : undefined;
      const str = transformString(x, y, s);
      if (str !== entry.lastTransform) {
        entry.lastTransform = str;
        el.setAttribute('transform', str);
      }
    }
    if (entry.o && entry.o.animated) {
      const str = Number(sample(entry.o.keys, t)).toFixed(3);
      if (str !== entry.lastO) {
        entry.lastO = str;
        el.style.opacity = str;
      }
    }
    if (entry.d && entry.d.animated) {
      const str = pathFrom(sample(entry.d.keys, t));
      if (str !== entry.lastD) {
        entry.lastD = str;
        el.setAttribute('d', str);
      }
    }
    for (const channel of entry.vars) {
      const str = Number(sample(channel.keys, t)).toFixed(3);
      if (str !== channel.last) {
        channel.last = str;
        el.style.setProperty(`--${channel.name}`, str);
      }
    }
  }

  let lastCamera = '';
  function paintCamera(t) {
    const x = sample(spec.camera.x, t);
    const y = sample(spec.camera.y, t);
    const s = sample(spec.camera.s, t);
    const str = `translate(320 215) scale(${s.toFixed(4)}) translate(${(-x).toFixed(2)} ${(-y).toFixed(2)})`;
    if (str !== lastCamera) {
      lastCamera = str;
      cameraEl.setAttribute('transform', str);
    }
  }

  function paintPulses(t) {
    for (const item of pulses) {
      const { el, pulse, d } = item;
      const u = clamp((t - pulse.from) / (pulse.to - pulse.from));
      if (u <= 0 || u >= 1) {
        if (item.active) {
          el.style.opacity = '0';
          item.active = false;
        }
        continue;
      }
      const [x, y] = cubicPoint(d, u);
      el.setAttribute('cx', x.toFixed(2));
      el.setAttribute('cy', y.toFixed(2));
      el.style.opacity = Math.pow(Math.sin(Math.PI * u), .45).toFixed(3);
      item.active = true;
    }
  }

  function paintGlints(t) {
    for (const item of glints) {
      const { el, glint } = item;
      const u = clamp((t - glint.from) / (glint.to - glint.from));
      if (u <= 0 || u >= 1) {
        if (item.active) {
          el.style.opacity = '0';
          item.active = false;
        }
        continue;
      }
      el.setAttribute('cx', mix(glint.x1, glint.x2, u).toFixed(2));
      el.setAttribute('cy', mix(glint.y1, glint.y2, u).toFixed(2));
      el.style.opacity = Math.sin(Math.PI * u).toFixed(3);
      item.active = true;
    }
  }

  let activeChapter = '';
  function paintCaption(t) {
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
    const t = Math.min(duration, Math.max(0, elapsed));
    paintCamera(t);
    for (const entry of tracked) paintTrack(entry, t);
    paintPulses(t);
    paintGlints(t);
    paintCaption(t);
    range.value = t.toFixed(2);
    range.style.setProperty('--film-progress', `${(t / duration) * 100}%`);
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
  const viewport = figure.querySelector('.film-viewport');
  const toggleControls = () => figure.toggleAttribute('data-controls-open');
  viewport.addEventListener('click', toggleControls);
  viewport.addEventListener('keydown', event => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
    toggleControls();
  });
  document.addEventListener('visibilitychange', schedule);
  window.addEventListener('pageshow', () => {
    previous = null;
    const rect = figure.querySelector('.film-viewport').getBoundingClientRect();
    inView = rect.bottom > 0 && rect.top < window.innerHeight;
    draw();
    schedule();
  });

  draw();
  controls.hidden = false;
  if (linkEl) linkEl.hidden = false;
  const fallback = figure.querySelector('.stack-fallback');
  if (fallback) fallback.hidden = true;
  setPlaying(true);
})();
