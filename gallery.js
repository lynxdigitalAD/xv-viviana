(() => {
  const gallery = document.getElementById("photo-gallery");
  if (!gallery) return;
  const photos = [
    "assets/optimized/gallery-viviana/galeria1.webp",
    "assets/optimized/gallery-viviana/galeria2.webp",
    "assets/optimized/gallery-viviana/galeria3.webp",
    "assets/optimized/gallery-viviana/galeria4.webp",
    "assets/optimized/gallery-viviana/galeria5.webp",
    "assets/ana/galeria6.jpeg",
    "assets/optimized/gallery-viviana/galeria7.webp",
    "assets/optimized/gallery-viviana/codigo-vestimenta.webp",
    "assets/optimized/gallery-viviana/familia.webp"
  ];
  const photo = document.getElementById("gallery-current-photo");
  const status = document.getElementById("gallery-status");
  let current = 0;
  const motionAllowed = () => !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let photoAnimation;
  function animatePhoto() {
    if (!motionAllowed()) return;
    photoAnimation?.cancel();
    photoAnimation = photo.animate(
      [{ opacity: .35, transform: 'scale(.985)' }, { opacity: 1, transform: 'scale(1)' }],
      { duration: 260, easing: 'ease-out' }
    );
  }
  photo.addEventListener('load', animatePhoto);
  function animateButton(button) {
    if (!motionAllowed()) return;
    button.getAnimations().forEach(animation => animation.cancel());
    button.animate(
      [{ scale: '1' }, { scale: '1.13', offset: .4 }, { scale: '1' }],
      { duration: 240, easing: 'ease-out' }
    );
  }
  let request = 0;
  function showPhoto(direction) {
    current = (current + direction + photos.length) % photos.length;
    const index = current;
    const generation = ++request;
    const nextPhoto = new Image();
    nextPhoto.onload = () => {
      if (generation !== request) return;
      photo.src = photos[index];
      photo.alt = `Foto ${index + 1} de ${photos.length} de Viviana`;
      status.textContent = `Foto ${index + 1} de ${photos.length}`;
    };
    nextPhoto.onerror = () => {
      if (generation !== request) return;
      current = Number(photo.alt.match(/Foto (\d+)/)?.[1] || 1) - 1;
      status.textContent = 'No se pudo cargar la foto. Inténtalo de nuevo.';
    };
    nextPhoto.src = photos[index];
  }
  const previous = document.getElementById("gallery-previous");
  const next = document.getElementById("gallery-next");
  previous.addEventListener("click", () => { animateButton(previous); showPhoto(-1); });
  next.addEventListener("click", () => { animateButton(next); showPhoto(1); });
  status.textContent = `Foto 1 de ${photos.length}`;
})();
