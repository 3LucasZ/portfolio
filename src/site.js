const revealSections = [...document.querySelectorAll('.experience')];
const revealVisible = () => {
  const limit = window.innerHeight * 0.94;
  for (const section of revealSections) {
    if (section.classList.contains('is-visible')) continue;
    const rect = section.getBoundingClientRect();
    if (rect.top < limit && rect.bottom > 0) section.classList.add('is-visible');
  }
};
revealSections.forEach(section => {
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return;
      section.classList.add('is-visible');
      observer.disconnect();
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    observer.observe(section);
  } else {
    section.classList.add('is-visible');
  }
});
window.addEventListener('pageshow', revealVisible);
revealVisible();
document.querySelectorAll('[data-compare]').forEach(figure => {
  const range = figure.querySelector('input[type="range"]');
  const image = figure.querySelector('.compare-image');
  const sync = () => {
    figure.style.setProperty('--cut', range.value + '%');
    range.setAttribute('aria-valuetext', `${range.value}% ${figure.dataset.compare}`);
  };
  const pointToValue = event => {
    const bounds = image.getBoundingClientRect();
    range.value = Math.round(100 * (event.clientX - bounds.left) / bounds.width);
    sync();
  };

  sync();
  range.hidden = false;
  figure.dataset.active = '';
  range.addEventListener('input', sync);
  image.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    image.setPointerCapture(event.pointerId);
    pointToValue(event);
  });
  image.addEventListener('pointermove', event => {
    if (image.hasPointerCapture(event.pointerId)) pointToValue(event);
  });
  image.addEventListener('dragstart', event => event.preventDefault());
});

const shotLinks = [...document.querySelectorAll('[data-expand]')];
if (shotLinks.length) {
  const dialog = document.createElement('dialog');
  dialog.className = 'shot-dialog';
  dialog.setAttribute('aria-label', 'Expanded profiler screenshot');
  dialog.innerHTML = `<div class="shot-dialog-bar">
      <p class="shot-dialog-caption"></p>
      <div class="shot-dialog-actions">
        <a class="shot-dialog-original" target="_blank" rel="noopener">Open original <span class="arrow" aria-hidden="true">↗</span></a>
        <button class="shot-dialog-close" type="button">Close <span aria-hidden="true">×</span></button>
      </div>
    </div>
    <div class="shot-dialog-scroll" tabindex="0"><img alt=""></div>`;
  document.body.append(dialog);
  const caption = dialog.querySelector('.shot-dialog-caption');
  const original = dialog.querySelector('.shot-dialog-original');
  const scroll = dialog.querySelector('.shot-dialog-scroll');
  const image = dialog.querySelector('img');
  const close = dialog.querySelector('.shot-dialog-close');
  const openShot = link => {
    if (typeof dialog.showModal !== 'function') {
      window.open(link.href, '_blank', 'noopener');
      return;
    }
    const source = link.querySelector('img');
    image.src = link.href;
    image.alt = source ? source.alt : '';
    image.width = source?.naturalWidth || Number(source?.getAttribute('width')) || 0;
    image.height = source?.naturalHeight || Number(source?.getAttribute('height')) || 0;
    caption.textContent = link.dataset.caption || '';
    original.href = link.href;
    scroll.scrollLeft = 0;
    scroll.scrollTop = 0;
    dialog.showModal();
  };
  shotLinks.forEach(link => link.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    event.preventDefault();
    openShot(link);
  }));
  close.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener('close', () => {
    image.removeAttribute('src');
    image.alt = '';
    image.removeAttribute('width');
    image.removeAttribute('height');
  });
}
