(function () {
  "use strict";

  const figure = document.getElementById("particle-galaxy");
  if (!figure) return;

  const interactionSurface = figure.closest(".profile-shell");
  const canvas = figure.querySelector("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const keyboardHelp = document.getElementById("galaxy-keys");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const tau = Math.PI * 2;
  const palette = ["#b2f3ff", "#5cd3ff", "#a5a5ff", "#e4ceff", "#fff8db"];
  const initialTilt = 0.92;
  const initialTurn = -0.12;
  // On narrow screens the open space beside the avatar keeps the planets clear of the text.
  const bio = interactionSurface.querySelector(".hero-content");

  let width = 0;
  let height = 0;
  let originX = 0;
  let originY = 0;
  let scale = 0;
  let compact;
  let stars;
  let particles;
  let tilt = initialTilt;
  let turn = initialTurn;
  let spin = 0;
  let elapsed = 0;
  let orbitScale = 0;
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

  // Orbit radius, starting longitude, inclination, apparent radius in CSS pixels, tint.
  const planets = [
    { orbit: 0.36, phase: 3.33, incline: 0.06, radius: 6.6, tint: "#b8efff" },
    { orbit: 0.47, phase: 5.23, incline: -0.04, radius: 7.6, tint: "#a9b8ff" },
    { orbit: 0.58, phase: 1.19, incline: 0.04, radius: 8.3, tint: "#60e6f3" },
    { orbit: 0.72, phase: 0.12, incline: -0.07, radius: 9.8, tint: "#c9b9ff", ring: true },
    { orbit: 0.86, phase: 2.44, incline: -0.02, radius: 8.6, tint: "#71bdff" },
    { orbit: 1.00, phase: 4.01, incline: 0.08, radius: 8.0, tint: "#87f3e4" }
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
    planet.surface = makeSurface(Math.round(planet.radius * 14));
    planet.speed = tau / (84 * Math.pow(planet.orbit, 1.5));
    const count = Math.round(planet.orbit * 250);
    planet.path = Array.from({length: count}, (_, i) => {
      const phase = tau * i / count;
      return [Math.cos(phase), Math.sin(phase)];
    });
  }
  const ring = Array.from({length: 84}, (_, i) => {
    const angle = tau * i / 84;
    const r = 1.8 + scatter() * 0.44;
    const x = r * Math.cos(angle), z = r * Math.sin(angle);
    return { x: x * 0.94 - z * 0.1, y: x * 0.34 + z * 0.29, z };
  });

  function drawPlanet(planet, x, y, radius, depth) {
    const light = ctx.createRadialGradient(x, y, 0, x, y, radius * 2.6);
    light.addColorStop(0, planet.tint + "55");
    light.addColorStop(0.44, planet.tint + "26");
    light.addColorStop(1, planet.tint + "00");
    ctx.globalAlpha = 1;
    ctx.fillStyle = light;
    ctx.fillRect(x - radius * 3, y - radius * 3, radius * 6, radius * 6);

    const rotation = elapsed * 0.51 + planet.phase;
    const ca = Math.cos(rotation), sa = Math.sin(rotation);
    const dotSize = Math.max(0.68, Math.min(1.22, radius * 0.15));
    const brightness = Math.min(1, 0.94 + depth * 0.25);
    ctx.fillStyle = planet.tint;
    if (planet.ring) {
      for (const p of ring) {
        if (p.z < 0 && p.x * p.x + p.y * p.y < 1) continue;
        ctx.globalAlpha = p.z < 0 ? 0.56 : 0.88;
        ctx.fillRect(x + p.x * radius, y + p.y * radius, dotSize, dotSize);
      }
    }
    for (const p of planet.surface) {
      const px = p.x * ca + p.z * sa;
      const pz = p.z * ca - p.x * sa;
      const size = dotSize * p.size;
      ctx.globalAlpha = brightness * (pz < 0 ? 0.42 : 0.95);
      ctx.fillStyle = p.size > 1.26 && pz > 0 ? "#f0fbff" : planet.tint;
      ctx.fillRect(x + px * radius - size / 2, y + p.y * radius - size / 2, size, size);
    }
  }

  function drawSystem(cx, cy, cosTurn, sinTurn) {
    // Project the orbit markers and their planets with the same camera as the nebula.
    const bodies = [];
    for (const planet of planets) {
      const radial = orbitScale * planet.orbit;
      const slope = tilt + planet.incline;
      const ct = Math.cos(slope), st = Math.sin(slope);
      const dx = radial * cosTurn, dy = radial * st * sinTurn;
      const xx = dx * 0.96, xy = dy * 0.96 + radial * ct * 0.28;
      const yx = -dx * 0.28, yy = radial * ct * 0.96 - dy * 0.28;
      const zx = -radial * sinTurn / scale, zy = radial * st * cosTurn / scale;
      const dot = planetScale < 0.7 ? 0.8 : 1.16;
      ctx.fillStyle = planet.tint;
      const step = width <= 620 ? 2 : 1;
      for (let i = 0; i < planet.path.length; i += step) {
        const [a, b] = planet.path[i];
        const z = zx * a + zy * b;
        const distance = 1 / (1 - z * 0.25);
        ctx.globalAlpha = 0.26 + z * 0.19;
        ctx.fillRect(cx + (xx * a + xy * b) * distance, cy + (yx * a + yy * b) * distance, dot, dot);
      }
      const angle = planet.phase + elapsed * planet.speed;
      const a = Math.cos(angle), b = Math.sin(angle);
      const z = zx * a + zy * b;
      const distance = 1 / (1 - z * 0.25);
      bodies.push({
        planet, z,
        x: cx + (xx * a + xy * b) * distance,
        y: cy + (yx * a + yy * b) * distance,
        radius: planet.radius * planetScale * distance
      });
    }
    bodies.sort((a, b) => a.z - b.z);
    for (const body of bodies) drawPlanet(body.planet, body.x, body.y, body.radius, body.z);
    ctx.globalAlpha = 1;
  }

  function buildParticles(count) {
    return Array.from({ length: count }, (_, index) => {
      const core = index < count * 0.20;
      const radius = core ? Math.pow(Math.random(), 1.7) * 0.27 : 0.14 + Math.random() * 0.99;
      const arm = (index % 3) * tau / 3;
      const angle = core ? Math.random() * tau : arm + 5.1 * radius + scatter() * 0.78;
      const color = core ? 4 : (index % 11 === 0 ? 3 : (index % 3 + (radius > 0.83 ? 1 : 0)));
      return {
        x: Math.cos(angle) * radius,
        y: Math.sin(angle) * radius,
        z: scatter() * (core ? 0.21 : 0.14 - radius * 0.07),
        size: (core ? 1.05 : 0.55) + Math.pow(Math.random(), 2) * (core ? 2.75 : 1.3),
        opacity: core ? 0.82 + Math.random() * 0.18 : 0.28 + Math.random() * 0.46,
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
    scale = width <= 620 ? Math.min(width * 0.5, 198) : Math.min(width * 0.37, height * 0.74);
    planetScale = Math.max(0.47, Math.min(1, width / 1220));
    const bioEdge = bio.getBoundingClientRect().right - bounds.left;
    const besideBio = width >= 1024;
    originX = besideBio ? Math.max(width * 0.71, (width + bioEdge) / 2) : width * 0.69;
    originY = besideBio ? height * 0.49 : (width <= 620 ? 116 : 167);
    const room = besideBio ? Math.min(width - originX, originX - bioEdge) : width - originX;
    orbitScale = Math.max(0, Math.min(scale * 0.69, (room - 18 * planetScale) * 0.96, originY * 0.91));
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

    for (const particle of particles) {
      const orbitX = particle.x * cosSpin - particle.y * sinSpin;
      const orbitY = particle.x * sinSpin + particle.y * cosSpin;
      const tiltedY = orbitY * cosTilt - particle.z * sinTilt;
      const tiltedZ = orbitY * sinTilt + particle.z * cosTilt;
      const rotatedX = orbitX * cosTurn + tiltedZ * sinTurn;
      const depth = tiltedZ * cosTurn - orbitX * sinTurn;
      const perspective = 1 / (1 - depth * 0.25);
      let x = cx + (rotatedX * 0.96 + tiltedY * 0.28) * scale * perspective;
      let y = cy + (tiltedY * 0.96 - rotatedX * 0.28) * scale * perspective;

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

      const size = particle.size * perspective;
      ctx.globalAlpha = Math.min(1, particle.opacity * perspective);
      ctx.fillStyle = particle.color;
      ctx.fillRect(x, y, size, size);
    }
    ctx.globalAlpha = 1;
    ctx.beginPath();
    ctx.arc(cx, cy, 2.2, 0, tau);
    ctx.fillStyle = "rgba(255, 255, 242, .96)";
    ctx.fill();

    if (scale > 0) drawSystem(cx, cy, cosTurn, sinTurn);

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
      elapsed += dt;
      spin += dt * 0.15;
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
    elapsed = 0;
    pointer = null;
    burst = null;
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

  interactionSurface.addEventListener("pointerdown", (event) => {
    if (!event.isPrimary || event.button !== 0) return;
    const { x, y } = point(event);
    drag = { id: event.pointerId, x, y, moved: false };
    pointer = null;
    event.target.setPointerCapture(event.pointerId);
  });

  interactionSurface.addEventListener("pointermove", (event) => {
    if (!event.isPrimary) return;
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

  interactionSurface.addEventListener("pointerup", (event) => {
    if (drag?.id !== event.pointerId) return;
    if (!drag.moved) {
      const { x, y } = point(event);
      splash(x, y);
    }
    drag = null;
  });

  interactionSurface.addEventListener("lostpointercapture", (event) => {
    if (drag?.id === event.pointerId) drag = null;
  });
  interactionSurface.addEventListener("pointerleave", () => {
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
