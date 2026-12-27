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

openButton.addEventListener("click", () => {
  unlockInvitation();
  openButton.setAttribute("aria-pressed", "true");
  window.requestAnimationFrame(() => window.requestAnimationFrame(scrollToNextSection));
}, { once: true });

// Cargar las ilustraciones cercanas después de que exista el documento.
document.addEventListener("DOMContentLoaded", () => {
  function loadImage(image) {
    if (!image.dataset.src) return;
    image.src = image.dataset.src;
    delete image.dataset.src;
  }

  document.addEventListener("error", (event) => {
    const image = event.target;
    if (image instanceof HTMLImageElement && image.dataset.fallback) {
      const fallback = image.dataset.fallback;
      delete image.dataset.fallback;
      image.src = fallback;
    }
  }, true);

  const images = [...document.querySelectorAll("img[data-src]")];
  const firstImages = [...document.querySelectorAll(
    "#family img[data-src], .section-transition--cover img[data-src]"
  )];
  let warming = false;

  // Priorizar la primera sección y preparar el resto sin saturar la conexión.
  function warmRemaining() {
    if (warming) return;
    warming = true;
    const queue = images.filter((image) => image.dataset.src);
    let active = 0;
    function next() {
      while (active < 3 && queue.length) {
        const image = queue.shift();
        if (!image.dataset.src) continue;
        active += 1;
        const done = () => {
          image.removeEventListener("load", done);
          image.removeEventListener("error", done);
          active -= 1;
          next();
        };
        image.addEventListener("load", done, { once: true });
        image.addEventListener("error", done, { once: true });
        image.fetchPriority = "low";
        loadImage(image);
        if (image.complete) done();
      }
    }
    next();
  }

  const cover = document.querySelector(".hero-image");
  const prepareFirst = () => firstImages.forEach(loadImage);
  if (cover?.complete) prepareFirst();
  else cover?.addEventListener("load", prepareFirst, { once: true });

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(({ target, isIntersecting }) => {
        if (!isIntersecting) return;
        loadImage(target);
        observer.unobserve(target);
      });
    }, { rootMargin: "1600px 0px" });
    images.forEach((image) => observer.observe(image));
  } else {
    images.forEach(loadImage);
  }

  openButton.addEventListener("click", () => {
    prepareFirst();
    if ("requestIdleCallback" in window) window.requestIdleCallback(warmRemaining, { timeout: 700 });
    else window.setTimeout(warmRemaining, 100);
  }, { once: true });
});
