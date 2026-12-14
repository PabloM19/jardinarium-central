const banner = document.querySelector('.archive-banner');
if (banner) {
  const slides = [...banner.querySelectorAll('[data-archive-slide]')];
  let active = 0;
  for (const button of banner.querySelectorAll('[data-archive-step]')) {
    button.hidden = slides.length < 2;
    button.addEventListener('click', () => {
      slides[active].hidden = true;
      active = (active + Number(button.dataset.archiveStep) + slides.length) % slides.length;
      slides[active].hidden = false;
    });
  }
}

for (const toggle of document.querySelectorAll('.elementor-menu-toggle')) {
  const menu = toggle.nextElementSibling;
  if (!menu?.matches('.elementor-nav-menu--dropdown')) continue;
  function changeMenu() {
    const open = toggle.getAttribute('aria-expanded') !== 'true';
    toggle.setAttribute('aria-expanded', String(open));
    toggle.classList.toggle('elementor-active', open);
    menu.setAttribute('aria-hidden', String(!open));
  }
  toggle.addEventListener('click', changeMenu);
  toggle.addEventListener('keydown', (event) => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
    changeMenu();
  });
}

for (const button of document.querySelectorAll('.elementor-swiper-button')) {
  const track = button.parentElement.querySelector('.swiper-wrapper');
  if (!track) continue;
  const direction = button.classList.contains('elementor-swiper-button-prev') ? -1 : 1;
  button.addEventListener('click', () => track.scrollBy({ left: direction * track.clientWidth }));
}
