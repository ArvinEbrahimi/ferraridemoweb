"use client";

import { useEffect, useRef, useState } from "react";
import "./opening.css";

export default function Opening() {
  const section = useRef(null);
  const wheelGestureAt = useRef(-Infinity);
  const transitionUntil = useRef(0);
  const touchGesture = useRef({ start: undefined, captured: false });
  const [active, setActive] = useState(0);
  const [next, setNext] = useState(null);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    function syncMotion() {
      setReducedMotion(preference.matches);
    }
    preference.addEventListener("change", syncMotion);
    syncMotion();
    return () => {
      preference.removeEventListener("change", syncMotion);
    };
  }, []);

  useEffect(() => {
    const root = section.current;
    const touch = touchGesture.current;

    function advance(direction) {
      const header = parseFloat(getComputedStyle(root).getPropertyValue("--header")) || 0;
      if (Math.abs(root.getBoundingClientRect().top - header) > 12) return false;
      if (performance.now() < transitionUntil.current) return true;
      if (direction > 0 && active === 1) {
        const racing = document.getElementById("racing");
        if (!racing) return false;
        racing.scrollIntoView({ block: "start", behavior: reducedMotion ? "instant" : "smooth" });
        return true;
      }
      if (direction < 0 && active === 0) return false;
      transitionUntil.current = performance.now() + (reducedMotion ? 0 : 1080);
      setNext(1 - active);
      return true;
    }

    function wheel(event) {
      if (event.defaultPrevented || event.ctrlKey || !event.cancelable || !event.deltaY ||
          Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
      const now = performance.now();
      // Keep the remaining trackpad momentum in the gesture that changed the slide.
      if (now - wheelGestureAt.current < 140 || advance(event.deltaY)) {
        event.preventDefault();
        wheelGestureAt.current = now;
      }
    }

    function startTouch(event) {
      touch.captured = false;
      touch.start = event.touches.length === 1 ? event.touches[0].clientY : undefined;
    }

    function moveTouch(event) {
      if (touch.start === undefined || event.touches.length !== 1 || !event.cancelable) return;
      const distance = touch.start - event.touches[0].clientY;
      if (touch.captured || (Math.abs(distance) > 5 && advance(distance))) {
        event.preventDefault();
        touch.captured = true;
      }
    }

    function onKey(event) {
      if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey ||
          event.target.closest("a, button, input, textarea, select, [contenteditable]")) return;
      if (["ArrowDown", "PageDown", "ArrowUp", "PageUp", " "].includes(event.key)) {
        const backwards = ["ArrowUp", "PageUp"].includes(event.key) || (event.key === " " && event.shiftKey);
        if (advance(backwards ? -1 : 1)) event.preventDefault();
      }
    }

    window.addEventListener("wheel", wheel, { passive: false });
    window.addEventListener("keydown", onKey);
    root.addEventListener("touchstart", startTouch, { passive: true });
    root.addEventListener("touchmove", moveTouch, { passive: false });
    return () => {
      window.removeEventListener("wheel", wheel);
      window.removeEventListener("keydown", onKey);
      root.removeEventListener("touchstart", startTouch);
      root.removeEventListener("touchmove", moveTouch);
    };
  }, [active, reducedMotion]);

  useEffect(() => {
    if (next === null) return;
    const timer = window.setTimeout(() => {
      setActive(next);
      setNext(null);
    }, reducedMotion ? 0 : 240);
    return () => window.clearTimeout(timer);
  }, [next, reducedMotion]);

  function choose(index) {
    transitionUntil.current = index === active || reducedMotion ? 0 : performance.now() + 1080;
    setNext(index === active ? null : index);
  }

  return (
    <section id="top" className="opening" ref={section} aria-label="LaFerrari slideshow" data-frame={active} data-changing={next !== null}>
        <div className="opening-track" id="opening-slides">
          <div className="opening-panel" inert={active !== 0}>
            <img
              className="opening-photo"
              src="/images/laferrari-opening.webp"
              alt="A red LaFerrari in profile beneath a copper arch at sunset"
              width={1774}
              height={887}
              fetchPriority="high"
            />
            <div className="opening-content wrap">
              <p className="opening-model">Ferrari <span aria-hidden="true">/</span> 2013</p>
              <h1 id="opening-title" className="opening-title">LaFerrari</h1>
              <dl className="opening-specs" aria-label="LaFerrari highlights">
                <div><dt>Combined power</dt><dd>963 <small>CV</small></dd></div>
                <div><dt>Powertrain</dt><dd>V12 <small>Hybrid</small></dd></div>
                <div><dt>0–100 km/h</dt><dd>&lt;3 <small>sec</small></dd></div>
              </dl>
              <a className="opening-action" href="#racing">
                Explore Racing <span aria-hidden="true">↗</span>
              </a>
            </div>
          </div>
          <div className="opening-panel opening-night" inert={active !== 1}>
            <img
              className="opening-photo"
              src="/images/laferrari-rosso-notte.webp"
              alt="Rear three-quarter view of a red LaFerrari with illuminated taillights in a graphite studio"
              width={1774}
              height={887}
              decoding="async"
            />
            <div className="opening-content wrap">
              <p className="opening-model">LaFerrari <span aria-hidden="true">/</span> Aerodynamics</p>
              <h2 className="opening-title">Every curve<br />has a purpose.</h2>
              <p className="opening-caption">Sculpted bodywork channels air to the rear diffuser.</p>
              <a className="opening-action" href="#racing">Explore Racing <span aria-hidden="true">↗</span></a>
            </div>
          </div>
        </div>
      <div className="opening-controls wrap" aria-label="Slideshow controls">
        <button type="button" aria-controls="opening-slides" aria-label="Show LaFerrari side profile" aria-pressed={active === 0} onClick={() => choose(0)}>
          <span aria-hidden="true">01 / </span>Profile
        </button>
        <button type="button" aria-controls="opening-slides" aria-label="Show LaFerrari rear view" aria-pressed={active === 1} onClick={() => choose(1)}>
          <span aria-hidden="true">02 / </span>Rear view
        </button>
      </div>
    </section>
  );
}
