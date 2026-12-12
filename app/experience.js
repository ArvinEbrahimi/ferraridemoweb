"use client";

import { useEffect, useRef, useState } from "react";
import Archive from "./archive";
import Opening from "./opening";
import Masthead from "./masthead";
import Race from "./race";
import Performance from "./performance";
import DesignStudio from "./design-studio";
import Heritage from "./heritage";
import { bindSectionNavigation } from "./section-navigation";

function Arrow({ direction = "up" }) {
  const symbols = { up: "↗", down: "↓", next: "→", previous: "←", top: "↑" };
  return <span aria-hidden="true">{symbols[direction]}</span>;
}

function Brand() {
  return <a className="brand" href="#top" aria-label="Rosso home"><i aria-hidden="true" />ROSSO</a>;
}

export default function Experience() {
  const [activeSection, setActiveSection] = useState("");
  const page = useRef(null);
  const main = useRef(null);

  useEffect(() => bindSectionNavigation(main.current), []);

  useEffect(() => {
    const root = page.current;
    const heritageFrames = root.querySelectorAll("[data-heritage-arrival]");
    let frame = 0;
    const update = () => {
      frame = 0;
      const scroll = Math.max(0, window.scrollY);
      const max = document.documentElement.scrollHeight - window.innerHeight;
      root.style.setProperty("--reading", Math.min(1, scroll / Math.max(max, 1)));
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          const { id } = entry.target;
          setActiveSection(id === "top" ? "" : id === "aperta" ? "design" : id);
        }
      }
    }, { rootMargin: "-24% 0px -63% 0px" });
    const reveal = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.setAttribute("data-in-view", "");
          reveal.unobserve(entry.target);
        }
      }
    }, { threshold: 0.12 });
    const header = parseFloat(getComputedStyle(root).getPropertyValue("--header")) || 0;
    const heritageArrival = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.intersectionRatio >= .08) entry.target.setAttribute("data-arrived", "");
        else if (entry.intersectionRatio < .001) {
          entry.target.removeAttribute("data-arrived");
        }
      }
    }, { rootMargin: `-${header}px 0px 0px`, threshold: [.001, .08] });
    root.setAttribute("data-reveal-ready", "");
    for (const frame of heritageFrames) heritageArrival.observe(frame);
    for (const id of ["top", "racing", "performance", "design", "aperta", "archive"]) observer.observe(document.getElementById(id));
    for (const element of root.querySelectorAll("[data-reveal]")) reveal.observe(element);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    update();
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      reveal.disconnect();
      heritageArrival.disconnect();
      for (const frame of heritageFrames) frame.removeAttribute("data-arrived");
      root.removeAttribute("data-reveal-ready");
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);

  return (
    <div ref={page} className="site">
      <a className="skip" href="#main">Skip to content</a>
      <Masthead activeSection={activeSection} />
      <main id="main" ref={main}>
        <Opening />
        <Race />
        <Performance />
        <DesignStudio />
        <Heritage />
        <Archive />

        <section className="finale" aria-labelledby="finale-title">
          <img src="/images/track.webp" alt="LaFerrari on a mountain road at dusk" loading="lazy" decoding="async" />
          <div className="wrap finale-content" data-reveal>
            <p className="kicker"><i /> Maranello, Italia</p>
            <h2 id="finale-title">Born to<br />be driven.</h2>
            <a className="button outline-button" href="#archive">Explore the collection <Arrow /></a>
          </div>
        </section>
      </main>
      <footer className="footer">
        <div className="wrap">
          <div className="footer-first">
            <div><Brand /><p>An independent Ferrari design study.</p></div>
            <a className="text-link" href="#top">Back to top <Arrow direction="top" /></a>
          </div>
        </div>
      </footer>
    </div>
  );
}
