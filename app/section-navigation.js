const wheelGestureGap = 140;
const boundaryAllowance = 32;

export function bindSectionNavigation(main) {
  const sections = Array.from(main.querySelectorAll(":scope > section"));
  // Opening, Racing and Performance each have their own staged scroll sequence.
  const firstSection = sections.findIndex((section) => section.id === "design-studio");
  if (firstSection < 0) return;

  const scrollport = document.documentElement;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let settling = false;
  let settlingTimer;
  let departure;
  let lastCapturedWheel = -Infinity;
  let touchStart;
  let capturedTouch = false;

  function cancelDeparture() {
    departure?.section.removeAttribute("data-departing");
    departure = undefined;
  }

  function finish() {
    if (!settling) return;
    settling = false;
    window.clearTimeout(settlingTimer);
    cancelDeparture();
  }

  function scrollTo(section) {
    settling = !reducedMotion.matches;
    section.scrollIntoView({ block: "start", behavior: settling ? "smooth" : "instant" });
    if (settling) settlingTimer = window.setTimeout(finish, 1200);
    else cancelDeparture();
  }

  async function depart(section, car, next, header) {
    const pending = { section };
    departure = pending;
    const waitForCar = () => Promise.allSettled(car.getAnimations().map((animation) => animation.finished));

    await waitForCar();
    if (departure !== pending) return;
    section.setAttribute("data-departing", "");
    await waitForCar();
    if (departure !== pending) return;

    const { top, bottom } = section.getBoundingClientRect();
    if (top > header + boundaryAllowance || bottom <= header + 1) cancelDeparture();
    else scrollTo(next);
  }

  function advance(distance) {
    if (settling || departure) return true;

    const header = parseFloat(getComputedStyle(scrollport).scrollPaddingTop) || 0;
    const viewportHeight = scrollport.clientHeight;
    for (let index = firstSection; index < sections.length - 1; index++) {
      const { top, bottom } = sections[index].getBoundingClientRect();
      if (top > header + boundaryAllowance || bottom <= header + 1) continue;

      // Keep reading and the Archive's horizontal travel available inside taller sections.
      if (bottom > viewportHeight + Math.max(boundaryAllowance, distance)) return false;

      const current = sections[index];
      const next = sections[index + 1];
      const car = current.querySelector("[data-scroll-exit]");
      if (car && !reducedMotion.matches) void depart(current, car, next, header);
      else scrollTo(next);
      return true;
    }
    return false;
  }

  function onWheel(event) {
    if (event.defaultPrevented || !event.cancelable || event.ctrlKey || event.shiftKey ||
        !event.deltaY || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
    if (event.deltaY < 0) {
      finish();
      cancelDeparture();
      lastCapturedWheel = -Infinity;
      return;
    }

    const now = performance.now();
    const scale = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? scrollport.clientHeight : 1;
    if (now - lastCapturedWheel < wheelGestureGap || advance(event.deltaY * scale)) {
      event.preventDefault();
      lastCapturedWheel = now;
    }
  }

  function onKey(event) {
    if (event.defaultPrevented || event.repeat || event.shiftKey || event.altKey || event.ctrlKey ||
        event.metaKey || event.target.closest("input, textarea, select, [contenteditable]") ||
        (event.key === " " && event.target.closest("a, button"))) return;

    if (["ArrowDown", "PageDown", " "].includes(event.key) &&
        advance(event.key === "ArrowDown" ? 40 : scrollport.clientHeight * .85)) {
      event.preventDefault();
    }
  }

  function startTouch(event) {
    capturedTouch = false;
    touchStart = event.touches.length === 1 ? event.touches[0] : undefined;
  }

  function moveTouch(event) {
    if (event.defaultPrevented || !event.cancelable || !touchStart || event.touches.length !== 1) return;
    const { clientX, clientY } = event.touches[0];
    const distance = touchStart.clientY - clientY;
    if (capturedTouch || (distance > 6 && distance > Math.abs(touchStart.clientX - clientX) && advance(distance))) {
      event.preventDefault();
      capturedTouch = true;
    }
  }

  window.addEventListener("wheel", onWheel, { passive: false });
  window.addEventListener("keydown", onKey);
  window.addEventListener("hashchange", cancelDeparture);
  document.addEventListener("scrollend", finish);
  main.addEventListener("touchstart", startTouch, { passive: true });
  main.addEventListener("touchmove", moveTouch, { passive: false });
  return () => {
    finish();
    cancelDeparture();
    window.removeEventListener("wheel", onWheel);
    window.removeEventListener("keydown", onKey);
    window.removeEventListener("hashchange", cancelDeparture);
    document.removeEventListener("scrollend", finish);
    main.removeEventListener("touchstart", startTouch);
    main.removeEventListener("touchmove", moveTouch);
  };
}
