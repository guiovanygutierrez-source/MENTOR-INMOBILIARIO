import {makeDoorwayRenderer} from './login-portal.js';

const screen = document.querySelector('#auth-screen');
const track = document.querySelector('#login-film-track');
const film = document.querySelector('#login-film');

if (screen && track && film) {
  const facade = film.querySelector('#login-scene-facade');
  const door = film.querySelector('#login-scene-door');
  const room = film.querySelector('#login-scene-room');
  const portal = film.querySelector('#login-film-portal');
  const paintDoorway = makeDoorwayRenderer(portal);
  const stage = film.querySelector('#login-film-stage');
  const title = film.querySelector('#login-film-headline');
  const detail = film.querySelector('#login-film-detail');
  const hint = film.querySelector('#login-film-hint');
  const skip = film.querySelector('#login-film-skip');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const ready = new WeakSet();
  const requested = new WeakSet();
  const captions = [
    ['01 / FACHADA', 'Aprende a mirar\nuna propiedad.', 'Una visita ilustrativa. El inmueble es ficticio.', 'Desplázate para entrar ↓'],
    ['02 / ENTRADA', 'Cruza la entrada.', 'Sigue el camino hasta cruzar el umbral.', 'Sigue hacia la sala ↓'],
    ['03 / SALA', 'Mira hacia la luz.', 'Ves luz en esta escena. ¿Cómo comprobarías si también entra por la mañana?', 'Recorrido completo'],
  ];
  const clamp = n => Math.max(0, Math.min(1, n));
  const smooth = (a, b, p) => {
    const t = clamp((p - a) / (b - a));
    return t * t * (3 - 2 * t);
  };
  let frame = 0;
  let lastScene = -1;
  let bypass = false;
  let wasVisible = false;

  function markFrame() {
    if (!frame) frame = requestAnimationFrame(render);
  }
  function requestScene(image) {
    if (requested.has(image)) return;
    requested.add(image);
    image.addEventListener('load', () => { ready.add(image); markFrame(); }, {once:true});
    image.src = image.dataset.src;
    if (image.complete && image.naturalWidth) { ready.add(image); markFrame(); }
  }
  function showCaption(index) {
    if (index === lastScene) return;
    lastScene = index;
    const copy = captions[index];
    film.dataset.scene = ['facade','door','room'][index];
    stage.textContent = copy[0];
    title.textContent = copy[1];
    detail.textContent = copy[2];
    hint.textContent = copy[3];
  }
  function render() {
    frame = 0;
    const visible = document.body.classList.contains('auth-required') && !screen.classList.contains('hidden');
    if (!visible && wasVisible) bypass = false;
    wasVisible = visible;
    const motion = visible && !reduced.matches && !bypass;
    screen.classList.toggle('cinematic-enabled', motion);
    if (!motion) {
      film.style.setProperty('--tour-progress', 0);
      for (const image of [facade, door, room, portal]) image.removeAttribute('style');
      showCaption(0);
      return;
    }

    const bounds = track.getBoundingClientRect();
    const p = clamp(((Number.parseFloat(getComputedStyle(film).top) || 0) - bounds.top) / Math.max(1, track.offsetHeight - film.offsetHeight));
    // Native scrolling owns the timeline; rendering never cancels wheel or touch events.
    if (p > .015) {
      requestScene(door);
      requestScene(room);
    }
    film.style.setProperty('--tour-progress', p);
    const a = smooth(0,.54,p), b = smooth(.19,.73,p), c = smooth(.52,1,p);
    const hasDoor = ready.has(door);
    const doorFade = hasDoor ? smooth(.22,.48,p) : 0;
    const roomFade = ready.has(room) ? smooth(hasDoor ? .58 : .34, hasDoor ? .83 : .72, p) : 0;

    facade.style.transform = 'translate3d('+(-17*a)+'%,'+(-7*a)+'%,0) scale('+(1+(.68*a))+')';
    door.style.transform = 'translate3d('+(-5*b)+'%,'+(-4*b)+'%,0) scale('+(1.035+.37*b)+')';
    room.style.transform = 'translate3d('+(3*(1-c))+'%,'+(-2*c)+'%,0) scale('+(1.075+.17*c)+')';
    const composited = doorFade > 0 && paintDoorway?.(door,ready.has(room) ? room : null,p);
    portal.style.opacity = composited ? doorFade : 0;
    door.style.opacity = composited ? 0 : doorFade;
    room.style.opacity = composited ? 0 : roomFade;
    // Keep the last available image visible on slow or failed image requests.
    showCaption(roomFade >= .52 ? 2 : doorFade >= .52 ? 1 : 0);
  }

  skip?.addEventListener('click', event => {
    const email = document.querySelector('#auth-email');
    if (!email) return;
    event.preventDefault();
    bypass = true;
    render();
    email.focus({preventScroll:true});
    email.scrollIntoView({block:'center',behavior:'instant'});
  });
  window.addEventListener('scroll', markFrame, {passive:true});
  window.addEventListener('resize', markFrame, {passive:true});
  reduced.addEventListener('change', markFrame);
  const auth = new MutationObserver(markFrame);
  auth.observe(document.body, {attributes:true,attributeFilter:['class']});
  auth.observe(screen, {attributes:true,attributeFilter:['class']});
  render();
}
