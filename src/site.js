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
