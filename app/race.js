"use client";

import { useEffect, useRef } from "react";
import "./race.css";

const carMotionDuration = 850;

export default function Race() {
  const section = useRef(null);

  useEffect(() => {
    const root = section.current;
    const pinned = root.firstElementChild;
    const motion = window.matchMedia("(min-height: 540px) and (prefers-reduced-motion: no-preference)");
    let frame = 0;
    let lastCapturedWheel = -Infinity;
    let carArrivalUntil = 0;
    let exitTimer = 0;
    let touchStart;
    let capturedTouch = false;
    const clamp = (value) => Math.min(1, Math.max(0, value));

    function restoreOnReturn(event) {
      window.clearTimeout(exitTimer);
      root.removeAttribute("data-car-exiting");
      lastCapturedWheel = -Infinity;
      carArrivalUntil = 0;
      if (event.detail?.entering) {
        root.setAttribute("data-text-visible", "");
        root.setAttribute("data-car-visible", "");
      }
    }

    function update() {
      frame = 0;
      const bounds = root.getBoundingClientRect();
      const height = pinned.offsetHeight;
      const top = parseFloat(getComputedStyle(pinned).top) || 0;
      const progress = clamp((top - bounds.top) / Math.max(1, bounds.height - height));
      if (bounds.top >= window.innerHeight) {
        root.removeAttribute("data-text-visible");
        root.removeAttribute("data-car-visible");
        root.removeAttribute("data-car-exiting");
        carArrivalUntil = 0;
        window.clearTimeout(exitTimer);
      }
      if (bounds.bottom <= top) root.removeAttribute("data-car-exiting");
      if (progress >= .045) root.setAttribute("data-text-visible", "");
      if (progress >= .33) root.setAttribute("data-car-visible", "");
    }

    function advance() {
      if (!motion.matches) return false;
      const top = parseFloat(getComputedStyle(pinned).top) || 0;
      if (Math.abs(pinned.getBoundingClientRect().top - top) > 24) return false;
      if (!root.hasAttribute("data-text-visible")) {
        root.setAttribute("data-text-visible", "");
        return true;
      }
      if (!root.hasAttribute("data-car-visible")) {
        root.setAttribute("data-car-visible", "");
        carArrivalUntil = performance.now() + carMotionDuration;
        return true;
      }
      if (performance.now() < carArrivalUntil || root.hasAttribute("data-car-exiting")) return true;
      const nextSection = root.nextElementSibling;
      if (!nextSection) return false;
      root.setAttribute("data-car-exiting", "");
      exitTimer = window.setTimeout(() => {
        nextSection.scrollIntoView({ block: "start", behavior: motion.matches ? "smooth" : "instant" });
      }, carMotionDuration);
      return true;
    }

    function onWheel(event) {
      if (event.defaultPrevented || !event.cancelable || event.ctrlKey || event.deltaY <= 0 ||
          Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
      const now = performance.now();
      if (now - lastCapturedWheel < 140 || (event.deltaY > 0 && advance())) {
        event.preventDefault();
        lastCapturedWheel = now;
      }
    }

    function onKey(event) {
      if (event.defaultPrevented || event.repeat || event.altKey || event.ctrlKey || event.metaKey ||
          (event.key === " " && (event.shiftKey || event.target.closest("a, button")))) return;
      if (["ArrowDown", "PageDown", " "].includes(event.key) && advance()) event.preventDefault();
    }

    function startTouch(event) {
      capturedTouch = false;
      touchStart = event.touches.length === 1 ? event.touches[0].clientY : undefined;
    }

    function moveTouch(event) {
      if (touchStart === undefined || event.touches.length !== 1 || !event.cancelable) return;
      if (capturedTouch || (touchStart - event.touches[0].clientY > 5 && advance())) {
        event.preventDefault();
        capturedTouch = true;
      }
    }

    const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("keydown", onKey);
    root.addEventListener("section-back", restoreOnReturn);
    root.addEventListener("touchstart", startTouch, { passive: true });
    root.addEventListener("touchmove", moveTouch, { passive: false });
    update();
    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(exitTimer);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("keydown", onKey);
      root.removeEventListener("section-back", restoreOnReturn);
      root.removeEventListener("touchstart", startTouch);
      root.removeEventListener("touchmove", moveTouch);
    };
  }, []);

  return (
    <section id="racing" className="race" ref={section} aria-labelledby="race-title" style={{ "--race-car-duration": `${carMotionDuration}ms` }}>
      <div className="race-pin">
        <div className="race-curtain" aria-hidden="true" />
        <div className="race-poster">
          <div className="race-masthead">
            <a href="#top" aria-label="Ferrari home">
              <img src="/images/ferrari-shield.webp" alt="" width={100} height={144} />
            </a>
            <nav aria-label="Racing poster navigation">
              <a href="#racing" aria-current="location">Racing</a>
              <a href="#design">Automotive</a>
              <a href="#performance">Specs</a>
              <a href="#archive">Archive</a>
            </nav>
          </div>
          <div className="race-copy">
            <p className="race-eyebrow">Let’s take</p>
            <h2 id="race-title">Challenge</h2>
            <p className="race-description">Every lap puts precision to the test. Follow the line from Ferrari’s Formula 1 single-seater to the details that shape LaFerrari.</p>
            <a className="race-action" href="#design">Explore the design</a>
          </div>
          <div className="race-livery">
            <span className="race-number" aria-hidden="true">#CHARLES16</span>
            <img className="race-car" src="/images/racing-single-seater.webp" alt="Scarlet Formula 1 single-seater seen from above" width={1239} height={1214} decoding="async" />
            <span className="race-driver">Charles Leclerc</span>
          </div>
        </div>
      </div>
    </section>
  );
}
