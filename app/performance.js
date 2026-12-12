"use client";

import { useEffect, useRef, useState } from "react";
import "./performance.css";

const features = [
  { name: "Hybrid system", value: "HY-KERS", icon: "ϟ", title: "Electric torque. V12 power.", copy: "An electric motor works with the naturally aspirated V12 to deliver immediate thrust." },
  { name: "Displacement", value: "6.3 litres", icon: "▥", title: "Twelve cylinders behind the cabin.", copy: "A mid-mounted V12 sits just behind the seats, visible through the rear engine cover." },
  { name: "0–100 km/h", value: "<3 seconds", icon: "◴", title: "The measure of acceleration.", copy: "LaFerrari reaches 100 km/h in under three seconds." },
  { name: "Combined output", value: "963 CV", icon: "▟", title: "963 CV at full power.", copy: "The combustion engine and electric motor deliver their power together through the rear wheels." },
  { name: "Top speed", value: ">350 km/h", icon: "»", title: "Beyond 350 km/h.", copy: "Movable aerodynamic surfaces help manage the airflow as speed climbs." },
];

export default function Performance() {
  const section = useRef(null);
  const [active, setActive] = useState(2);
  const { title, copy } = features[active];

  useEffect(() => {
    const root = section.current;
    const motion = window.matchMedia("(min-height: 540px) and (prefers-reduced-motion: no-preference)");
    const duration = 780;
    let phase = "waiting";
    let timer;
    let lastWheel = -Infinity;
    let touchStart;
    let capturedTouch = false;

    const header = () => parseFloat(getComputedStyle(root).getPropertyValue("--header")) || 0;
    function setPhase(value) {
      phase = value;
      root.dataset.carPhase = value;
    }

    function restoreOnReturn(event) {
      lastWheel = -Infinity;
      if (!event.detail?.entering && phase !== "exiting") return;
      window.clearTimeout(timer);
      setPhase("shown");
    }

    function syncPosition() {
      if (!motion.matches) return;
      const { top, bottom } = root.getBoundingClientRect();
      const offset = header();
      if (top >= window.innerHeight) {
        window.clearTimeout(timer);
        setPhase("waiting");
      } else if (bottom <= offset || (phase === "waiting" && top < offset - 32)) {
        window.clearTimeout(timer);
        setPhase("shown");
      }
    }

    function advance() {
      if (!motion.matches || Math.abs(root.getBoundingClientRect().top - header()) > 32) return false;
      if (phase === "entering" || phase === "exiting") return true;
      if (phase === "waiting") {
        setPhase("entering");
        timer = window.setTimeout(() => setPhase("shown"), duration);
        return true;
      }
      if (!root.nextElementSibling) return false;
      setPhase("exiting");
      timer = window.setTimeout(() => {
        root.nextElementSibling?.scrollIntoView({ behavior: motion.matches ? "smooth" : "instant", block: "start" });
      }, duration);
      return true;
    }

    function onWheel(event) {
      if (event.defaultPrevented || !event.cancelable || event.ctrlKey || event.deltaY <= 0 ||
          Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
      const now = performance.now();
      if (now - lastWheel < 140 || (event.deltaY > 0 && advance())) {
        event.preventDefault();
        lastWheel = now;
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

    root.style.setProperty("--performance-motion", `${duration}ms`);
    setPhase("waiting");
    syncPosition();
    window.addEventListener("scroll", syncPosition, { passive: true });
    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("keydown", onKey);
    root.addEventListener("section-back", restoreOnReturn);
    root.addEventListener("touchstart", startTouch, { passive: true });
    root.addEventListener("touchmove", moveTouch, { passive: false });
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("scroll", syncPosition);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("keydown", onKey);
      root.removeEventListener("section-back", restoreOnReturn);
      root.removeEventListener("touchstart", startTouch);
      root.removeEventListener("touchmove", moveTouch);
    };
  }, []);

  return (
    <section id="performance" className="performance" ref={section} aria-labelledby="performance-title">
      <div className="performance-console">
        <div className="performance-stage">
          <div className="performance-topline">
            <img src="/images/ferrari-shield.webp" alt="" width={100} height={144} loading="lazy" />
            <span>LaFerrari engineering</span>
            <a href="#design-studio">Design studio <span aria-hidden="true">↗</span></a>
          </div>
          <div className="performance-car-stage">
            <h2 id="performance-title">LAFERRARI</h2>
            <img className="performance-car" src="/images/performance-overhead-studio.webp" alt="Overhead view of a scarlet LaFerrari, with its carbon roof and rear engine cover visible" width={1600} height={763} decoding="async" />
          </div>
          <div className="performance-copy" aria-live="polite">
            <h3>{title}</h3>
            <p>{copy}</p>
          </div>
        </div>
        <div className="performance-dial" role="group" aria-label="Performance specifications">
          {features.map(({ name, value, icon }, index) => (
            <button key={name} type="button" aria-pressed={active === index} onClick={() => setActive(index)}>
              <span className="performance-index" aria-hidden="true">0{index + 1}</span>
              <span className="performance-icon" aria-hidden="true">{icon}</span>
              <strong>{value}</strong>
              <span>{name}</span>
            </button>
          ))}
        </div>
        <div className="performance-cabin">
          <figure>
            <img src="/images/performance-driver.webp" alt="Carbon-fibre steering wheel with yellow Ferrari badge and red instrument lighting" width={1280} height={853} loading="lazy" decoding="async" />
            <figcaption><h3>Within reach</h3><p>Shift paddles and driving controls stay close to the wheel.</p></figcaption>
          </figure>
          <figure>
            <img src="/images/performance-seats.webp" alt="Two sculpted dark bucket seats with red stitching in the LaFerrari cabin" width={1280} height={853} loading="lazy" decoding="async" />
            <figcaption><h3>Low in the chassis</h3><p>The seats are integrated into the carbon-fibre tub.</p></figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}
