"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

function disposeModel(scene) {
  const resources = new Set();
  scene.traverse((node) => {
    if (!node.isMesh) return;
    resources.add(node.geometry);
    for (const material of Array.isArray(node.material) ? node.material : [node.material]) {
      resources.add(material);
      for (const value of Object.values(material)) {
        if (value?.isTexture) resources.add(value);
      }
    }
  });
  for (const resource of resources) {
    if (resource.isTexture && resource.image instanceof ImageBitmap) resource.image.close();
    resource.dispose();
  }
}

function contactShadow() {
  const resolution = 64;
  const pixels = new Uint8Array(resolution * resolution * 4);
  for (let y = 0; y < resolution; y++) {
    for (let x = 0; x < resolution; x++) {
      const radius = Math.hypot(x / (resolution - 1) * 2 - 1, y / (resolution - 1) * 2 - 1);
      pixels[(y * resolution + x) * 4 + 3] = 220 * Math.max(0, 1 - radius * radius) ** 2;
    }
  }
  const texture = new THREE.DataTexture(pixels, resolution, resolution);
  texture.needsUpdate = true;
  texture.magFilter = THREE.LinearFilter;
  const geometry = new THREE.PlaneGeometry(1, 1);
  const material = new THREE.MeshBasicMaterial({ map: texture, transparent: true, depthWrite: false });
  const shadow = new THREE.Mesh(geometry, material);
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = -0.02;
  return shadow;
}

export default function CarViewer({ car, onClose, scrollSection }) {
  const host = useRef(null);
  const cameraActions = useRef(null);
  const modeAction = useRef(null);
  const [guided, setGuided] = useState(true);
  const [status, setStatus] = useState("loading");
  const [progress, setProgress] = useState(0);
  const [attempt, setAttempt] = useState(0);
  const [view, setView] = useState("Perspective");

  useEffect(() => {
    const element = host.current;
    const abort = new AbortController();
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: "high-performance" });
    } catch {
      setStatus("unsupported");
      return;
    }
    let running = true;
    let visible = true;
    let frame = 0;
    let model;
    let targetPosition;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.65));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.09;
    renderer.setClearColor(0x000000, 0);
    renderer.domElement.tabIndex = 0;
    renderer.domElement.setAttribute("aria-label", `Interactive model of ${car.name}. Drag or use arrow keys to rotate. Pinch, scroll, or use plus and minus to zoom.`);
    element.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(33, 1, 0.1, 60);
    const target = new THREE.Vector3(0, 0.7, 0);
    const startingAngle = new THREE.Vector3(6, 2.45, 7.4);
    const controls = new OrbitControls(camera, renderer.domElement);
    const shadow = contactShadow();
    controls.target.copy(target);
    controls.enableDamping = true;
    controls.dampingFactor = 0.095;
    controls.enablePan = false;
    controls.minDistance = 3.2;
    controls.maxDistance = 18;
    controls.minPolarAngle = Math.PI * 0.06;
    controls.maxPolarAngle = Math.PI * 0.48;
    controls.addEventListener("start", () => {
      targetPosition = undefined;
      setView("");
    });
    controls.addEventListener("change", invalidate);

    const environment = new RoomEnvironment();
    const pmrem = new THREE.PMREMGenerator(renderer);
    const reflections = pmrem.fromScene(environment, 0.12);
    scene.environment = reflections.texture;
    scene.environmentIntensity = 1.16;
    environment.dispose();
    pmrem.dispose();

    const key = new THREE.DirectionalLight(0xfff0e2, 2.4);
    key.position.set(-5, 6, 3);
    const rim = new THREE.DirectionalLight(0xd38bff, 2.8);
    rim.position.set(4, 3, -5);
    scene.add(key, rim, new THREE.HemisphereLight(0xdddcff, 0x51405e, 1.05));

    let following = false;
    let orbitProgress;
    let wantedProgress = 0;
    const canFollow = matchMedia("(min-height:600px) and (prefers-reduced-motion:no-preference)");
    const story = scrollSection.current;
    function syncOrbit() {
      const bounds = story.getBoundingClientRect();
      const header = parseFloat(getComputedStyle(story.firstElementChild).top) || 0;
      const travel = Math.max(1, bounds.height - story.firstElementChild.offsetHeight);
      const progress = THREE.MathUtils.clamp((header - bounds.top) / travel, 0, 1);
      story.style.setProperty("--orbit-progress", progress.toFixed(4));
      if (!following || reduced.matches || bounds.bottom < 0 || bounds.top > innerHeight) return;
      wantedProgress = progress;
      invalidate();
    }

    function drawOrbit() {
      orbitProgress = THREE.MathUtils.lerp(orbitProgress ?? wantedProgress, wantedProgress, 0.15);
      if (Math.abs(orbitProgress - wantedProgress) > 0.0005) invalidate();
      else orbitProgress = wantedProgress;
      const progress = orbitProgress;
      const approach = THREE.MathUtils.smoothstep(progress, 0.37, 0.94);
      const angle = 0.73 + Math.sin(progress * Math.PI) * 1.32 - progress * 0.32;
      const radius = THREE.MathUtils.lerp(Math.max(8.7, 9.4 / camera.aspect), 3.65, approach);
      target.set(0, 0.7 + approach * 0.12, approach * 1.4);
      controls.target.copy(target);
      camera.position.set(Math.sin(angle) * radius, 2.25 - approach * 0.77, Math.cos(angle) * radius).add(target);
    }

    modeAction.current = (follow) => {
      following = follow;
      setGuided(follow);
      targetPosition = undefined;
      controls.enabled = !follow;
      renderer.domElement.style.touchAction = follow ? "pan-y" : "none";
      orbitProgress = undefined;
      if (follow) syncOrbit();
      else {
        target.set(0, 0.7, 0);
        controls.target.copy(target);
      }
    };
    window.addEventListener("scroll", syncOrbit, {passive:true});
    const resetMode = () => modeAction.current?.(canFollow.matches);
    canFollow.addEventListener("change", resetMode);

    function cameraPosition(preset) {
      const distanceScale = Math.max(1, Math.min(1.75, 1.25 / camera.aspect));
      const position = preset === "Profile"
        ? new THREE.Vector3(9.2, 1.7, 0.05)
        : preset === "Overhead"
          ? new THREE.Vector3(0.1, 10.1, 2.2)
          : startingAngle.clone();
      return position.sub(target).multiplyScalar(distanceScale).add(target);
    }

    cameraActions.current = (preset) => {
      modeAction.current(false);
      const next = cameraPosition(preset);
      if (reduced.matches || !visible) {
        camera.position.copy(next);
        controls.update();
      } else {
        targetPosition = next;
      }
      invalidate();
    };

    function moveWithKeys(event) {
      const { key } = event;
      if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "+", "=", "-", "Home"].includes(key)) return;
      event.preventDefault();
      modeAction.current(false);
      targetPosition = undefined;
      if (key === "Home") {
        setView("Perspective");
        cameraActions.current?.("Perspective");
        return;
      }
      const position = new THREE.Spherical().setFromVector3(camera.position.clone().sub(target));
      setView("");
      if (key === "ArrowLeft") position.theta += 0.14;
      if (key === "ArrowRight") position.theta -= 0.14;
      if (key === "ArrowUp") position.phi -= 0.1;
      if (key === "ArrowDown") position.phi += 0.1;
      if (key === "+" || key === "=") position.radius *= 0.9;
      if (key === "-") position.radius *= 1.1;
      camera.position.setFromSpherical(position).add(target);
      controls.update();
      invalidate();
    }
    renderer.domElement.addEventListener("keydown", moveWithKeys);

    const resize = () => {
      const { clientWidth: width, clientHeight: height } = element;
      if (!width || !height) return;
      const firstSize = camera.aspect === 1 && !model;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
      if (firstSize) {
        camera.position.copy(cameraPosition("Perspective"));
        controls.update();
      }
      syncOrbit();
      invalidate();
    };
    const observer = new ResizeObserver(resize);
    observer.observe(element);
    resize();
    modeAction.current(!reduced.matches && getComputedStyle(story.firstElementChild).position === "sticky");

    function draw() {
      frame = 0;
      if (!running || !visible) return;
      if (following) drawOrbit();
      if (targetPosition) {
        const from = new THREE.Spherical().setFromVector3(camera.position.clone().sub(target));
        const to = new THREE.Spherical().setFromVector3(targetPosition.clone().sub(target));
        const turn = Math.atan2(Math.sin(to.theta - from.theta), Math.cos(to.theta - from.theta));
        from.radius = THREE.MathUtils.lerp(from.radius, to.radius, 0.13);
        from.phi = THREE.MathUtils.lerp(from.phi, to.phi, 0.13);
        from.theta += turn * 0.13;
        camera.position.setFromSpherical(from).add(target);
        if (camera.position.distanceToSquared(targetPosition) < 0.0004) {
          camera.position.copy(targetPosition);
          targetPosition = undefined;
        } else {
          invalidate();
        }
      }
      controls.update();
      renderer.render(scene, camera);
    }

    function invalidate() {
      if (running && visible && !frame) frame = requestAnimationFrame(draw);
    }

    const visibility = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      cancelAnimationFrame(frame);
      frame = 0;
      invalidate();
    });
    visibility.observe(element);

    async function loadModel() {
      try {
        const response = await fetch(`/models/${car.id}`, { signal: abort.signal });
        if (!response.ok || !response.body) throw new Error("Missing model");
        const length = Number(response.headers.get("Content-Length"));
        const reader = response.body.getReader();
        const chunks = [];
        let received = 0;
        let lastProgress = 0;
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          chunks.push(value);
          received += value.byteLength;
          const next = length ? Math.floor(received * 100 / length) : 0;
          if (next >= lastProgress + 4) {
            lastProgress = next;
            if (running) setProgress(next);
          }
        }

        const buffer = new Uint8Array(received);
        let offset = 0;
        for (const part of chunks) {
          buffer.set(part, offset);
          offset += part.byteLength;
        }
        if (!running) return;
        setProgress(100);
        const gltf = await new GLTFLoader().parseAsync(buffer.buffer, "/models/");
        if (!running) {
          disposeModel(gltf.scene);
          return;
        }
        model = gltf.scene;
        const bounds = new THREE.Box3().setFromObject(model);
        const size = bounds.getSize(new THREE.Vector3());
        const center = bounds.getCenter(new THREE.Vector3());
        const scale = 5.4 / Math.max(size.x, size.y, size.z);
        const pivot = new THREE.Group();
        model.position.x -= center.x;
        model.position.y -= bounds.min.y;
        model.position.z -= center.z;
        pivot.add(model);
        pivot.scale.setScalar(scale);
        if (size.x > size.z) pivot.rotation.y = Math.PI / 2;
        shadow.scale.set(Math.min(size.x, size.z) * scale * 1.9, Math.max(size.x, size.z) * scale * 1.35, 1);
        scene.add(pivot, shadow);
        setStatus("ready");
        invalidate();
      } catch {
        if (running && !abort.signal.aborted) setStatus("error");
      }
    }
    loadModel();
    const onContextLost = (event) => {
      event.preventDefault();
      abort.abort();
      visible = false;
      cancelAnimationFrame(frame);
      frame = 0;
      setStatus("unsupported");
    };
    renderer.domElement.addEventListener("webglcontextlost", onContextLost);

    return () => {
      running = false;
      abort.abort();
      cancelAnimationFrame(frame);
      observer.disconnect();
      visibility.disconnect();
      window.removeEventListener("scroll", syncOrbit);
      canFollow.removeEventListener("change", resetMode);
      controls.dispose();
      if (model) disposeModel(model);
      shadow.geometry.dispose();
      shadow.material.map.dispose();
      shadow.material.dispose();
      reflections.dispose();
      renderer.domElement.removeEventListener("keydown", moveWithKeys);
      renderer.domElement.removeEventListener("webglcontextlost", onContextLost);
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
      cameraActions.current = null;
      modeAction.current = null;
    };
  }, [car.id, car.name, attempt]);

  function chooseView(preset) {
    setView(preset);
    cameraActions.current?.(preset);
  }

  return (
    <div className="viewer">
      {status !== "ready" && <img className="viewer-poster" src={car.image} alt="" />}
      <div ref={host} className={status === "ready" ? "viewer-canvas is-ready" : "viewer-canvas"} />
      <button type="button" className="viewer-close circle" aria-label="Close 3D view" onClick={onClose}>×</button>
      {status === "loading" && (
        <div className="viewer-message" role="status">
          <span>{progress === 100 ? "Preparing the model…" : `Loading ${car.name}… ${progress}%`}</span>
          <progress aria-label="3D model download" max="100" value={progress} />
        </div>
      )}
      {status === "error" && (
        <div className="viewer-message" role="status">
          <span>The model didn’t load.</span>
          <button type="button" className="button red-button" onClick={() => { setStatus("loading"); setProgress(0); setAttempt(attempt + 1); }}>Retry download</button>
        </div>
      )}
      {status === "unsupported" && <div className="viewer-message" role="status">WebGL is unavailable. The studio photo is shown instead.</div>}
      {status === "ready" && (
        <div className="viewer-tools">
          <div className="view-buttons" aria-label="Camera presets">
            <button type="button" className="follow-mode" onClick={() => {modeAction.current?.(!guided);setView("");}}>{guided ? "Free orbit ↗" : "Follow scroll ↓"}</button>
            {["Perspective", "Profile", "Overhead"].map((preset) => <button key={preset} type="button" aria-pressed={!guided && view === preset} onClick={() => chooseView(preset)}>{preset}</button>)}
          </div>
          <span className="mono">{guided ? "Scroll to rotate" : "Drag to orbit · Pinch to zoom"}</span>
        </div>
      )}
    </div>
  );
}
