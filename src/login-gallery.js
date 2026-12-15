const image = document.querySelector('#login-hero-image');
const caption = document.querySelector('#login-hero-caption');
const controls = document.querySelector('#login-hero-controls');
const status = document.querySelector('#login-hero-status');

if (image && caption && controls && status) {
  const photos = {
    apartment: { src: image.getAttribute('src'), alt: image.alt, caption: caption.textContent },
    house: {
      src: '/login/casa.webp',
      alt: 'Casa contemporánea de dos pisos con celosías de madera y un jardín al atardecer.',
      caption: '02 / Casa · Fachada',
    },
  };
  let active = 'apartment';
  let request = 0;
  controls.hidden = false;
  image.addEventListener('error', () => { image.hidden = true; });
  if (image.complete && !image.naturalWidth) image.hidden = true;

  controls.addEventListener('click', async (event) => {
    const button = event.target.closest('[data-login-photo]');
    if (!button) return;
    const key = button.dataset.loginPhoto;
    const photo = photos[key];
    if (!photo) return;
    const current = ++request;
    status.textContent = '';
    if (active === key && !image.hidden) return;

    const next = new Image();
    next.src = photo.src;
    try {
      await next.decode();
    } catch {
      if (current === request) status.textContent = 'No se pudo cargar la imagen. Puedes intentar de nuevo.';
      return;
    }
    if (current !== request) return;
    active = key;
    image.src = photo.src;
    image.alt = photo.alt;
    image.hidden = false;
    caption.textContent = photo.caption;
    for (const option of controls.querySelectorAll('[data-login-photo]')) {
      option.setAttribute('aria-pressed', String(option.dataset.loginPhoto === active));
    }
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      for (const animation of image.getAnimations()) animation.cancel();
      image.animate([{opacity: .5}, {opacity: 1}], {duration: 220, easing: 'ease-out'});
    }
  });
}
