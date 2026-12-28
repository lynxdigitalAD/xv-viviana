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

// Cargar las ilustraciones por proximidad a la sección visible.
document.addEventListener("DOMContentLoaded", () => {
  function loadImage(image) {
    if (!image.dataset.src) return;
    if (image.dataset.srcset) {
      image.sizes = image.dataset.sizes || "100vw";
      image.srcset = image.dataset.srcset;
      delete image.dataset.srcset;
      delete image.dataset.sizes;
    }
    image.src = image.dataset.src;
    delete image.dataset.src;
  }

  document.addEventListener("error", (event) => {
    const image = event.target;
    if (image instanceof HTMLImageElement && image.dataset.fallback) {
      const fallback = image.dataset.fallback;
      delete image.dataset.fallback;
      image.removeAttribute("srcset");
      image.removeAttribute("sizes");
      image.src = fallback;
    }
  }, true);

  const images = [...document.querySelectorAll("img[data-src]")];
  const firstImages = [...document.querySelectorAll(
    "#family img[data-src], .section-transition--cover img[data-src]"
  )];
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
    }, { rootMargin: "700px 0px" });
    images.forEach((image) => observer.observe(image));
  } else {
    images.forEach(loadImage);
  }

  openButton.addEventListener("click", prepareFirst, { once: true });
});
