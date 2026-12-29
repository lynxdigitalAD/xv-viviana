(() => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const titles = [
    ['.hero-emblem', 'cover', [[.17,.43],[.39,.39],[.62,.57],[.27,.70],[.50,.83],[.72,.43]]],
    ['.countdown-title-image', 'countdown', [[.14,.34],[.49,.23],[.27,.61],[.77,.57],[.50,.88],[.61,.34]]],
    ['.maps-reception-art', 'reception', [[.12,.49],[.28,.27],[.50,.20],[.72,.27],[.88,.49],[.50,.80]]],
    ['.itinerary-title', 'itinerary', [[.12,.44],[.48,.20],[.35,.51],[.71,.49],[.50,.80],[.23,.60]]],
    ['.dress-code-title', 'dress', [[.50,.15],[.35,.39],[.69,.53],[.25,.69],[.50,.88],[.59,.66]]]
  ];
  for (const [selector, theme, points] of titles) {
    const img = document.querySelector(selector);
    if (!img) continue;
    const layer = document.createElement('span');
    layer.className = 'art-glints art-glints--' + theme;
    layer.setAttribute('aria-hidden', 'true');
    for (const [index, point] of points.entries()) {
      const glint = document.createElement('i');
      glint.className = 'art-glint';
      glint.style.setProperty('--x', point[0] * 100 + '%');
      glint.style.setProperty('--y', point[1] * 100 + '%');
      glint.style.setProperty('--delay', (-index * .83) + 's');
      glint.style.setProperty('--duration', (3.4 + (index % 3) * .47) + 's');
      layer.append(glint);
    }
    const parent = img.parentElement;
    parent.append(layer);
    function position() {
      const image = img.getBoundingClientRect(), box = parent.getBoundingClientRect();
      layer.style.left = (image.left - box.left) + 'px';
      layer.style.top = (image.top - box.top) + 'px';
      layer.style.width = image.width + 'px';
      layer.style.height = image.height + 'px';
    }
    if ('ResizeObserver' in window) {
      const observer = new ResizeObserver(position);
      observer.observe(img);
      observer.observe(parent);
    }
    img.addEventListener('load', position);
    window.addEventListener('resize', position, { passive: true });
    position();
  }
})();

/* Suspend decorative animations outside the visible area. */
if ("IntersectionObserver" in window) {
  const sections = document.querySelectorAll("main section");
  const visibility = new IntersectionObserver(entries => {
    for (const entry of entries) {
      entry.target.classList.toggle("is-visual-offscreen", !entry.isIntersecting);
    }
  }, { rootMargin: "250px 0px" });
  sections.forEach(section => visibility.observe(section));
}
