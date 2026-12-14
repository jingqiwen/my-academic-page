(function () {
  "use strict";

  const figure = document.getElementById("particle-galaxy");
  if (!figure) return;

  const canvas = figure.querySelector("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const keyboardHelp = document.getElementById("galaxy-keys");
  const resetButton = document.getElementById("galaxy-reset");
  const zoomLabel = document.getElementById("galaxy-scale");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const tau = Math.PI * 2;
  const palette = ["#b2f3ff", "#5cd3ff", "#a5a5ff", "#e4ceff", "#fff8db"];
  const initialTilt = 0.76;
  const initialTurn = -0.12;
  const bio = figure.closest(".profile-shell").querySelector(".hero-content");

  let width = 0;
  let height = 0;
  let originX = 0;
  let originY = 0;
  let baseScale = 0;
  let stacked = false;
  let zoom = 1;
  let pinch = null;
  let compact;
  let stars;
  let particles;
  let tilt = initialTilt;
  let turn = initialTurn;
  let spin = 0;
  let planetScale = 0;
  let inView = true;
  let frameId = 0;
  let lastFrame = null;
  let pointer = null;
  let drag = null;
  let burst = null;

  function scatter() {
    return (Math.random() + Math.random() + Math.random() - 1.5) / 1.5;
  }

  // Dust and planets share the same three spiral arms in galaxy coordinates.
  function armAngle(arm, radius) {
    return arm * tau / 3 + 4.8 * radius;
  }

  // Stagger the inner, middle and outer groups along each arm.
  const planets = [
    { arm: 0, reach: 0.49, radius: 10.4, tint: "#ff795d" },
    { arm: 1, reach: 0.47, radius: 11.8, tint: "#9986ff" },
    { arm: 2, reach: 0.48, radius: 12.9, tint: "#37e1f3" },
    { arm: 0, reach: 0.75, radius: 11.3, tint: "#4ae9ad" },
    { arm: 1, reach: 0.73, radius: 12.5, tint: "#ffb33e" },
    { arm: 2, reach: 0.78, radius: 15.2, tint: "#db93ff", ring: true },
    { arm: 0, reach: 0.99, radius: 13.4, tint: "#459fff" },
    { arm: 1, reach: 1.00, radius: 12.1, tint: "#ff70aa" },
    { arm: 2, reach: 0.98, radius: 13.0, tint: "#beeb69" }
  ];

  // Keep each point on its sphere as it spins. A tilted dust ring passes behind and in front.
  function makeSurface(count) {
    return Array.from({ length: count }, (_, i) => {
      const y = (i + 0.5) * 2 / count - 1;
      const longitude = i * Math.PI * (3 - Math.sqrt(5)) + scatter() * 0.22;
      const r = Math.sqrt(1 - y * y);
      return { x: r * Math.cos(longitude), y, z: r * Math.sin(longitude), size: 0.74 + Math.random() * 0.7 };
    });
  }

  for (const planet of planets) {
    planet.surface = makeSurface(Math.round(planet.radius * 16));
  }
  const ring = Array.from({length: 84}, (_, i) => {
    const angle = tau * i / 84;
    const r = 1.8 + scatter() * 0.44;
    const x = r * Math.cos(angle), z = r * Math.sin(angle);
    return { x: x * 0.94 - z * 0.1, y: x * 0.34 + z * 0.29, z };
  });

  function drawDot(x, y, size) {
    if (size < 1.9) {
      ctx.fillRect(x - size / 2, y - size / 2, size, size);
      return;
    }
    ctx.beginPath();
    ctx.arc(x, y, size * 0.55, 0, tau);
    ctx.fill();
  }

  function drawPlanet(planet, x, y, radius, depth) {
    const light = ctx.createRadialGradient(x, y, 0, x, y, radius * 2.6);
    light.addColorStop(0, planet.tint + "72");
    light.addColorStop(0.44, planet.tint + "32");
    light.addColorStop(1, planet.tint + "00");
    ctx.globalAlpha = 1;
    ctx.fillStyle = light;
    ctx.fillRect(x - radius * 3, y - radius * 3, radius * 6, radius * 6);

    const rotation = spin * 3 + planet.arm * tau / 3;
    const ca = Math.cos(rotation), sa = Math.sin(rotation);
    const dotSize = Math.max(0.68, Math.min(1.22 * zoom, radius * 0.15));
    const brightness = Math.min(1, 0.94 + depth * 0.25);
    const toStar = Math.atan2(originY - y, originX - x);
    const lx = Math.cos(toStar), ly = Math.sin(toStar);
    if (planet.ring) {
      ctx.fillStyle = "#ffe3ae";
      for (const p of ring) {
        if (p.z < 0 && p.x * p.x + p.y * p.y < 1) continue;
        ctx.globalAlpha = p.z < 0 ? 0.56 : 0.88;
        drawDot(x + p.x * radius, y + p.y * radius, dotSize);
      }
    }
    for (const p of planet.surface) {
      const px = p.x * ca + p.z * sa;
      const pz = p.z * ca - p.x * sa;
      const size = dotSize * p.size;
      const lit = Math.max(0, px * lx + p.y * ly);
      ctx.globalAlpha = brightness * (pz < 0 ? 0.36 : 0.72 + 0.28 * lit);
      ctx.fillStyle = p.size > 1.2 && pz > 0 && lit > 0.2 ? "#fffaf2" : planet.tint;
      drawDot(x + px * radius, y + p.y * radius, size);
    }
  }

  function buildParticles(count) {
    return Array.from({ length: count }, (_, index) => {
      const core = index < count * 0.20;
      const radius = core ? Math.pow(Math.random(), 1.7) * 0.27 : 0.14 + Math.random() * 0.99;
      const angle = core ? Math.random() * tau : armAngle(index % 3, radius) + scatter() * 0.67;
      const color = core ? 4 : (index % 11 === 0 ? 3 : (index % 3 + (radius > 0.83 ? 1 : 0)));
      return {
        x: Math.cos(angle) * radius,
        y: Math.sin(angle) * radius,
        z: scatter() * (core ? 0.21 : 0.14 - radius * 0.07),
        size: (core ? 1.05 : 0.55) + Math.pow(Math.random(), 2) * (core ? 2.75 : 1.3),
        opacity: core ? 0.82 + Math.random() * 0.18 : 0.34 + Math.random() * 0.52,
        color: palette[color]
      };
    });
  }

  function resize() {
    const bounds = canvas.getBoundingClientRect();
    const small = bounds.width < 430;
    const pixelRatio = Math.min(window.devicePixelRatio || 1, small ? 1.5 : 2);
    width = bounds.width;
    height = bounds.height;
    const bioBounds = bio.getBoundingClientRect();
    stacked = bounds.top >= bioBounds.bottom;
    if (!stacked && zoom !== 1) setZoom(1);
    planetScale = Math.max(0.47, Math.min(1, width / 1220));
    const bioEdge = bioBounds.right - bounds.left;
    const besideBio = width >= 1024;
    originX = stacked ? width / 2 : besideBio ? Math.max(width * 0.71, (width + bioEdge) / 2) : width * 0.69;
    originY = stacked ? height / 2 : besideBio ? height * 0.49 : 167;
    const room = besideBio ? Math.min(width - originX, originX - bioEdge) : width - originX;
    // Limit the disk to the space next to the biography in narrower desktop windows.
    baseScale = stacked ? Math.min(width * 0.58, height * 0.67)
      : Math.min(width * 0.37, height * 0.74, room * 1.28, originY * 1.27);
    const maxReach = baseScale > 0
      ? Math.max(0, Math.min(0.78, (room - 19 * planetScale) * 0.97 / baseScale, originY * 0.97 / baseScale))
      : 0;
    for (const planet of planets) {
      const radius = maxReach * planet.reach;
      const angle = armAngle(planet.arm, radius);
      planet.x = radius * Math.cos(angle);
      planet.y = radius * Math.sin(angle);
      planet.z = 0;
    }
    canvas.width = Math.round(width * pixelRatio);
    canvas.height = Math.round(height * pixelRatio);
    ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

    if (compact !== small) {
      compact = small;
      particles = buildParticles(small ? 1080 : 2200);
      stars = Array.from({ length: small ? 45 : 78 }, () => ({
        x: Math.random(), y: Math.random(), opacity: 0.11 + Math.random() * 0.40
      }));
    }
    scheduleDraw();
  }

  function draw(burstAge) {
    ctx.clearRect(0, 0, width, height);
    const scale = baseScale * zoom;
    const cx = originX;
    const cy = originY;

    ctx.fillStyle = palette[0];
    for (const star of stars) {
      ctx.globalAlpha = star.opacity;
      ctx.fillRect(star.x * width, star.y * height, 1, 1);
    }

    const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, scale * 0.67);
    glow.addColorStop(0, "rgba(255, 239, 190, .78)");
    glow.addColorStop(0.13, "rgba(255, 210, 145, .48)");
    glow.addColorStop(0.40, "rgba(151, 140, 251, .22)");
    glow.addColorStop(1, "rgba(88, 136, 232, 0)");
    ctx.globalAlpha = 1;
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, width, height);

    const coreGlow = ctx.createRadialGradient(cx, cy, 0, cx, cy, scale * 0.22);
    coreGlow.addColorStop(0, "rgba(255, 255, 244, .94)");
    coreGlow.addColorStop(0.06, "rgba(255, 244, 205, .82)");
    coreGlow.addColorStop(0.22, "rgba(255, 213, 145, .43)");
    coreGlow.addColorStop(0.58, "rgba(255, 178, 115, .12)");
    coreGlow.addColorStop(1, "rgba(255, 178, 115, 0)");
    ctx.fillStyle = coreGlow;
    ctx.fillRect(0, 0, width, height);

    const cosSpin = Math.cos(spin);
    const sinSpin = Math.sin(spin);
    const cosTilt = Math.cos(tilt);
    const sinTilt = Math.sin(tilt);
    const cosTurn = Math.cos(turn);
    const sinTurn = Math.sin(turn);
    const influence = compact ? 62 : 86;
    const rippleRadius = burstAge * (scale * 0.003 + 0.07);

    // Rotate the entire disk once. Planets never advance relative to their arm.
    function project(point, screen) {
      const orbitX = point.x * cosSpin - point.y * sinSpin;
      const orbitY = point.x * sinSpin + point.y * cosSpin;
      const tiltedY = orbitY * cosTilt - point.z * sinTilt;
      const tiltedZ = orbitY * sinTilt + point.z * cosTilt;
      const rotatedX = orbitX * cosTurn + tiltedZ * sinTurn;
      screen.depth = tiltedZ * cosTurn - orbitX * sinTurn;
      screen.perspective = 1 / (1 - screen.depth * 0.25);
      screen.x = cx + (rotatedX * 0.96 + tiltedY * 0.28) * scale * screen.perspective;
      screen.y = cy + (tiltedY * 0.96 - rotatedX * 0.28) * scale * screen.perspective;
    }

    const screen = {};
    for (const particle of particles) {
      project(particle, screen);
      let {x, y, perspective} = screen;
      if (pointer && !drag && !reducedMotion.matches) {
        const dx = x - pointer.x;
        const dy = y - pointer.y;
        const distance = Math.hypot(dx, dy);
        const push = Math.max(0, 1 - distance / influence) ** 2;
        x += dx * push * 1.35;
        y += dy * push * 1.35;
      }

      if (burst) {
        const dx = x - burst.x;
        const dy = y - burst.y;
        const distance = Math.hypot(dx, dy);
        const wave = Math.max(0, 1 - Math.abs(distance - rippleRadius) / 62);
        const push = wave * (1 - burstAge / 740) * 43 / Math.max(12, distance);
        x += dx * push;
        y += dy * push;
      }

      const size = particle.size * perspective * zoom;
      ctx.globalAlpha = Math.min(1, particle.opacity * perspective);
      ctx.fillStyle = particle.color;
      drawDot(x, y, size);
    }
    ctx.globalAlpha = 1;
    ctx.beginPath();
    ctx.arc(cx, cy, 2.2 * zoom, 0, tau);
    ctx.fillStyle = "rgba(255, 255, 242, .96)";
    ctx.fill();

    const bodies = planets.map(planet => {
      const body = {planet};
      project(planet, body);
      return body;
    });
    bodies.sort((a, b) => a.depth - b.depth);
    for (const {planet, x, y, perspective, depth} of bodies) {
      drawPlanet(planet, x, y, planet.radius * planetScale * perspective * zoom, depth);
    }
    ctx.globalAlpha = 1;

    if (burst) {
      const intensity = 1 - burstAge / 740;
      for (const spark of burst.sparks) {
        const distance = 5 + rippleRadius * spark.speed;
        const x = burst.x + Math.cos(spark.angle) * distance;
        const y = burst.y + Math.sin(spark.angle) * distance;
        ctx.globalAlpha = spark.opacity * intensity ** 2;
        ctx.fillStyle = spark.color;
        ctx.fillRect(x, y, spark.size, spark.size);
      }
      ctx.globalAlpha = 1;
    }
  }

  function scheduleDraw() {
    if (!frameId && inView && !document.hidden) frameId = requestAnimationFrame(render);
  }

  function render(time) {
    frameId = 0;
    const autoRotate = !reducedMotion.matches;
    if (autoRotate && lastFrame !== null) {
      const dt = Math.min(time - lastFrame, 100) / 1000;
      spin = (spin + dt * 0.15) % tau;
    }
    lastFrame = autoRotate ? time : null;

    const burstAge = burst ? Math.max(0, time - burst.started) : 0;
    if (burstAge >= 740) burst = null;
    draw(burstAge);
    if (autoRotate || burst) scheduleDraw();
  }

  function updateVisibility() {
    if (!inView || document.hidden) {
      cancelAnimationFrame(frameId);
      frameId = 0;
      lastFrame = null;
      drag = null;
      pinch = null;
      pointer = null;
      burst = null;
      return;
    }
    scheduleDraw();
  }

  function updateMotionPreference() {
    const english = document.documentElement.lang === "en";
    keyboardHelp.textContent = reducedMotion.matches
      ? (english ? "Use arrow keys to rotate and Home to reset." : "方向键旋转，Home 键复位。")
      : (english ? "Use arrow keys to rotate, Space to scatter, and Home to reset." : "方向键旋转，空格键触发粒子飞溅，Home 键复位。");
    if (reducedMotion.matches) burst = null;
    scheduleDraw();
  }

  function resetView() {
    tilt = initialTilt;
    turn = initialTurn;
    spin = 0;
    pointer = null;
    burst = null;
    setZoom(1);
  }

  function setZoom(value) {
    zoom = Math.max(0.65, Math.min(2.5, value));
    resetButton.hidden = zoom === 1;
    const label = Math.round(zoom * 100) + "%";
    if (zoomLabel.textContent !== label) zoomLabel.textContent = label;
    scheduleDraw();
  }

  function splash(x, y) {
    if (reducedMotion.matches) return;
    const sparks = Array.from({ length: 26 }, (_, index) => ({
      angle: (index + Math.random()) * tau / 26,
      speed: 0.3 + Math.random() * 0.6,
      opacity: 0.5 + Math.random() * 0.5,
      size: 1 + Math.random() * 1.7,
      color: palette[index % palette.length]
    }));
    burst = { x, y, sparks, started: performance.now() };
    scheduleDraw();
  }

  function rotate(horizontal, vertical) {
    turn = (turn + horizontal) % tau;
    tilt = Math.max(-1.45, Math.min(1.45, tilt + vertical));
    scheduleDraw();
  }

  function point(event) {
    const bounds = canvas.getBoundingClientRect();
    return { x: event.clientX - bounds.left, y: event.clientY - bounds.top };
  }

  // Only intercept two fingers on the stacked galaxy. One finger can still scroll the page.
  function handlePinch(event) {
    const touches = event.targetTouches;
    if (!stacked || touches.length !== 2) {
      pinch = null;
      return;
    }
    if (event.cancelable) event.preventDefault();
    const [a, b] = touches;
    const distance = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
    if (!pinch || event.type !== "touchmove") {
      drag = null;
      pointer = null;
      burst = null;
      pinch = { distance: Math.max(distance, 1), zoom };
      return;
    }
    setZoom(pinch.zoom * distance / pinch.distance);
  }

  for (const name of ["touchstart", "touchmove", "touchend", "touchcancel"]) {
    canvas.addEventListener(name, handlePinch, { passive: false });
  }
  resetButton.addEventListener("click", () => setZoom(1));

  canvas.addEventListener("pointerdown", (event) => {
    if (pinch || !event.isPrimary || event.button !== 0) return;
    const { x, y } = point(event);
    drag = { id: event.pointerId, x, y, moved: false };
    pointer = null;
    event.target.setPointerCapture(event.pointerId);
  });

  canvas.addEventListener("pointermove", (event) => {
    if (pinch || !event.isPrimary) return;
    const { x, y } = point(event);
    if (drag?.id === event.pointerId) {
      const dx = x - drag.x;
      const dy = y - drag.y;
      if (!drag.moved && Math.hypot(dx, dy) < 5) return;
      drag.moved = true;
      drag.x = x;
      drag.y = y;
      rotate(dx * 0.009, dy * 0.009);
    } else if (event.pointerType === "mouse" && !reducedMotion.matches) {
      pointer = { x, y };
      scheduleDraw();
    }
  });

  canvas.addEventListener("pointerup", (event) => {
    if (drag?.id !== event.pointerId) return;
    if (!drag.moved) {
      const { x, y } = point(event);
      splash(x, y);
    }
    drag = null;
  });

  canvas.addEventListener("lostpointercapture", (event) => {
    if (drag?.id === event.pointerId) drag = null;
  });
  canvas.addEventListener("pointerleave", () => {
    pointer = null;
    scheduleDraw();
  });

  const keyDirections = { ArrowLeft: [-0.15, 0], ArrowRight: [0.15, 0], ArrowUp: [0, -0.15], ArrowDown: [0, 0.15] };
  canvas.addEventListener("keydown", (event) => {
    const direction = keyDirections[event.key];
    if (direction) rotate(...direction);
    else if (event.key === "Home") resetView();
    else if (event.code === "Space" && !reducedMotion.matches) splash(originX, originY);
    else return;
    event.preventDefault();
  });

  figure.hidden = false;
  resize();
  updateMotionPreference();
  if ("ResizeObserver" in window) new ResizeObserver(resize).observe(canvas);
  else window.addEventListener("resize", resize);

  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      updateVisibility();
    }).observe(canvas);
  }
  document.addEventListener("visibilitychange", updateVisibility);
  reducedMotion.addEventListener("change", updateMotionPreference);
  document.addEventListener("site-language", updateMotionPreference);
})();
