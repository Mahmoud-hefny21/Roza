import { useEffect, useRef } from "react";

// Render each lens treatment once. The animation loop only composites sprites.
function sprite(kind: number) {
  const tile = document.createElement("canvas");
  tile.width = tile.height = 64;
  const c = tile.getContext("2d")!;
  c.translate(32, 32);
  if (kind === 1) {
    c.strokeStyle = "#fffdfa";
    c.lineWidth = 3;
    c.lineCap = "round";
    c.beginPath();
    for (let arm = 0; arm < 6; arm++) {
      c.moveTo(0, 0);
      c.lineTo(0, 26);
      c.moveTo(-7, 20);
      c.lineTo(0, 13);
      c.lineTo(7, 20);
      c.rotate(Math.PI / 3);
    }
    c.stroke();
  } else {
    const glow = c.createRadialGradient(0, 0, 0, 0, 0, 32);
    glow.addColorStop(0, "#fff");
    glow.addColorStop(kind === 2 ? 0.12 : kind === 3 ? 0.13 : 0.48, "#fffdf6");
    glow.addColorStop(
      kind === 2 ? 0.27 : 0.64,
      kind === 2 ? "#ffe0a078" : kind === 3 ? "#fffaff55" : "#fffef3ba",
    );
    glow.addColorStop(1, "#fff0");
    c.fillStyle = glow;
    c.scale(kind === 0 ? 0.78 : 1, 1);
    c.fillRect(-32, -32, 64, 64);
  }
  return tile;
}

export default function Snowfall() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const tiles = [0, 1, 2, 3].map(sprite);
    const random = Math.random;
    let width = 0,
      height = 0,
      ratio = 1,
      time = 0,
      last = 0,
      frame = 0;
    function flake() {
      const layer = random();
      const near = layer > 0.925,
        far = layer < 0.52;
      const kind =
        random() < 0.036 ? 2 : near ? 3 : !far && random() < 0.13 ? 1 : 0;
      const depth = far ? 0.45 : near ? 1.65 : 1;
      return {
        x: random() * (width + 40) - 20,
        y: random() * (height + 40) - 20,
        size:
          (kind === 2
            ? 14
            : kind === 3
              ? 11
              : kind === 1
                ? 7
                : far
                  ? 2.2
                  : 4.1) *
          (0.7 + random() * 0.68),
        speed: depth * (30 + random() * 45),
        opacity: (far ? 0.4 : near ? 0.32 : 0.72) * (0.6 + random() * 0.4),
        phase: random() * Math.PI * 2,
        rate: 0.45 + random() * 0.9,
        spin: random() - 0.5,
        kind,
        depth,
      };
    }
    const flakes: ReturnType<typeof flake>[] = [];
    function resize() {
      const w = canvas.clientWidth,
        h = canvas.clientHeight;
      if (!w || !h) return;
      const compact = w < 740 || h < 500;
      ratio = Math.min(
        devicePixelRatio,
        compact ? 1.5 : 2,
        Math.sqrt(4200000 / (w * h)),
      );
      canvas.width = Math.round(w * ratio);
      canvas.height = Math.round(h * ratio);
      for (const f of flakes) {
        f.x *= w / width;
        f.y *= h / height;
      }
      width = w;
      height = h;
      const count = compact
        ? Math.min(155, Math.max(86, Math.round((w * h) / 2550)))
        : Math.min(490, Math.max(210, Math.round((w * h) / 3650)));
      flakes.length = Math.min(flakes.length, count);
      while (flakes.length < count) flakes.push(flake());
    }
    let reading = false;
    function draw(now: number) {
      if (!ctx) return;
      if (last && now - last < 14) {
        frame = requestAnimationFrame(draw);
        return;
      }
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
      last = now;
      time += dt;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const wind = 6 + Math.sin(time * 0.45) * 14 + Math.sin(time * 0.93) * 5;
      for (const f of flakes) {
        const wave = Math.sin(time * f.rate + f.phase);
        f.x += dt * f.depth * (wind + wave * 13);
        f.y += dt * f.speed * (1 + wave * 0.08);
        if (f.y > height + 20) {
          f.y = -20;
          f.x = random() * width;
        }
        if (f.x > width + 20) f.x = -20;
        if (f.x < -20) f.x = width + 20;
        const angle = f.phase + f.spin * time + wave * 0.23;
        const cos = Math.cos(angle) * ratio,
          sin = Math.sin(angle) * ratio;
        ctx.setTransform(cos, sin, -sin, cos, f.x * ratio, f.y * ratio);
        ctx.globalAlpha =
          f.opacity * (f.kind === 2 ? 0.67 + 0.33 * wave : 0.91 + 0.09 * wave);
        ctx.drawImage(tiles[f.kind], -f.size / 2, -f.size / 2, f.size, f.size);
      }
      frame = requestAnimationFrame(draw);
    }
    function sync() {
      cancelAnimationFrame(frame);
      last = 0;
      if (motion.matches || document.hidden || reading) return;
      resize();
      frame = requestAnimationFrame(draw);
    }
    function pause(e: Event) {
      reading = (e as CustomEvent<boolean>).detail;
      sync();
    }
    document.addEventListener("story:reader", pause);
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    document.addEventListener("visibilitychange", sync);
    motion.addEventListener("change", sync);
    sync();
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("story:reader", pause);
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
      motion.removeEventListener("change", sync);
    };
  }, []);
  return <canvas className="snowfall" aria-hidden ref={ref} />;
}
