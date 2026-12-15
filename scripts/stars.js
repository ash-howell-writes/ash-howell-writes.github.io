const COLOR_VARS = [
  "--supernova",
  "--proto",
  "--dwarf",
  "--supergiant",
  "--neutron",
  "--nebula",
];

function stars() {
  const style = getComputedStyle(document.documentElement);
  const COLORS = COLOR_VARS.map((name) => style.getPropertyValue(name).trim());

  const DENSITY = 1 / 3500;
  const DRIFT_UP = 6;
  const DRIFT_SIDE = 4;
  const MARGIN = 12;
  const TAU = Math.PI * 2;

  const canvas = document.createElement("canvas");
  canvas.className = "starfield";
  canvas.setAttribute("aria-hidden", "true");
  document.body.prepend(canvas);
  const ctx = canvas.getContext("2d");

  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const rand = (a, b) => a + Math.random() * (b - a);

  let stars = [];
  let w = 0;
  let h = 0;

  function makeStar() {
    const depth = 0.25 + 0.75 * Math.pow(Math.random(), 1.6);
    const near = (depth - 0.25) / 0.75;
    const big = depth > 0.85 && Math.random() < 0.35;
    const r = big ? rand(1.3, 1.8) : (0.35 + 0.75 * depth) * rand(0.9, 1.1);
    return {
      x: rand(0, w),
      y: rand(0, h),
      r,
      color: COLORS[(Math.random() * COLORS.length) | 0],
      base: (0.25 + 0.75 * near) * rand(0.85, 1),
      amp: Math.random() < 0.25 ? rand(0.02, 0.1) : rand(0.3, 0.85),
      speed: TAU / rand(2, 12),
      phase: rand(0, TAU),
      depth,
      glow: big,
      vx: depth * DRIFT_SIDE * rand(-1, 0.7),
      vy: -depth * DRIFT_UP * rand(0.8, 1.2),
    };
  }

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const oldW = w;
    const oldH = h;
    w = window.innerWidth;
    h = window.innerHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const target = Math.round(w * h * DENSITY);
    if (oldW && oldH) {
      for (const s of stars) {
        s.x *= w / oldW;
        s.y *= h / oldH;
      }
    }
    while (stars.length < target) stars.push(makeStar());
    if (stars.length > target) stars.length = target;
  }

  function draw(t, dt) {
    ctx.clearRect(0, 0, w, h);
    const animate = !reduceMotion.matches;

    for (const s of stars) {
      if (animate) {
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        if (s.y < -MARGIN) s.y += h + MARGIN * 2;
        if (s.x < -MARGIN) s.x += w + MARGIN * 2;
        else if (s.x > w + MARGIN) s.x -= w + MARGIN * 2;
      }

      const wave = animate ? 0.5 + 0.5 * Math.sin(t * s.speed + s.phase) : 0.7;
      const alpha = s.base * (1 - s.amp + s.amp * wave);

      ctx.fillStyle = s.color;

      if (s.glow) {
        ctx.globalAlpha = alpha * 0.15;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r * 3, 0, TAU);
        ctx.fill();
      }
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, TAU);
      ctx.fill();
    }
  }

  let last = performance.now();
  function frame(now) {
    const dt = Math.min((now - last) / 1000, 0.1);
    last = now;
    draw(now / 1000, dt);
    if (!reduceMotion.matches) requestAnimationFrame(frame);
  }

  let resizeTimer;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      resize();
      if (reduceMotion.matches) draw(0, 0);
    }, 100);
  });
  reduceMotion.addEventListener("change", () => {
    last = performance.now();
    requestAnimationFrame(frame);
  });

  resize();
  requestAnimationFrame(frame);
}

stars();
