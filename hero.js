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
  openStatus.textContent = "La invitaciÃ³n estÃ¡ abierta.";
}

openButton.addEventListener("click", () => {
  if (openButton.classList.contains("is-opening")) return;
  openButton.classList.add("is-opening");
  openButton.setAttribute("aria-pressed", "true");
  window.setTimeout(() => {
    unlockInvitation();
    window.requestAnimationFrame(() => window.requestAnimationFrame(scrollToNextSection));
  }, reduceMotion.matches ? 80 : 850);
}, { once: true });


// Las imÃ¡genes tienen src y dimensiones desde el HTML. Recuperar fallos de red sin
// dejar el texto de una secciÃ³n sobre un fondo vacÃ­o.
function recoverIllustration(image) {
  if (!(image instanceof HTMLImageElement) || image.dataset.recovery === 'done') return;
  const fallback = image.dataset.fallback;
  if (fallback && image.dataset.recovery !== 'fallback') {
    image.dataset.recovery = 'fallback';
    image.removeAttribute('srcset');
    image.removeAttribute('sizes');
    image.src = fallback;
    return;
  }
  if (image.dataset.recovery === 'retry') {
    image.dataset.recovery = 'done';
    const preview = image.style.getPropertyValue('--image-preview');
    if (preview && image.parentElement) {
      image.parentElement.style.setProperty('--section-preview', preview);
      image.parentElement.classList.add('has-section-preview');
      image.classList.add('image-unavailable');
    }
    return;
  }
  const source = image.currentSrc || image.src;
  if (!source || source.startsWith('data:')) return;
  image.dataset.recovery = 'retry';
  window.setTimeout(() => {
    const url = new URL(source, location.href);
    url.searchParams.set('retry', '1');
    image.removeAttribute('srcset');
    image.src = url.href;
  }, 800);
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
