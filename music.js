(() => {
  const audio = document.getElementById("invitation-music");
  const musicButton = document.getElementById("music-toggle");
  const openButton = document.getElementById("open-invitation");
  if (!audio || !musicButton || !openButton) return;

  audio.loop = true;
  audio.volume = 0.5;
  audio.pause();
  const resetPlayback = () => {
    if (audio.readyState > 0) audio.currentTime = 0;
  };
  let startedFromOpen = false;

  function updateMusicButton() {
    const playing = !audio.paused && !audio.ended;
    musicButton.classList.toggle("is-playing", playing);
    musicButton.setAttribute("aria-pressed", String(playing));
    musicButton.setAttribute("aria-label", playing ? "Pausar música" : "Reproducir música");
  }

  function attemptPlayback() {
    if (!audio.getAttribute("src") && audio.dataset.src) {
      audio.src = audio.dataset.src;
    }
    const playPromise = audio.play();
    if (playPromise && typeof playPromise.catch === "function") {
      playPromise.catch(updateMusicButton);
    }
  }

  audio.addEventListener("play", updateMusicButton);
  audio.addEventListener("pause", updateMusicButton);
  audio.addEventListener("ended", updateMusicButton);

  openButton.addEventListener("click", () => {
    if (startedFromOpen) return;
    startedFromOpen = true;
    resetPlayback();
    attemptPlayback();
  });

  let tapAnimation;
  musicButton.addEventListener("click", () => {
    if (window.matchMedia('(max-width: 640px)').matches &&
        !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      tapAnimation?.cancel();
      tapAnimation = musicButton.animate(
        [{ scale: '1' }, { scale: '1.14', offset: .4 }, { scale: '1' }],
        { duration: 230, easing: 'ease-out' }
      );
    }
    if (document.body.classList.contains("is-locked")) return;

    if (audio.paused || audio.ended) {
      attemptPlayback();
    } else {
      audio.pause();
    }
  });

  updateMusicButton();
})();
