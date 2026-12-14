import { useEffect, useRef, useState } from 'react';
import './ClannadWinter.css';

type Point = [number, number];
const W = 1100;
const H = 590;
const stops: Point[] = [[382, 535], [482, 507], [558, 468], [632, 416], [679, 363], [747, 299]];
const verses = [
  '雪地上，只留下第一步。', '风停了一瞬，好像在等下一步。', '回头看，足迹还没有消失。',
  '远处那扇窗，开始有了颜色。', '已经能看见门廊了。', '原来，那盏灯一直为你留着。',
];
function random(seed: number) {
  return () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}
function glow(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, color: string) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, 'transparent');
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
}
function tree(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, seed: number, tone: string) {
  const rnd = random(seed);
  ctx.save();
  ctx.translate(x, y);
  function branch(bx: number, by: number, len: number, angle: number, thick: number, depth: number) {
    const ex = bx + Math.sin(angle) * len;
    const ey = by - Math.cos(angle) * len;
    ctx.strokeStyle = tone;
    ctx.lineWidth = thick;
    ctx.beginPath();
    ctx.moveTo(bx, by);
    ctx.quadraticCurveTo((bx + ex) / 2 + 1.5 * thick, (by + ey) / 2, ex, ey);
    ctx.stroke();
    if (depth === 0) return;
    const left = .28 + rnd() * .47;
    const right = .3 + rnd() * .55;
    branch(ex, ey, len * (.59 + rnd() * .21), angle - left, thick * .62, depth - 1);
    branch(bx + (ex - bx) * .72, by + (ey - by) * .72, len * (.54 + rnd() * .18), angle + right, thick * .54, depth - 1);
    if (depth > 3) branch(ex, ey, len * .73, angle * .66, thick * .53, depth - 1);
  }
  ctx.lineCap = 'round';
  branch(0, 0, size * .47, (rnd() - .55) * .25, size * .051, 5);
  ctx.restore();
}
function paintBackdrop(ctx: CanvasRenderingContext2D) {
  const rnd = random(8040);
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, '#131b36'); sky.addColorStop(.36, '#30456e'); sky.addColorStop(.59, '#7183a8'); sky.addColorStop(1, '#c3ccde');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
  glow(ctx, 765, 223, 385, 'rgba(217,193,212,.32)');
  glow(ctx, 798, 134, 105, 'rgba(222,227,255,.30)');
  ctx.save();
  ctx.beginPath(); ctx.arc(798, 134, 24, 0, Math.PI * 2); ctx.clip();
  ctx.fillStyle = '#f1eef2'; ctx.fillRect(773, 109, 50, 50);
  glow(ctx, 805, 140, 24, 'rgba(147,157,187,.38)');
  glow(ctx, 787, 124, 15, 'rgba(177,176,202,.38)');
  glow(ctx, 809, 121, 9, 'rgba(178,182,199,.28)');
  ctx.restore();
  // Layered ribbons catch the last mauve light above the mountains.
  for (let i = 0; i < 18; i++) {
    const cx = 120 + rnd() * 960, cy = 117 + rnd() * 167;
    const radius = 50 + rnd() * 130, height = 2 + rnd() * 14;
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(-.055); ctx.scale(1, height / radius);
    glow(ctx, 0, 0, radius, i % 2 ? 'rgba(205,199,231,.078)' : 'rgba(160,178,220,.09)');
    ctx.restore();
  }
  for (let i = 0; i < 115; i++) {
    const x = rnd() * W; const y = rnd() * 257;
    ctx.fillStyle = `rgba(231,236,254,${.15 + rnd() * .48})`;
    ctx.fillRect(x, y, .3 + rnd() * 1.5, .3 + rnd());
  }
  for (let layer = 0; layer < 4; layer++) {
    const base = 314 + layer * 10;
    ctx.beginPath(); ctx.moveTo(-10, H);
    for (let x = -10; x <= W + 10; x += 8) {
      const y = base - Math.sin(x / (123 - layer * 8) + layer * 1.4) * (27 - layer * 3) -
        Math.sin(x / 47.3 + layer * 2) * 6 - rnd() * (4 + layer * 2);
      ctx.lineTo(x, y);
    }
    ctx.lineTo(W + 10, H); ctx.closePath();
    ctx.fillStyle = ['#7182a0', '#596e94', '#4c6285', '#394e70'][layer]; ctx.fill();
  }
  for (let i = 0; i < 104; i++) {
    const x = i * 10.9 - 15, y = 350 + Math.sin(x / 126) * 13 + rnd() * 10;
    const h = 7 + rnd() * 29;
    ctx.fillStyle = i % 2 ? '#354865' : '#3b506e';
    ctx.beginPath(); ctx.moveTo(x - 5, y); ctx.lineTo(x, y - h); ctx.lineTo(x + 6, y); ctx.fill();
  }
  const snow = ctx.createLinearGradient(0, 298, 0, H);
  snow.addColorStop(0, '#b7c0d2'); snow.addColorStop(.59, '#93a7c6'); snow.addColorStop(1, '#6c82a8');
  ctx.fillStyle = snow;
  ctx.beginPath(); ctx.moveTo(0, 389); ctx.bezierCurveTo(421, 376, 524, 280, 798, 286);
  ctx.bezierCurveTo(970, 295, 1032, 386, W, 375); ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.fill();

  const drift = ctx.createLinearGradient(0, 320, 0, H);
  drift.addColorStop(0, 'rgba(228,234,244,.78)'); drift.addColorStop(1, 'rgba(175,196,223,.07)');
  ctx.fillStyle = drift;
  ctx.beginPath(); ctx.moveTo(204, H); ctx.bezierCurveTo(414, 539, 645, 439, 739, 301);
  ctx.lineTo(765, 304); ctx.bezierCurveTo(711, 473, 584, 522, 499, H); ctx.fill();
  for (let i = 0; i < 190; i++) {
    const x = rnd() * W; const y = 383 + rnd() * 207;
    ctx.strokeStyle = i % 3 ? 'rgba(229,239,255,.13)' : 'rgba(61,82,121,.15)';
    ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 11, y - 3, x + rnd() * 30, y - 1); ctx.stroke();
  }
  for (let i = 0; i < 19; i++) {
    const x = 810 + rnd() * 290;
    tree(ctx, x, 334 + (x - 810) * .22 + rnd() * 22, 24 + rnd() * 82, i + 902, '#526787');
  }
  // Snow-capped fence on the ridge: nearer posts spread farther apart.
  const fence: Point[] = [[481, 375], [552, 352], [605, 335], [645, 321], [677, 310], [698, 302]];
  for (let i = 0; i < fence.length - 1; i++) {
    const [x, y] = fence[i], [nx, ny] = fence[i + 1];
    ctx.lineWidth = 2.1; ctx.strokeStyle = '#566787';
    for (const dy of [-10, -18]) {
      ctx.beginPath(); ctx.moveTo(x, y + dy); ctx.lineTo(nx, ny + dy * .84); ctx.stroke();
    }
  }
  for (let i = 0; i < fence.length; i++) {
    const [x, y] = fence[i], ph = 27 - i * 2;
    ctx.fillStyle = '#4a5a76'; ctx.fillRect(x, y - ph, 4.7 - i * .4, ph);
    ctx.fillStyle = '#dde4ee'; ctx.fillRect(x - .7, y - ph - 1.5, 6 - i * .4, 2);
  }
  // A small original railway shelter, kept deliberately human in scale.
  ctx.fillStyle = '#45536c'; ctx.fillRect(708, 241, 103, 69);
  ctx.fillStyle = '#657188'; ctx.fillRect(714, 249, 91, 58);
  for (let y = 254; y < 308; y += 5) {
    ctx.fillStyle = 'rgba(37,49,72,.42)'; ctx.fillRect(712, y, 95, 1);
    ctx.fillStyle = 'rgba(218,222,230,.15)'; ctx.fillRect(712, y + 1, 95, .8);
  }
  ctx.fillStyle = '#4b526b';
  ctx.beginPath(); ctx.moveTo(810, 249); ctx.lineTo(828, 238); ctx.lineTo(828, 294); ctx.lineTo(810, 309); ctx.fill();
  ctx.fillStyle = '#3a465d';
  ctx.beginPath(); ctx.moveTo(693, 250); ctx.lineTo(748, 205); ctx.lineTo(786, 215); ctx.lineTo(826, 250); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#d1d8e8';
  ctx.beginPath(); ctx.moveTo(694, 244); ctx.lineTo(745, 200); ctx.lineTo(788, 210); ctx.lineTo(829, 245); ctx.lineTo(815, 246);
  ctx.lineTo(782, 219); ctx.lineTo(748, 213); ctx.lineTo(705, 247); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#25334e'; ctx.fillRect(740, 264, 32, 45); ctx.fillRect(715, 259, 18, 23); ctx.fillRect(783, 259, 18, 23);
  ctx.fillStyle = '#99a8bd'; ctx.fillRect(733, 308, 49, 4); ctx.fillRect(729, 312, 56, 4);
  for (const [x, y, s, seed] of [[-7, 590, 262, 344], [80, 504, 148, 234], [179, 452, 101, 152], [1124, 579, 278, 311], [1005, 479, 170, 109], [923, 424, 99, 123]]) {
    tree(ctx, x, y, s, seed, s > 150 ? '#25354f' : '#415673');
  }
  for (let i = 0; i < 96; i++) {
    const x = rnd() * W; const y = 435 + rnd() * 169;
    if (x > 265 && x < 809) continue;
    ctx.strokeStyle = i % 2 ? '#627698' : '#acb9d3';
    ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x - 1, y - 6, x - 6, y - rnd() * 13); ctx.stroke();
  }
}
const rng = random(55209);
const flakes = Array.from({length: 144}, () => [rng() * W, rng() * H, rng() * 7, rng() * 29 + 10, rng() * 2.1 + .35]);

export function ClannadWinter() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stageRef = useRef<HTMLElement>(null);
  const steps = useRef(0);
  const wind = useRef(0);
  const drawStill = useRef(() => {});
  const [count, setCount] = useState(0);
  const [paused, setPaused] = useState(false);
  const frozen = useRef(false);
  function toggleMotion() {
    frozen.current = !frozen.current;
    setPaused(frozen.current);
    drawStill.current();
  }
  function advance() {
    steps.current = Math.min(stops.length, steps.current + 1);
    setCount(steps.current);
    drawStill.current();
  }
  function reset() {
    steps.current = 0;
    setCount(0);
    drawStill.current();
  }

  useEffect(() => {
    const canvas = canvasRef.current;
    const stage = stageRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !stage || !ctx) return;
    const backing = document.createElement('canvas');
    backing.width = W * 2; backing.height = H * 2;
    const art = backing.getContext('2d');
    if (!art) return;
    art.scale(2, 2);
    paintBackdrop(art);
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    let elapsed = 0, last = performance.now();
    let frame = 0, w = 0, h = 0, dpr = 1, warmth = 0, drift = 0, visible = !('IntersectionObserver' in window);
    function draw(now: number) {
      if (!ctx) return;
      if (!frozen.current && !media.matches) elapsed += Math.min(.05, (now - last) / 1000);
      last = now;
      const t = media.matches ? 2 : elapsed;
      drift += ((media.matches ? 0 : wind.current) - drift) * .055;
      const target = steps.current === stops.length ? 1 : steps.current * .085;
      warmth += (target - warmth) * (media.matches || frozen.current ? 1 : .048);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      // Crop toward the trail and cabin on narrow screens without distorting the scenery.
      const scale = Math.max(w / W, h / H);
      ctx.translate((w - W * scale) * .57, (h - H * scale) * .35);
      ctx.scale(scale, scale);
      ctx.drawImage(backing, 0, 0, W, H);
      if (warmth > .01) {
        const lit = warmth * (.95 + Math.sin(t * 1.3) * .05);
        glow(ctx, 756, 286, 65 + lit * 140, `rgba(255,178,113,${lit * .78})`);
        glow(ctx, 748, 332, 26 + lit * 74, `rgba(255,213,145,${lit * .53})`);
        ctx.fillStyle = `rgba(255,220,149,${Math.min(1, lit * 1.18)})`;
        ctx.fillRect(718, 262, 12, 16); ctx.fillRect(786, 262, 12, 16);
        ctx.fillRect(744, 268, 24, 32);
        ctx.fillStyle = `rgba(93,58,57,${lit * .68})`;
        ctx.fillRect(755, 268, 2, 32);
        ctx.fillRect(723.5, 262, 1.4, 16); ctx.fillRect(791.5, 262, 1.4, 16);
        ctx.fillRect(718, 268, 12, 1.2); ctx.fillRect(786, 268, 12, 1.2);
        ctx.fillStyle = `rgba(255,228,169,${lit * .55})`;
        ctx.beginPath(); ctx.moveTo(740, 309); ctx.lineTo(770, 309); ctx.lineTo(761, 326); ctx.lineTo(728, 326); ctx.closePath(); ctx.fill();
      }
      for (let i = 0; i < steps.current; i++) {
        const [x, y] = stops[i];
        const s = 1.04 - i * .125;
        const pulse = i === steps.current - 1 ? .81 + Math.sin(t * 2.6) * .19 : .74;
        glow(ctx, x, y, 36 * s, `rgba(255,222,154,${pulse * .66})`);
        ctx.fillStyle = '#ffefd1';
        ctx.beginPath(); ctx.ellipse(x, y, 3.8 * s, 2.6 * s, -.6, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(47,69,107,.29)';
        ctx.beginPath(); ctx.ellipse(x - 18 * s, y + 8 * s, 4.5 * s, 9 * s, .71, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(x + 3 * s, y + 10 * s, 4.5 * s, 9 * s, .61, 0, Math.PI * 2); ctx.fill();
      }
      for (const [sx, sy, phase, speed, radius] of flakes) {
        const x = ((sx + t * speed * .41 + Math.sin(t * .53 + phase) * 21 + drift * (6 + radius * 21)) % W + W) % W;
        const y = (sy + t * speed) % H;
        ctx.fillStyle = `rgba(239,245,255,${Math.min(.85, .19 + radius * .21)})`;
        ctx.beginPath(); ctx.ellipse(x, y, radius, radius * .83, .2, 0, Math.PI * 2); ctx.fill();
      }
    }
    function tick(now: number) {
      frame = 0;
      if (!visible || document.hidden) return;
      draw(now);
      if (!media.matches && !frozen.current) frame = requestAnimationFrame(tick);
    }
    function resume() { if (!frame && visible && !document.hidden) frame = requestAnimationFrame(tick); }
    drawStill.current = () => { if (media.matches || frozen.current) draw(performance.now()); else resume(); };
    function resize() {
      if (!canvas || !stage) return;
      const rect = stage.getBoundingClientRect();
      w = rect.width; h = rect.height;
      dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.max(1, Math.round(w * dpr));
      canvas.height = Math.max(1, Math.round(h * dpr));
      draw(performance.now());
      resume();
    }
    const ro = new ResizeObserver(resize);
    ro.observe(stage);
    const io = 'IntersectionObserver' in window ? new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (!visible && frame) { cancelAnimationFrame(frame); frame = 0; }
      resume();
    }) : null;
    io?.observe(stage);
    document.addEventListener('visibilitychange', resume);
    media.addEventListener('change', resume);
    resize();
    return () => {
      drawStill.current = () => {};
      cancelAnimationFrame(frame); ro.disconnect(); io?.disconnect(); document.removeEventListener('visibilitychange', resume);
      media.removeEventListener('change', resume);
    };
  }, []);

  return (
    <div className="clannad-winter">
      <section className="clannad-winter__stage" data-testid="clannad-winter-stage" aria-label="冬：雪中的归途" ref={stageRef}
        onPointerMove={(event) => {
          const rect = event.currentTarget.getBoundingClientRect();
          wind.current = Math.max(-1, Math.min(1, (event.clientX - rect.left) / rect.width * 2 - 1));
        }} onPointerLeave={() => { wind.current = 0; }}>
        <canvas aria-hidden="true" ref={canvasRef} />
        <div className="clannad-winter__grain" aria-hidden="true" />
        <header className="clannad-winter__title">
          <span>CLANNAD · 04 / WINTER</span>
          <h2>雪中的归途</h2>
          <p>A light left on.</p>
        </header>
        <footer className="clannad-winter__panel">
          <div className="clannad-winter__story">
            <span className="clannad-winter__count" aria-hidden="true">{String(count).padStart(2, '0')} / 06</span>
            <p aria-live="polite">{count ? verses[count - 1] : '天快黑了。沿着雪路，往灯亮的地方走吧。'}</p>
          </div>
          <div className="clannad-winter__controls">
            <button type="button" onClick={advance} disabled={count === stops.length}>向前一步</button>
            <button type="button" onClick={reset} disabled={count === 0}>重新走</button>
            <button type="button" onClick={toggleMotion}>{paused ? '继续飘雪' : '暂停飘雪'}</button>
          </div>
        </footer>
      </section>
    </div>
  );
}
