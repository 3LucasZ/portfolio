(() => {
  const tour = document.querySelector('[data-stack-tour]');
  if (!tour) return;

  const art = tour.querySelector('.stack-art');
  const iris = art.querySelector('[data-iris]');
  const rim = art.querySelector('[data-iris-rim]');
  const [width, height] = [art.viewBox.baseVal.width, art.viewBox.baseVal.height];
  const center = [width / 2, height / 2];
  const irisExtent = Math.hypot(...center) + 42;
  const controls = tour.querySelector('[data-stack-controls]');
  const range = controls.querySelector('.stack-range');
  const play = controls.querySelector('[data-stack-play]');
  const replay = controls.querySelector('[data-stack-replay]');
  const caption = tour.querySelector('[data-stack-caption]');
  const link = tour.querySelector('[data-stack-link]');
  const linkText = link.querySelector('span');
  const buttons = [...controls.querySelectorAll('[data-chapter-button]')];
  const chapters = new Map(buttons.map(button => [button.dataset.chapterButton, button]));
  const motion = matchMedia('(prefers-reduced-motion: reduce)');

  const numbers = value => value.split(' ').map(Number);
  const clamp = value => Math.min(1, Math.max(0, value));
  const fraction = (value, from, to) => clamp((value - from) / (to - from));
  const ease = value => value * value * (3 - 2 * value);
  const mix = (a, b, value) => a + (b - a) * value;
  const point = (a, b, value) => [mix(a[0], b[0], value), mix(a[1], b[1], value)];
  const opacity = (node, value) => node.setAttribute('opacity', value.toFixed(3));

  let start = 0;
  const shots = [...art.querySelectorAll('[data-shot]')].map(node => {
    const shot = {
      node,
      plane: node.querySelector('[data-plane]'),
      chapter: node.dataset.chapter,
      caption: node.dataset.caption,
      start,
      end: Number(node.dataset.end),
      iris: Number(node.dataset.irisTime),
      frame: node.hasAttribute('data-iris-frame'),
      entry: numbers(node.dataset.entry),
      exit: numbers(node.dataset.exit),
      reveals: [...node.querySelectorAll('[data-reveal]')].map(element => ({
        element, key: numbers(element.dataset.reveal),
      })),
      moves: [...node.querySelectorAll('[data-move]')].map(element => ({
        element, key: numbers(element.dataset.move),
      })),
      pulses: [...node.querySelectorAll('[data-pulse]')].map(element => ({
        path: element.querySelector('path'),
        dot: element.querySelector('circle'),
        key: numbers(element.dataset.pulse),
        length: 0,
      })),
    };
    start = shot.end;
    return shot;
  });
  const duration = shots.at(-1).end;

  function paint(shot, progress) {
    for (const { element, key: [from, to, offset] } of shot.reveals) {
      const phase = ease(fraction(progress, from, to));
      opacity(element, phase);
      if (offset) element.setAttribute('transform', `translate(${((1 - phase) * offset).toFixed(2)} 0)`);
    }
    for (const { element, key: [x, y, targetX, targetY, from, to] } of shot.moves) {
      const phase = fraction(progress, from, to);
      element.setAttribute('transform', `translate(${mix(x, targetX, phase).toFixed(2)} ${mix(y, targetY, phase).toFixed(2)})`);
    }
    for (const pulse of shot.pulses) {
      const phase = fraction(progress, ...pulse.key);
      pulse.path.setAttribute('stroke-dashoffset', (1 - phase).toFixed(4));
      if (phase <= 0 || phase >= 1) {
        opacity(pulse.dot, 0);
        continue;
      }
      pulse.length ||= pulse.path.getTotalLength();
      const position = pulse.path.getPointAtLength(pulse.length * phase);
      pulse.dot.setAttribute('cx', position.x.toFixed(2));
      pulse.dot.setAttribute('cy', position.y.toFixed(2));
      opacity(pulse.dot, Math.sin(Math.PI * phase) ** .52);
    }
  }

  function camera(shot, anchor, target, scale) {
    const x = target[0] - anchor[0] * scale;
    const y = target[1] - anchor[1] * scale;
    shot.plane.setAttribute('transform', `translate(${x.toFixed(3)} ${y.toFixed(3)}) scale(${scale.toFixed(4)})`);
  }

  let shown = [-1, -1];
  function show(index, incoming) {
    if (shown[0] === index && shown[1] === incoming) return;
    shots.forEach(({ node, plane }, shotIndex) => {
      const visible = shotIndex === index || shotIndex === incoming;
      node.setAttribute('display', visible ? 'inline' : 'none');
      plane.removeAttribute('transform');
      plane.style.removeProperty('--stack-annotation');
      if (shotIndex === incoming) node.setAttribute('clip-path', 'url(#stack-iris)');
      else node.removeAttribute('clip-path');
    });
    shown = [index, incoming];
  }

  let activeCaption;
  let activeChapter;
  function setCaption(shot) {
    if (activeCaption !== shot.caption) {
      activeCaption = shot.caption;
      caption.textContent = shot.caption;
    }
    if (activeChapter !== shot.chapter) {
      activeChapter = shot.chapter;
      const chapter = chapters.get(shot.chapter);
      for (const button of buttons) {
        if (button === chapter) button.setAttribute('aria-current', 'step');
        else button.removeAttribute('aria-current');
      }
      link.setAttribute('href', chapter.dataset.href);
      linkText.textContent = chapter.dataset.link;
    }
  }

  let elapsed = 0;
  let playing = !motion.matches;
  let inView = !('IntersectionObserver' in window);
  let raf = null;
  let previousTick = null;
  let frameKey = '';
  let readout = '';

  function draw() {
    const found = shots.findIndex(shot => elapsed < shot.end);
    const index = found < 0 ? shots.length - 1 : found;
    const shot = shots[index];
    const phase = fraction(elapsed, shot.start, shot.end);
    const transition = !motion.matches && shot.iris > 0 ? fraction(elapsed, shot.end - shot.iris, shot.end) : 0;
    const incoming = transition > 0 ? index + 1 : -1;

    show(index, incoming);
    if (motion.matches) {
      // Reduced-motion playback advances through still frames.
      if (frameKey !== `still-${index}`) paint(shot, .94);
      frameKey = `still-${index}`;
    } else {
      paint(shot, phase);
      frameKey = '';
    }

    const drift = shot.iris > 0 ? ease(fraction(elapsed, shot.start, shot.end - shot.iris)) : 0;
    const approach = point(shot.exit, center, .055 * drift);
    const zoom = 1 + .026 * drift;

    if (incoming >= 0) {
      const next = shots[incoming];
      const glide = ease(transition);
      const focus = point(approach, center, glide);
      const radius = irisExtent * transition ** 1.54;
      const shape = shot.frame ? ease(fraction(transition, .13, .82)) : 0;
      const halfWidth = radius * (1 + .13 * shape);
      const corner = radius * (1 - .74 * shape);
      for (const opening of [iris, rim]) {
        opening.setAttribute('x', (focus[0] - halfWidth).toFixed(2));
        opening.setAttribute('y', (focus[1] - radius).toFixed(2));
        opening.setAttribute('width', (2 * halfWidth).toFixed(2));
        opening.setAttribute('height', (2 * radius).toFixed(2));
        opening.setAttribute('rx', corner.toFixed(2));
      }
      opacity(rim, Math.sin(Math.PI * transition) * .59);
      camera(shot, shot.exit, focus, zoom + glide * 1.02);
      shot.plane.style.setProperty('--stack-annotation', (1 - .79 * ease(fraction(transition, .16, .76))).toFixed(3));
      camera(next, point(next.entry, center, glide), focus, mix(.78, 1, glide));
      next.plane.style.setProperty('--stack-annotation', (.25 + .75 * ease(fraction(transition, .24, .83))).toFixed(3));
      paint(next, 0);
      setCaption(transition >= .68 ? next : shot);
    } else {
      if (motion.matches || drift === 0) shot.plane.removeAttribute('transform');
      else camera(shot, shot.exit, approach, zoom);
      opacity(rim, 0);
      setCaption(shot);
    }

    range.value = elapsed.toFixed(2);
    range.style.setProperty('--stack-progress', `${elapsed / duration * 100}%`);
    const seconds = Math.floor(elapsed);
    const valueText = `${seconds} ${seconds === 1 ? 'second' : 'seconds'}, ${chapters.get(activeChapter).textContent}`;
    if (readout !== valueText) {
      range.setAttribute('aria-valuetext', valueText);
      readout = valueText;
    }
  }

  function schedule() {
    if (playing && inView && !document.hidden) {
      if (raf === null) raf = requestAnimationFrame(tick);
    } else {
      if (raf !== null) cancelAnimationFrame(raf);
      raf = null;
      previousTick = null;
    }
  }

  function setPlaying(value) {
    playing = value;
    const label = value ? 'Pause animation' : 'Play animation';
    play.setAttribute('aria-label', label);
    play.title = label;
    tour.toggleAttribute('data-playing', value);
    previousTick = null;
    schedule();
  }

  function tick(timestamp) {
    raf = null;
    if (previousTick !== null) elapsed = Math.min(duration, elapsed + (timestamp - previousTick) / 1000);
    previousTick = timestamp;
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
  for (const button of buttons) {
    button.addEventListener('click', () => {
      setPlaying(false);
      elapsed = Number(button.dataset.inspect);
      draw();
    });
  }
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting && entry.intersectionRatio >= .01;
      schedule();
    }, { threshold: [.01] });
    observer.observe(tour.querySelector('.stack-viewport'));
  }
  document.addEventListener('visibilitychange', schedule);
  motion.addEventListener('change', () => {
    if (motion.matches) setPlaying(false);
    draw();
  });

  draw();
  controls.hidden = false;
  link.hidden = false;
  tour.querySelector('.stack-fallback').hidden = true;
  setPlaying(playing);
})();
