const menuButton = document.querySelector(".menu-toggle");
const navigation = document.querySelector("#site-nav");
const mobileLayout = window.matchMedia("(max-width: 60rem)");

function setMenuOpen(open) {
  menuButton.setAttribute("aria-expanded", String(open));
  navigation.classList.toggle("is-open", open);
}

function syncMenuLayout() {
  menuButton.hidden = !mobileLayout.matches;
  setMenuOpen(false);
}

document.documentElement.classList.add("has-menu");
syncMenuLayout();
mobileLayout.addEventListener("change", syncMenuLayout);

menuButton.addEventListener("click", () => {
  setMenuOpen(menuButton.getAttribute("aria-expanded") === "false");
});

navigation.addEventListener("click", (event) => {
  if (mobileLayout.matches && event.target.closest("a")) {
    setMenuOpen(false);
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && menuButton.getAttribute("aria-expanded") === "true") {
    setMenuOpen(false);
    menuButton.focus();
  }
});

const animations = [...document.querySelectorAll(".motion")];
const animationControl = document.querySelector("[data-animation-control]");

if (animations.length) {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const saveData = Boolean(navigator.connection && navigator.connection.saveData);
  const onScreen = new WeakMap();

  // A video downloads only when it is first played, and it plays only while
  // its animation is switched on and it is on or near the screen.
  function syncVideo(animation) {
    const video = animation.querySelector("video");
    if (!video) return;
    if (animation.open && onScreen.get(animation) !== false) {
      const playing = video.play();
      if (playing && playing.catch) playing.catch(() => {});
    } else {
      video.pause();
    }
  }

  const observer = "IntersectionObserver" in window
    ? new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          onScreen.set(entry.target, entry.isIntersecting);
          syncVideo(entry.target);
        });
      }, { rootMargin: "200px 0px" })
    : null;

  animations.forEach((animation) => {
    if (observer) {
      onScreen.set(animation, false);
      observer.observe(animation);
    }
    animation.addEventListener("toggle", () => syncVideo(animation));
  });

  function updateAnimationControl() {
    if (!animationControl) return;
    animationControl.textContent = animations.some((animation) => animation.open)
      ? "Stop all animations"
      : "Play all animations";
  }

  function setAnimations(playing) {
    animations.forEach((animation) => {
      animation.open = playing;
    });
    updateAnimationControl();
  }

  // Animations start on their own unless the visitor asked for less motion
  // or for data saving; either way the buttons still play them.
  setAnimations(!reducedMotion.matches && !saveData);
  reducedMotion.addEventListener("change", (event) => setAnimations(!event.matches && !saveData));

  if (animationControl) {
    animationControl.hidden = false;
    animations.forEach((animation) => animation.addEventListener("toggle", updateAnimationControl));
    animationControl.addEventListener("click", () => {
      setAnimations(!animations.some((animation) => animation.open));
    });
  }
}
