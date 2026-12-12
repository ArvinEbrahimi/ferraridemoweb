const wheelGestureGap = 140;
const boundaryAllowance = 32;

export function bindSectionNavigation(main) {
  const sections = Array.from(main.querySelectorAll(":scope > section"));
  // Opening, Racing and Performance each have their own staged scroll sequence.
  const firstSection = sections.findIndex((section) => section.id === "design-studio");
  if (firstSection < 0) return;

  const scrollport = document.documentElement;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let settling;
  let settlingTimer;
  let departure;
  let lastCapturedWheel = -Infinity;
  let wheelDirection = 0;
  let touchStart;
  let capturedTouch = false;

  function cancelDeparture() {
    departure?.section.removeAttribute("data-departing");
    departure = undefined;
  }

  function finish() {
    if (!settling) return;
    settling = undefined;
    window.clearTimeout(settlingTimer);
    cancelDeparture();
  }

  function scrollTo(section, direction, block = "start") {
    if (!reducedMotion.matches) settling = { direction, section, block };
    section.scrollIntoView({ block, behavior: settling ? "smooth" : "instant" });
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
    else scrollTo(next, 1);
  }

  function advance(direction, distance) {
    if (settling?.direction === direction || (departure && direction > 0)) return true;
    if (settling) {
      window.scrollTo({ top: window.scrollY, behavior: "instant" });
      finish();
    }
    if (departure) cancelDeparture();
    const header = parseFloat(getComputedStyle(scrollport).scrollPaddingTop) || 0;
    const viewportHeight = scrollport.clientHeight;
    const index = sections.findIndex((section) => section.getBoundingClientRect().bottom > header + 1);
    const current = sections[index];
    const next = sections[index + direction];
    if (!current || !next) return false;
    const { top, bottom } = current.getBoundingClientRect();
    const allowance = Math.max(boundaryAllowance, distance);
    if (top > header + boundaryAllowance) return false;

    if (direction < 0) {
      // Let the reader reach the top of a tall panel before handing off to its predecessor.
      if (top < header - allowance) return false;
      current.dispatchEvent(new Event("section-back"));
      next.dispatchEvent(new CustomEvent("section-back", { detail: { entering: true } }));
      const stagedRace = next.id === "racing" &&
        window.matchMedia("(min-height: 540px) and (prefers-reduced-motion: no-preference)").matches;
      const block = !stagedRace && next.offsetHeight > viewportHeight - header + boundaryAllowance ? "end" : "start";
      scrollTo(next, direction, block);
    } else {
      if (index < firstSection || bottom > viewportHeight + allowance) return false;
      const car = current.querySelector("[data-scroll-exit]");
      if (car && !reducedMotion.matches) void depart(current, car, next, header);
      else scrollTo(next, direction);
    }
    return true;
  }

  function onScrollEnd() {
    if (!settling) return;
    const expected = settling.block === "start"
      ? parseFloat(getComputedStyle(scrollport).scrollPaddingTop) || 0
      : scrollport.clientHeight;
    const { top, bottom } = settling.section.getBoundingClientRect();
    if (Math.abs((settling.block === "start" ? top : bottom) - expected) < 3) finish();
  }

  function onWheel(event) {
    if (event.defaultPrevented || !event.cancelable || event.ctrlKey || event.shiftKey ||
        !event.deltaY || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
    const now = performance.now();
    const direction = Math.sign(event.deltaY);
    const scale = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? scrollport.clientHeight : 1;
    if ((direction === wheelDirection && now - lastCapturedWheel < wheelGestureGap) ||
        advance(direction, Math.abs(event.deltaY) * scale)) {
      event.preventDefault();
      lastCapturedWheel = now;
      wheelDirection = direction;
    }
  }

  function onKey(event) {
    if (event.defaultPrevented || event.repeat || event.altKey || event.ctrlKey ||
        event.metaKey || event.target.closest("input, textarea, select, [contenteditable]") ||
        (event.key === " " && event.target.closest("a, button"))) return;

    if (!["ArrowDown", "PageDown", "ArrowUp", "PageUp", " "].includes(event.key)) return;
    const direction = ["ArrowUp", "PageUp"].includes(event.key) || event.shiftKey ? -1 : 1;
    const distance = event.key.startsWith("Arrow") ? 40 : scrollport.clientHeight * .85;
    if (advance(direction, distance)) event.preventDefault();
  }

  function startTouch(event) {
    capturedTouch = false;
    touchStart = event.touches.length === 1 ? event.touches[0] : undefined;
  }

  function moveTouch(event) {
    if (event.defaultPrevented || !event.cancelable || !touchStart || event.touches.length !== 1) return;
    const { clientX, clientY } = event.touches[0];
    const distance = touchStart.clientY - clientY;
    const absolute = Math.abs(distance);
    if (capturedTouch || (absolute > 6 && absolute > Math.abs(touchStart.clientX - clientX) &&
        advance(Math.sign(distance), absolute))) {
      event.preventDefault();
      capturedTouch = true;
    }
  }

  window.addEventListener("wheel", onWheel, { passive: false, capture: true });
  window.addEventListener("keydown", onKey, true);
  window.addEventListener("hashchange", cancelDeparture);
  document.addEventListener("scrollend", onScrollEnd);
  main.addEventListener("touchstart", startTouch, { passive: true });
  main.addEventListener("touchmove", moveTouch, { passive: false });
  return () => {
    finish();
    cancelDeparture();
    window.removeEventListener("wheel", onWheel, true);
    window.removeEventListener("keydown", onKey, true);
    window.removeEventListener("hashchange", cancelDeparture);
    document.removeEventListener("scrollend", onScrollEnd);
    main.removeEventListener("touchstart", startTouch);
    main.removeEventListener("touchmove", moveTouch);
  };
}
