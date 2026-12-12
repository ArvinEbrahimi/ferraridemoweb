"use client";

import { useEffect, useState } from "react";
import "./entry-loader.css";

const revealDuration = 440;

export default function EntryLoader() {
  const [phase, setPhase] = useState("loading");

  useEffect(() => {
    const poster = document.querySelector("#opening-slides .opening-photo");
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const visibleUntil = performance.now() + (reduceMotion ? 0 : 780);
    let active = true;
    let ready = false;
    let revealTimer;
    let removeTimer;

    function reveal() {
      if (!active || ready) return;
      ready = true;
      window.clearTimeout(deadline);
      if (reduceMotion) {
        setPhase("finished");
        return;
      }

      revealTimer = window.setTimeout(() => {
        setPhase("leaving");
        removeTimer = window.setTimeout(() => setPhase("finished"), revealDuration);
      }, Math.max(0, visibleUntil - performance.now()));
    }

    const deadline = window.setTimeout(reveal, 3200);
    if (poster) poster.decode().then(reveal, reveal);
    else reveal();

    return () => {
      active = false;
      window.clearTimeout(deadline);
      window.clearTimeout(revealTimer);
      window.clearTimeout(removeTimer);
    };
  }, []);

  if (phase === "finished") return null;

  return (
    <div
      className="entry-loader"
      data-leaving={phase === "leaving" ? "" : undefined}
      style={{ "--entry-reveal-duration": `${revealDuration}ms` }}
      role="status"
    >
      <div className="entry-loader-mark">
        <img src="/images/ferrari-shield.webp" width={100} height={144} alt="" />
      </div>
      <span className="entry-loader-status">Loading Ferrari experience</span>
    </div>
  );
}
