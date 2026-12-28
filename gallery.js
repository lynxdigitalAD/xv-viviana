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
  function showPhoto(direction) {
    current = (current + direction + photos.length) % photos.length;
    photo.src = photos[current];
    photo.alt = `Foto ${current + 1} de ${photos.length} de Viviana`;
    status.textContent = `Foto ${current + 1} de ${photos.length}`;
  }
  document.getElementById("gallery-previous").addEventListener("click", () => showPhoto(-1));
  document.getElementById("gallery-next").addEventListener("click", () => showPhoto(1));
  showPhoto(0);
})();
