const hero = document.querySelector('#login-hero');
if (hero) {
  const image = hero.querySelector('#login-hero-image');
  const caption = hero.querySelector('#login-hero-caption');
  const controls = hero.querySelector('#login-hero-controls');
  const status = hero.querySelector('#login-hero-status');
  const start = hero.querySelector('#login-tour-start');
  const pin = hero.querySelector('#login-tour-window');
  const exercise = document.querySelector('#login-tour-exercise');
  const title = exercise.querySelector('#login-tour-title');
  const feedback = exercise.querySelector('#login-tour-feedback');
  const photos = {
    house: [image.getAttribute('src'), image.alt, caption.textContent],
    apartment: ['/login/apartamento.webp', 'Sala de un apartamento con ventanales hacia una ciudad entre montañas.', 'Apartamento · Interior'],
    inside: ['/login/casa-sala.webp', 'Sala de la casa al atardecer, con un ventanal hacia el jardín y lámparas encendidas.', 'Casa · Sala'],
  };
  const replies = {
    photo: 'La foto mezcla luz natural y artificial. No te muestra cómo cambia la luz a lo largo del día.',
    evidence: 'Bien: distingues lo que ves de lo que falta comprobar. La orientación y una visita en otro horario te ayudan a evaluar la luz natural.',
    size: 'El tamaño del vidrio no basta. La orientación, los árboles o los edificios cercanos pueden limitar la luz.',
  };
  let active = 'house';
  let request = 0;
  controls.hidden = false;

  function closeExercise(returnFocus = false) {
    exercise.hidden = true;
    pin.setAttribute('aria-expanded', 'false');
    if (returnFocus && !pin.hidden) pin.focus();
  }
  image.addEventListener('error', () => { image.hidden = true; });
  if (image.complete && !image.naturalWidth) image.hidden = true;

  async function showScene(key, enteredWithTourControl) {
    if (!Object.hasOwn(photos, key)) return;
    const current = ++request;
    status.textContent = '';
    if (active === key && !image.hidden) return;
    const [src, alt, label] = photos[key];
    status.textContent = key === 'inside' ? 'Abriendo la sala…' : 'Cargando imagen…';
    const next = new Image();
    next.src = src;
    try {
      await next.decode();
    } catch {
      if (current === request) status.textContent = 'No se pudo cargar esta vista. Puedes reintentar o iniciar sesión.';
      return;
    }
    if (current !== request) return;
    status.textContent = '';
    closeExercise();
    active = key;
    image.src = src;
    image.alt = alt;
    image.hidden = false;
    caption.textContent = label;
    hero.dataset.scene = key;
    pin.hidden = key !== 'inside';
    start.hidden = key === 'apartment';
    start.dataset.loginPhoto = key === 'inside' ? 'house' : 'inside';
    start.textContent = key === 'inside' ? '← Volver a la fachada' : 'Entrar a la casa →';
    for (const button of controls.querySelectorAll('[aria-pressed][data-login-photo]')) {
      button.setAttribute('aria-pressed', String(button.dataset.loginPhoto === (key === 'inside' ? 'house' : key)));
    }
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches && typeof image.animate === 'function') {
      for (const animation of image.getAnimations()) animation.cancel();
      image.animate([{opacity: .54}, {opacity: 1}], {duration: 210, easing: 'ease-out'});
    }
    if (key === 'inside' && enteredWithTourControl && document.activeElement === start) pin.focus({preventScroll: true});
  }

  controls.addEventListener('click', (event) => {
    const button = event.target.closest('[data-login-photo]');
    if (button) void showScene(button.dataset.loginPhoto, button === start);
  });
  pin.addEventListener('click', () => {
    if (!exercise.hidden) return closeExercise(true);
    exercise.hidden = false;
    pin.setAttribute('aria-expanded', 'true');
    title.focus();
  });
  exercise.addEventListener('click', (event) => {
    if (event.target.closest('#login-tour-close')) return closeExercise(true);
    if (event.target.closest('#login-tour-to-auth')) {
      document.querySelector('#auth-email')?.focus();
      return;
    }
    const answer = event.target.closest('[data-entrance-answer]');
    if (!answer || !Object.hasOwn(replies, answer.dataset.entranceAnswer)) return;
    for (const choice of exercise.querySelectorAll('[data-entrance-answer]')) {
      choice.setAttribute('aria-pressed', String(choice === answer));
    }
    feedback.textContent = replies[answer.dataset.entranceAnswer];
  });
  exercise.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || exercise.hidden) return;
    event.preventDefault();
    closeExercise(true);
  });
}
