const hero = document.getElementById("hero");
const openButton = document.getElementById("open-invitation");
const openStatus = document.getElementById("open-status");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

function scrollToNextSection() {
  const nextSection = document.getElementById("family") || hero.nextElementSibling;
  if (nextSection) nextSection.scrollIntoView({ behavior: reduceMotion.matches ? "auto" : "smooth" });
}

function unlockInvitation() {
  hero.classList.add("is-opened");
  document.body.classList.remove("is-locked");
  document.body.classList.add("is-opened");
  openStatus.textContent = "La invitación está abierta.";
}

function revealCoverFromLetter() {
  const screen = document.getElementById("envelope-screen");
  const letter = screen?.querySelector(".envelope-letter");
  const artwork = hero.querySelector(".hero-artwork");
  if (!screen || !letter || !artwork || reduceMotion.matches) {
    unlockInvitation();
    window.scrollTo(0, 0);
    screen?.remove();
    return;
  }

  const start = letter.getBoundingClientRect();
  document.body.classList.add("is-revealing-cover");
  unlockInvitation();
  window.scrollTo(0, 0);
  const target = artwork.getBoundingClientRect();
  const cover = artwork.cloneNode(true);
  cover.removeAttribute("id");
  cover.querySelectorAll("[id]").forEach(node => node.removeAttribute("id"));
  cover.setAttribute("aria-hidden", "true");
  const scale = Math.min(start.width / target.width, start.height / target.height);
  const dx = start.left + start.width / 2 - target.left - target.width / 2;
  const dy = start.top + start.height / 2 - target.top - target.height / 2;
  Object.assign(cover.style, {
    position: "fixed", zIndex: "101", margin: "0", pointerEvents: "none",
    left: target.left + "px", top: target.top + "px",
    width: target.width + "px", height: target.height + "px",
    aspectRatio: "auto", transformOrigin: "center center", willChange: "transform, opacity"
  });
  document.body.append(cover);
  screen.classList.add("is-leaving");
  const zoom = cover.animate([
    { transform: `translate3d(${dx}px, ${dy}px, 0) scale(${scale})`, opacity: .6 },
    { offset: .22, opacity: 1 },
    { transform: "translate3d(0, 0, 0) scale(1)", opacity: 1 }
  ], { duration: 1550, easing: "cubic-bezier(.35,0,.2,1)", fill: "forwards" });
  zoom.finished.catch(() => {}).finally(() => {
    screen.remove();
    cover.remove();
    document.body.classList.remove("is-revealing-cover");
  });
}

openButton.addEventListener("click", () => {
  if (openButton.classList.contains("is-opening")) return;
  openButton.classList.add("is-opening");
  openButton.setAttribute("aria-pressed", "true");
  window.setTimeout(revealCoverFromLetter, reduceMotion.matches ? 80 : 2150);
}, { once: true });

// Las imágenes tienen src y dimensiones desde el HTML. Recuperar fallos de red sin
// dejar el texto de una sección sobre un fondo vacío.
function recoverIllustration(image) {
  if (!(image instanceof HTMLImageElement) || image.dataset.recovery === 'done') return;
  const stage = image.dataset.recovery;
  if (!stage) {
    const source = image.getAttribute('src');
    if (!source || source.startsWith('data:')) return;
    image.dataset.recoverySource = new URL(source, location.href).href;
    if (image.dataset.fallback) {
      image.dataset.recovery = 'fallback';
      image.removeAttribute('srcset');
      image.removeAttribute('sizes');
      image.src = image.dataset.fallback;
      return;
    }
  }
  if (stage !== 'retry') {
    image.dataset.recovery = 'retry';
    window.setTimeout(() => {
      const url = new URL(image.dataset.recoverySource, location.href);
      url.searchParams.set('retry', '1');
      image.removeAttribute('srcset');
      image.src = url.href;
    }, 800);
    return;
  }
  image.dataset.recovery = 'done';
  const preview = image.style.getPropertyValue('--image-preview');
  if (preview && image.parentElement) {
    image.parentElement.style.setProperty('--section-preview', preview);
    image.parentElement.classList.add('has-section-preview');
    image.classList.add('image-unavailable');
  }
}

document.addEventListener('error', event => recoverIllustration(event.target), true);
document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('img[src]').forEach(image => {
    if (image.complete && !image.naturalWidth) recoverIllustration(image);
  });
  const family = document.querySelector('.family-artwork > img');
  const prepareFirst = () => {
    if (family && !family.complete) family.fetchPriority = 'high';
  };
  openButton.addEventListener('click', prepareFirst, { once: true });
});
