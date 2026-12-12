"use client";

import { useEffect, useRef, useState } from "react";
import "./design-studio.css";

const views = [
  {
    id: "rear",
    label: "Exterior",
    alt: "A pearl-white LaFerrari seen from a low rear-side angle, with the rear wheel in full view",
    detail: "Rear aerodynamics",
    copy: "Follow the bodywork from the sculpted rear haunches to the carbon diffuser.",
  },
  {
    id: "cabin",
    label: "Cockpit",
    alt: "LaFerrari carbon-fibre steering wheel and instrument cluster, seen through an open white door",
    detail: "Driver controls",
    copy: "See how the steering wheel places the shift lights and driving controls in the driver’s line of sight.",
  },
];

export default function DesignStudio() {
  const section = useRef(null);
  const [selected, setSelected] = useState(0);
  const [scan, setScan] = useState("ready");
  const current = views[selected];

  useEffect(() => {
    const root = section.current;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.intersectionRatio >= .18) root.setAttribute("data-arrived", "");
      else if (!entry.isIntersecting && entry.boundingClientRect.top > 0) root.removeAttribute("data-arrived");
    }, { threshold: [0, .18] });
    root.setAttribute("data-arrival-ready", "");
    observer.observe(root);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (scan !== "running") return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timer = window.setTimeout(() => setScan("complete"), reduced ? 0 : 1650);
    return () => window.clearTimeout(timer);
  }, [scan]);

  function selectView(index) {
    if (index === selected) return;
    setSelected(index);
    setScan("ready");
  }

  return (
    <section id="design-studio" className="design-studio" aria-labelledby="design-studio-title" data-scan={scan} ref={section}>
      <div className="design-studio-pictures">
        {views.map((view, index) => (
          <img
            key={view.id}
            className="design-studio-photo"
            data-active={selected === index}
            aria-hidden={selected !== index}
            src={`/images/design-studio-${view.id}-wide.webp`}
            alt={view.alt}
            width={1774}
            height={887}
            loading="lazy"
            decoding="async"
          />
        ))}
      </div>
      <div className="design-studio-interior wrap">
        <div className="design-studio-copy">
          <p className="design-studio-label">LaFerrari Design Studio</p>
          <h2 id="design-studio-title">Sculpted for <strong>speed.</strong></h2>
          <div className="design-studio-signature">
            <span aria-hidden="true" className="design-studio-slashes"><i /><i /><i /></span>
            <a className="design-studio-jump" href="#design" aria-label="Explore Ferrari heritage">↗</a>
            <span>LaFerrari</span>
          </div>
          <p className="design-studio-description">A closer look at LaFerrari’s aerodynamic surfaces and the cockpit built around its driver.</p>
          <div className="design-studio-controls">
            <div className="design-studio-options">
              <div className="design-studio-switch" role="group" aria-label="Select a LaFerrari view">
                {views.map((view, index) => (
                  <button key={view.id} type="button" aria-pressed={index === selected} onClick={() => selectView(index)}>
                    {view.label}
                  </button>
                ))}
              </div>
              <div className="design-studio-edition"><span>2013</span><span>LaFerrari</span></div>
            </div>
            <button type="button" className="design-studio-scan" onClick={() => setScan("running")} disabled={scan === "running"}>
              <span className="design-studio-scan-symbol" aria-hidden="true" />
              {scan === "complete" ? "Scan again" : "Run visual scan"}
            </button>
          </div>
          <a className="design-studio-link" href="#performance">
            <span className="design-studio-badges" aria-hidden="true"><i>V12</i><i>HY</i></span>
            <span><strong>V12 and HY-KERS</strong><br />Explore performance <span aria-hidden="true">↗</span></span>
          </a>
        </div>
        <div className="design-studio-display">
          <div className="design-studio-beam" aria-hidden="true" />
          <aside className="design-studio-glass" aria-live="polite">
            <div className="design-studio-reticle" aria-hidden="true"><i /></div>
            <p className="design-studio-status"><i aria-hidden="true" />{scan === "running" ? "Scanning" : scan === "complete" ? "Scan complete" : "Visual scan ready"}</p>
            <div className="design-studio-target" aria-hidden="true"><i /></div>
            <div className="design-studio-readout"><h3>{current.detail}</h3><p>{current.copy}</p></div>
          </aside>
        </div>
      </div>
    </section>
  );
}
