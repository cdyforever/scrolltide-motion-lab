import { useEffect, useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import './ClannadAutumn.css';

type Brush = CanvasRenderingContext2D;
type Paint = CanvasGradient | string;
type Point = { x: number; y: number };

const H = 720;
const MARGIN = 20;
const tau = Math.PI * 2;
const colors = ['#ffd462', '#f67a19', '#e64711', '#af2018', '#ffac29', '#bc3012'];
const memories = [
  '放学铃响了，你还在慢吞吞地收书包。',
  '我把今天最红的一片叶子，夹进你的书里。',
  '下坡的路那么短，我们绕远一点吧。',
  '明天，也在这里等你。',
];

function dice(seed: number) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

function wash(b: Brush, y0: number, y1: number, ...stops: string[]) {
  const g = b.createLinearGradient(0, y0, 0, y1);
  stops.forEach((s, i) => g.addColorStop(i / (stops.length - 1), s));
  return g;
}

function glow(b: Brush, x: number, y: number, r: number, shade: string) {
  const g = b.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, shade);
  g.addColorStop(1, shade.slice(0, 7) + '00');
  b.fillStyle = g;
  b.fillRect(x - r, y - r, 2 * r, 2 * r);
}

function dot(b: Brush, x: number, y: number, r: number, color: Paint) {
  b.fillStyle = color;
  b.beginPath();
  b.arc(x, y, r, 0, tau);
  b.fill();
}

function line(b: Brush, x: number, y: number, u: number, v: number, width: number, shade: Paint) {
  b.strokeStyle = shade;
  b.lineWidth = width;
  b.beginPath();
  b.moveTo(x, y);
  b.lineTo(u, v);
  b.stroke();
}

function shape(b: Brush, color: Paint, ...xy: number[]) {
  b.fillStyle = color;
  b.beginPath();
  for (let i = 0; i < xy.length; i += 2) b.lineTo(xy[i], xy[i + 1]);
  b.closePath();
  b.fill();
}

// Angular, seven-lobed momiji silhouette. One reusable stamp for the boughs,
// leaves in flight and little pools of colour along the path.
function mapleStamp() {
  return new Path2D(
    'M0 5 L-6 6 -4.5 4 -9 3 -7 2 -11 -1 -7 -1 -8 -2 -3 0 ' +
    'L-7 -6 -5 -5 -5.5 -9 -2 -5 -2 -7 -1 -2 -1 -8 0 -12 1.5 -6 2 -7 1.5 -2 ' +
    'L4 -7 4 -5 7 -8 6 -4 8 -5 4 0 9 -2 8 -1 12 -1 8 2 9 2 5 4 7 6 Z'
  );
}

function stamp(b: Brush, path: Path2D, x: number, y: number, size: number, angle: number, color: string, fold = 1) {
  b.save();
  b.translate(x, y);
  b.rotate(angle);
  b.scale(size, size * fold);
  b.fillStyle = color;
  b.fill(path);
  if (size > 0.64) {
    line(b, 0, 10, 0, -8, 0.64, '#ffe5a789');
    line(b, 0, 4, 5, -4, 0.5, '#ffe5a76b');
    line(b, 0, 4, -5, -4, 0.5, '#ffe5a76b');
  }
  b.restore();
}

// Repaint the detailed skyline and overlook only on resize. Coordinates are
// height-relative so the sun, tower and bench survive portrait viewports.
function landscape(b: Brush, w: number) {
  const rnd = dice(479);
  const sun = w * 0.428;
  const horizon = 344;
  const left = -MARGIN, right = w + MARGIN;
  b.fillStyle = wash(b, 0, 427, '#403861', '#8b6b95', '#ea8580', '#ffbd68', '#fff1a8');
  b.fillRect(left, 0, right - left, H);
  glow(b, sun, 314, 440, '#ffb04ca8');

  // Broken banks of clouds. Short horizontal strokes bring out the lit edges.
  for (let i = 0; i < 50; i++) {
    const x = rnd() * (w + 200) - 100;
    const y = 28 + rnd() * 280;
    const length = (36 + rnd() * 247) * (1.32 - y / 415);
    const height = length * (0.022 + rnd() * 0.12);
    const tint = y < 166 ? '#71507785' : '#e96c587d';
    b.save();
    b.translate(x, y);
    b.rotate((sun - x) / w * 0.18);
    for (let pass = 0; pass < 2; pass++) {
      b.fillStyle = pass === 0 ? '#ffca816e' : tint;
      for (let n = 0; n < 40; n++) {
        const p = rnd() * 2 - 1;
        const r = (1 - Math.abs(p)) * (0.7 + 0.3 * rnd());
        const h = height * r;
        b.beginPath();
        b.ellipse(length * p, -h * (0.5 + rnd() * 0.8) - pass * 3, 2 + length * rnd() * 0.23, 0.55 + h * rnd(), 0, 0, tau);
        b.fill();
      }
    }
    for (let j = 0; j < 15; j++) {
      b.fillStyle = '#ffd0907a';
      b.fillRect(length * (rnd() - 0.6) * 2, rnd() * 7, length * 0.35 * rnd(), rnd() * 2);
    }
    b.restore();
  }
  glow(b, sun, 280, 253, '#ffe082f4');
  glow(b, sun, 280, 100, '#fffbb9');
  dot(b, sun, 280, 38, '#fffde3');
  for (let i = 0; i < 36; i++) {
    b.fillStyle = '#fffad888';
    b.fillRect(sun - 222 + rnd() * 350, 275 + rnd() * 60, 10 + rnd() * 120, rnd() * 2);
  }

  // Three mountain silhouettes recede through amber mist.
  for (let k = 0; k < 3; k++) {
    b.beginPath();
    b.moveTo(left, H);
    let jitter = 0;
    for (let x = left; x <= right + 3; x += 3) {
      const a = x + 87 * k;
      jitter = jitter * 0.89 + 4 * (rnd() - 0.5);
      const y = horizon + k * 33 - 78 * Math.abs(x - sun) / w +
        14 * Math.sin(a / 105) + 13 * Math.cos(a / 69) + 6 * Math.cos(a / 30) + jitter;
      b.lineTo(x, y);
    }
    b.lineTo(right, H);
    b.fillStyle = wash(b, 243 + k * 38, 448 + k * 28, ['#d57276', '#ac536a', '#70395e'][k], '#ffd289');
    b.fill();
  }

  // The old part of town: low gables, lit windows and tiny television aerials.
  for (let row = 0; row < 4; row++) {
    for (let x = left - 8; x < right; ) {
      const a = 10 + rnd() * 38 + row * 6;
      const y = 397 + 27 * row - rnd() * 30 - 19 * Math.sin(x / 110);
      const roof = ['#ba6563', '#93445a', '#733851', '#562741'][row];
      b.fillStyle = rnd() > 0.5 ? '#c76950' : '#e88c61';
      b.fillRect(x, y, a, 78);
      b.fillStyle = roof;
      b.fillRect(x + a * 0.65, y, a * 0.35, 68);
      shape(b, roof, x - 3, y, x + a * 0.14, y - 10, x + a * 0.86, y - 10, x + a + 4, y, x, y + 3);
      line(b, x + 2, y - 9, x + a * 0.85, y - 9, 1, '#ffcc7c');
      if (rnd() < 0.27) {
        line(b, x + 4, y - 5, x + 4, y - 28, 1.3, roof);
        line(b, x - 3, y - 24, x + 11, y - 24, 1, roof);
      }
      for (let n = 4; n < a - 4; n += 8) {
        b.fillStyle = rnd() > 0.68 ? '#fff5ad' : roof;
        b.fillRect(x + n, y + 7, 4, 6);
      }
      x += a - 1;
    }
  }
  glow(b, sun, 350, Math.min(470, w * 0.5), '#ffdb79fa');
  glow(b, sun, 309, 160, '#fffbcd56');
  dot(b, sun, 280, 36, '#fffde9');
  b.fillStyle = wash(b, 405, 566, '#6b355000', '#65243e');
  b.fillRect(left, 401, w + 40, 319);
}

function school(w: number) {
  const s = Math.min(1.12, w / 990);
  return { x: 0.69 * w, y: 418, s };
}

function paintSchool(b: Brush, w: number) {
  const { x, y, s } = school(w);
  const rnd = dice(24);
  b.save();
  b.translate(x, y);
  b.scale(s, s);
  const shadow = '#4e304b';
  const roof = '#61334c';
  const sun = '#ffba63';
  // Roof tiles, shallow eaves, classroom bays and the end stairwell.
  b.fillStyle = wash(b, -8, 130, '#a05554', '#6a394e');
  b.fillRect(-211, -4, 434, 146);
  b.fillStyle = '#dc805b';
  b.fillRect(-211, -4, 13, 137);
  for (let k = 0; k < 3; k++) {
    const top = k * 36 + 6;
    for (let i = 0; i < 27; i++) {
      const u = -197 + i * 15;
      b.fillStyle = rnd() > 0.63 ? '#834453' : shadow;
      b.fillRect(u, top, 12, 24);
      b.fillStyle = rnd() > 0.73 ? '#ffb464' : '#dd7660';
      b.fillRect(u + 1, top + 2, 4, 20);
      b.fillRect(u + 7, top + 2, 4, 20);
      b.fillStyle = shadow;
      b.fillRect(u, top + 7, 12, 1.6);
    }
    line(b, -212, top + 28, 224, top + 28, 4, roof);
    line(b, -213, top + 26, 224, top + 26, 1.2, '#f6905a');
  }
  shape(b, roof, -224, 0, -199, -32, 200, -32, 232, 0);
  shape(b, '#ef8253', -224, 0, -199, -32, -178, 0);
  for (let x = -177; x < 223; x += 9) line(b, x, 0, x - 19, -32, 1.3, '#b95346');
  line(b, -197, -33, 201, -33, 2, '#fdae5f');
  line(b, -222, 0, 234, 0, 6.5, shadow);

  // Clock tower: amber glass, slate roof, five o'clock hands, iron finial.
  b.fillStyle = wash(b, -96, 112, '#c67b61', '#924a4e');
  b.fillRect(-37, -92, 74, 212);
  b.fillStyle = '#f9a962';
  b.fillRect(-37, -92, 9, 196);
  b.fillStyle = roof;
  b.fillRect(29, -92, 8, 196);
  for (const yy of [-89, -29, -23]) {
    b.fillStyle = shadow;
    b.fillRect(-39, yy, 78, 3);
  }
  for (let i = -1; i <= 1; i++) {
    const u = i * 14;
    b.fillStyle = shadow;
    b.fillRect(u - 4.2, -12, 9, 76);
    b.fillStyle = sun;
    b.fillRect(u - 3, -10, 5, 68);
    b.fillStyle = shadow;
    for (let yy = 0; yy < 64; yy += 14) b.fillRect(u - 2.5, yy, 6, 1.5);
  }
  shape(b, shadow, -47, -90, -12, -122, 10, -122, 48, -90);
  shape(b, sun, -47, -90, -12, -122, 0, -122, -29, -90);
  line(b, 0, -121, 0, -150, 2, shadow);
  dot(b, 0, -150, 2.1, shadow);
  line(b, -13, -139, 10, -139, 1.5, shadow);
  dot(b, 0, -58, 22, shadow);
  dot(b, 0, -58, 19, '#ffdb99');
  for (let k = 0; k < 12; k++) {
    dot(b, Math.sin(k * tau / 12) * 16, -58 + Math.cos(k * tau / 12) * 16, 1, shadow);
  }
  line(b, 0, -58, 0, -72, 1.9, shadow);
  line(b, 0, -58, 5, -49, 2.6, shadow);
  dot(b, 0, -58, 2, shadow);
  b.restore();
}

// Foreground plane: the last bench on the hill, a sunlit handrail, long
// shadows and brushy masses of vermilion leaves. Painted to a separate plate.
function overlook(b: Brush, w: number, leaf: Path2D) {
  const rnd = dice(2593);
  const left = -MARGIN;
  const right = w + MARGIN;
  const dark = '#321a30';
  const bronze = '#985033';
  const sun = w * 0.428;
  const bench = w * 0.36;
  const s = Math.min(1.29, w / 1040);
  const bush = (x: number, y: number, r: number) => {
    const light = rnd() > 0.5 ? '#cc4330' : '#f0752a';
    dot(b, x, y, r, '#722035');
    for (let i = 0; i < 56; i++) {
      const a = rnd() * tau;
      const dx = r * Math.cos(a) * rnd(), dy = r * Math.sin(a);
      dot(b, x + dx, y + dy, 1 + rnd() * r * 0.36, dy < -r * 0.65 ? light : '#8c2531');
    }
  };
  for (let x = left; x < right + 30; x += 22) {
    const y = 524 - 20 * Math.cos(x / 67) - rnd() * 13;
    bush(x, y, 17 + rnd() * 33);
  }
  b.fillStyle = wash(b, 485, 540, '#53213400', '#532134');
  b.fillRect(left, 485, w + 40, 120);
  // Backlit paving stones and shadows.
  b.fillStyle = wash(b, 542, H, '#c55837', '#763243', '#342038');
  b.fillRect(left, 543, w + 40, 177);
  glow(b, sun, 581, 340, '#ff9d43c2');
  for (let i = 0; i < 3700; i++) {
    const y = 544 + rnd() * 176;
    b.fillStyle = rnd() > 0.4 ? '#ffb96020' : '#53183240';
    b.fillRect(left + rnd() * (w + 40), y, 3 + rnd() * 24, 0.3 + rnd() * 2);
  }
  for (let i = 0; i < 10; i++) {
    const x = sun + (rnd() - 0.5) * w * 2;
    line(b, x, 548, x + (x - sun) * 0.58, 720, 1.4, '#65293369');
  }
  for (const y of [558, 583, 637, 712]) {
    line(b, left, y, right, y, 1, '#ffac6455');
    line(b, left, y + 1.4, right, y + 1.4, 1.7, '#4d18334a');
  }
  // Iron railing.
  for (let x = left; x < right; x += 127) {
    line(b, x, 542, x + (x - sun) * 0.61, H, 7, '#561c3488');
    b.fillStyle = dark;
    b.fillRect(x - 3, 480, 6, 64);
    b.fillRect(x - 6, 539, 12, 6);
    b.fillStyle = '#fd9952';
    b.fillRect(x > sun ? x - 3 : x + 2, 480, 1.5, 59);
  }
  for (const y of [476, 511]) {
    line(b, left, y, right, y, y === 476 ? 6 : 3.5, dark);
    line(b, left, y - (y === 476 ? 3 : 2), right, y - (y === 476 ? 3 : 2), 1.6, '#ffb262');
  }
  // Two iron supports, bevelled wooden slats, and the four bolts on each.
  b.save();
  b.translate(bench, 583);
  b.scale(s, s);
  shape(b, '#592139b8', -142, -14, 124, -14, 200, 89, -306, 89);
  for (const x of [-97, 97]) {
    line(b, x, -60, x - 6, -1, 9, dark);
    line(b, x, -37, x + 8, -10, 7, dark);
    line(b, x + 4, -105, x, -40, 8, dark);
    dot(b, x + 4, -105, 4, dark);
    line(b, x - 3, -8, x - 7, -1, 7, dark);
  }
  for (let j = 0; j < 4; j++) {
    const y = -110 + j * 18;
    const x = -128 - j;
    b.fillStyle = wash(b, y, y + 15, bronze, '#582638', dark);
    b.fillRect(x, y, 258, 15);
    b.fillStyle = '#ffbd64';
    b.fillRect(x, y, 258, 1.3);
    for (let k = 0; k < 12; k++) {
      b.fillStyle = '#ff995523';
      b.fillRect(x + rnd() * 170, y + rnd() * 14, 14 + rnd() * 70, 0.7);
    }
    for (const u of [-96, 96]) dot(b, u, y + 7, 1.5, '#db8153');
  }
  shape(b, dark, -128, -44, 126, -44, 137, -31, -141, -31);
  line(b, -139, -31, 135, -31, 5, dark);
  line(b, -139, -34, 135, -34, 1.4, '#ca5c3d');
  b.restore();

  // Beneath the trees, warm carpet of leaves and clumps of backlit grass.
  for (let i = 0; i < 1050; i++) {
    const x = left + rnd() * (w + 40);
    const y = 544 + Math.pow(rnd(), 2.6) * 170;
    if (Math.abs(x - sun) < w * 0.28 && rnd() > 0.27) continue;
    stamp(b, leaf, x, y, 0.22 + (y - 540) / 150 * rnd(), 0.46 * rnd() - 0.23, colors[i % colors.length], 0.2 + rnd() * 0.25);
  }
  const tuft = (x: number, y: number, h: number) => {
    for (let i = 0; i < 12; i++) {
      const tip = x + (rnd() - 0.54) * h;
      shape(b, i % 5 === 0 ? '#ec6b24' : dark, x - 3, y, tip, y - h * rnd(), x + 5, y);
    }
  };
  for (let i = 0; i < 120; i++) {
    const v = rnd() ** 2;
    const x = i % 2 ? w * v * 0.23 : w * (1 - v * 0.34);
    tuft(x, 554 + rnd() * 22, 12 + rnd() * (1 - v) * 112);
    tuft(x, 734, 20 + rnd() * (1 - v) * 140);
  }
  // Tree trunks and forked branches framing the clearing.
  const tree = (mirror: boolean) => {
    b.save();
    if (mirror) { b.translate(w, 0); b.scale(-1, 1); }
    const scale = Math.min(1.25, w / 1180);
    b.scale(scale * (mirror ? 0.83 : 1), mirror ? 0.93 : 1);
    const bark = wash(b, 0, 565, '#3a182d', '#511833', '#29152b');
    b.fillStyle = bark;
    b.fill(new Path2D('M-55 607 Q46 559 35 390 L20 203 Q8 162 -36 81 L-33 -23 L42 -23 Q17 136 64 194 Q110 150 163 43 L182 52 Q169 117 112 178 Q49 232 86 374 Q80 566 146 595 L82 583 L115 611 L35 586 L-42 627Z'));
    shape(b, '#ed5827', 99, 188, 78, 230, 72, 270, 77, 325, 84, 416, 79, 274, 90, 220);
    for (let k = 0; k < 12; k++) {
      const off = rnd() * 39;
      line(b, 32 + off, 280 - rnd() * 80, 43 + off, 490 + rnd() * 65, 0.6 + rnd() * 2, '#a8392528');
    }
    const branch = (x: number, y: number, u: number, v: number, t: number) => {
      shape(b, bark, x, y - t, u, v, x + 5, y + t);
    };
    branch(49, 197, 184, 116, 13);
    branch(157, 134, 392, 46, 8);
    branch(81, 209, 219, 142, 6);
    branch(106, 144, 318, 129, 5);


    // Slivers of gold, orange and crimson at each cluster's sun-facing edge.
    const palette = ['#48182c', '#71112b', '#96172a', '#bb251f', '#e03e15', '#ff6a15', '#ffae2d'];
    for (let j = 0; j < 108; j++) {
      const x = rnd() ** 1.65 * (mirror ? 475 : 538) - 22;
      const y = (0.14 + rnd() * 0.86) * 330 * Math.exp(-x / 215) - 5;
      const size = 21 + rnd() * 56;
      const hue = Math.floor((x / 528 + y / 322) * 1.8 + rnd() * 2);
      for (let i = 0; i < 38; i++) {
        const a = rnd() * tau, r = Math.sqrt(rnd());
        const dx = Math.cos(a) * r * size, dy = Math.sin(a) * r * size * 0.68;
        const c = Math.min(6, Math.max(0, Math.floor(hue + (dx + dy) / size * 1.8 + rnd() * 1.8)));
        stamp(b, leaf, x + dx, y + dy, 0.35 + rnd() * 1.25, a, palette[c], 0.58 + rnd() * 0.48);
      }
    }
    b.restore();
  };
  tree(true);
  tree(false);
  // Amber light spilling over the dark rail and backrest.
  b.globalCompositeOperation = 'source-atop';
  glow(b, sun, 372, 359, '#ff99315b');
  b.globalCompositeOperation = 'source-over';
}

export function ClannadAutumn() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [memory, setMemory] = useState(-1);
  const [paused, setPaused] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const controls = useRef({ play: (_paused: boolean) => {}, gust: () => {}, recall: () => {} });

  useEffect(() => {
    const screen = canvas.current!;
    const b = screen.getContext('2d', { alpha: false })!;
    const town = document.createElement('canvas');
    const hill = document.createElement('canvas');
    const leaf = mapleStamp();
    const rnd = dice(2921);
    let w = 0, scale = 1, time = 0, last = 0, frame = 0;
    let visible = true, stopped = paused, focus = 0, tilt = 0, wind = 0, dragId = -1;
    let lastLift = -1;
    let start: Point = { x: 0, y: 0 }, cursor = start, dragged = false, chapter = -1;
    const leaves = Array.from({ length: 73 }, (_, i) => ({
      x: rnd(), y: rnd() * 585, vx: 0, vy: 0,
      a: rnd() * tau, size: 0.18 + rnd() ** 2 * 1.53, color: colors[i % colors.length],
    }));
    const sparks = Array.from({ length: 69 }, () => ({ x: rnd(), y: rnd(), a: rnd() * tau, r: 0.5 + rnd() * 2.3 }));
    const lights: (Point & { age: number; index: number })[] = [];

    function draw(dt: number) {
      if (!w) return;
      time += dt;
      tilt += (focus - tilt) * (1 - Math.exp(-dt * 4.1));
      wind *= Math.exp(-dt * 1.24);
      b.drawImage(town, -MARGIN - tilt * 3, 0, w + 2 * MARGIN, H);
      const tower = school(w);
      // Send each light to a bank of school windows. At rest the glow stays on.
      for (let i = 0; i <= chapter; i++) {
        const { x, y } = destination(i);
        b.fillStyle = '#fff8ab';
        for (let j = 0; j < 3; j++) b.fillRect(x + (j - 1) * 15 * tower.s, y - 6 * tower.s, 9 * tower.s, 15 * tower.s);
        glow(b, x, y, tower.s * 65, '#ffd563b0');
      }
      // Distant birds.
      for (let j = 0; j < 6; j++) {
        const x = ((time * 23 + w * 0.49 + j * 22) % (w + 180)) - 90;
        const y = 181 - Math.sin(time * 0.4 + j) * 7 + Math.abs(j - 2) * 10;
        const wing = 5 * Math.sin(time * 4.7 + j);
        b.beginPath();
        b.moveTo(x - 7, y + wing);
        b.quadraticCurveTo(x - 4, y - 3, x, y + 1);
        b.quadraticCurveTo(x + 4, y - 3, x + 7, y + wing);
        b.lineWidth = 1.6;
        b.strokeStyle = '#7b3f49';
        b.stroke();
      }
      b.drawImage(hill, -MARGIN - tilt * 15, 0, w + 2 * MARGIN, H);

      for (const l of leaves) {
        const power = 0.5 + l.size;
        const dx = l.x * w - cursor.x, dy = l.y - cursor.y;
        const force = dragId < 0 ? 0 : Math.exp(-(dx * dx + dy * dy) / 28500);
        l.vx += dt * (wind * 4 * power - l.vx * 3.3 - dy * force * 8);
        l.vy += dt * (-Math.abs(wind) * Math.min(1, l.y / 500) * 1.5 - l.vy * 2.7 + dx * force * 8);
        l.x += dt * ((26 + 26 * Math.sin(time * 1.4 + l.a)) * power + l.vx) / w;
        l.y += dt * (27 * power + 18 * Math.cos(time * 1.64 + l.a) + l.vy);
        if (l.y > 588 || l.y < -250 || l.x < -0.08 || l.x > 1.08) {
          l.x = rnd();
          l.y = -30 * rnd();
          l.vx = l.vy = 0;
        }
        const spin = time * (1.6 + l.size * 0.6) + l.a;
        b.globalAlpha = Math.min(1, Math.max(0, (588 - l.y) / 34));
        stamp(b, leaf, l.x * w, l.y, l.size, spin + 0.7 * Math.sin(spin * 0.9), l.color, Math.cos(spin * 1.5));
      }
      b.globalAlpha = 1;
      b.globalCompositeOperation = 'lighter';
      for (const p of sparks) {
        const a = time * 0.54 + p.a;
        const x = p.x * w + Math.sin(a) * 42;
        const y = 536 - (p.y * 435 + time * 14) % 435;
        b.globalAlpha = Math.max(0, Math.sin(a * 2.8)) * Math.sin(Math.PI * (536 - y) / 435);
        if (p.r > 1.7) glow(b, x, y, p.r * 6, '#ff933769');
        dot(b, x, y, p.r, '#ffcd75');
      }
      b.globalAlpha = 1;
      for (let j = lights.length - 1; j >= 0; j--) {
        const l = lights[j];
        l.age += dt;
        if (l.age >= 1.8) { lights.splice(j, 1); continue; }
        const u = destination(l.index);
        for (let k = 0; k < 18; k++) {
          const t = Math.min(1, Math.max(0, (l.age - k * 0.015) / 1.43));
          const p = t * t * (3 - 2 * t);
          const x = (1 - p) * l.x + p * u.x + Math.sin(t * tau) * 36;
          const y = (1 - p) * l.y + p * u.y - Math.sin(Math.PI * t) * 124;
          b.globalAlpha = (1 - k / 18) * Math.min(1, (1.8 - l.age) / 0.25);
          dot(b, x, y, 1.4 + (18 - k) * 0.19, '#ffcc68');
          if (k === 0) glow(b, x, y, 44, '#ffa617ee');
        }
      }
      b.globalAlpha = 1;
      b.globalCompositeOperation = 'source-over';
    }

    function destination(index: number) {
      const { x, y, s } = school(w);
      return { x: x + [-151, -91, 74, 148][index] * s - tilt * 3, y: y + 21 * s };
    }

    function tick(now: number) {
      frame = 0;
      if (stopped || !visible || document.hidden) return;
      draw(last ? Math.min(0.05, (now - last) / 1000) : 0);
      last = now;
      resume();
    }

    function resume() {
      if (!frame && !stopped && visible && !document.hidden) frame = requestAnimationFrame(tick);
    }

    function resize() {
      const rect = screen.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      scale = rect.height * Math.min(2, window.devicePixelRatio) / H;
      w = H * rect.width / rect.height;
      screen.width = Math.round(w * scale);
      screen.height = Math.round(H * scale);
      b.setTransform(scale, 0, 0, scale, 0, 0);
      for (const plate of [town, hill]) {
        plate.width = Math.ceil((w + MARGIN * 2) * scale);
        plate.height = screen.height;
        const brush = plate.getContext('2d')!;
        brush.setTransform(scale, 0, 0, scale, MARGIN * scale, 0);
        if (plate === town) { landscape(brush, w); paintSchool(brush, w); }
        else overlook(brush, w, leaf);
      }
      draw(0);
      resume();
    }

    function point(e: PointerEvent) {
      const rect = screen.getBoundingClientRect();
      return { x: (e.clientX - rect.left) * w / rect.width, y: (e.clientY - rect.top) * H / rect.height };
    }
    function down(e: PointerEvent) {
      if (!e.isPrimary || e.button !== 0) return;
      start = cursor = point(e);
      dragId = e.pointerId;
      screen.setPointerCapture(dragId);
      dragged = false;
    }
    function move(e: PointerEvent) {
      if (!e.isPrimary) return;
      const p = point(e);
      focus = p.x / w * 2 - 1;
      if (dragId === e.pointerId) {
        if (Math.hypot(p.x - start.x, p.y - start.y) > 9) dragged = true;
        wind = Math.max(-720, Math.min(720, wind + (p.x - cursor.x) * 3));
        if (dragged && !stopped && time - lastLift > 0.095) {
          lastLift = time;
          for (let i = 0; i < 4; i++) {
            const l = leaves[Math.floor(rnd() * leaves.length)];
            l.x = (p.x + (rnd() - 0.5) * 74) / w;
            l.y = Math.min(p.y + 26 * rnd(), 568);
            l.vx = 0.48 * wind;
            l.vy = -130 - rnd() * 280;
          }
        }
      }
      cursor = p;
    }
    function recall(p = { x: w * 0.36, y: 475 }) {
      chapter = (chapter + 1) % memories.length;
      setMemory(chapter);
      if (stopped) draw(0);
      else {
        if (lights.length >= 6) lights.shift();
        lights.push({ ...p, age: 0, index: chapter });
      }
    }
    function up(e: PointerEvent) {
      if (dragId !== e.pointerId) return;
      dragId = -1;
      if (!dragged && e.type === 'pointerup') recall(point(e));
      focus = 0;
    }
    function leave() { if (dragId < 0) focus = 0; }
    function gust() {
      wind = 645;
      for (let i = 0; i < 24; i++) {
        Object.assign(leaves[i], { x: rnd() * 0.63, y: 554 + rnd() * 30, vy: -100 - rnd() * 420, vx: rnd() * 330 });
      }
      if (stopped) {
        for (let i = 0; i < 24; i++) leaves[i].y -= rnd() * 355;
        draw(0);
      }
    }
    function play(value: boolean) {
      stopped = value;
      setPaused(stopped);
      last = 0;
      resume();
    }
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const preference = () => play(motion.matches);
    controls.current = { play, gust, recall };
    const ro = new ResizeObserver(resize);
    ro.observe(screen);
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      last = 0;
      resume();
    });
    io.observe(screen);
    motion.addEventListener('change', preference);
    screen.addEventListener('pointerdown', down);
    screen.addEventListener('pointermove', move);
    screen.addEventListener('pointerup', up);
    screen.addEventListener('pointercancel', up);
    screen.addEventListener('pointerleave', leave);
    document.addEventListener('visibilitychange', resume);
    return () => {
      ro.disconnect();
      io.disconnect();
      cancelAnimationFrame(frame);
      motion.removeEventListener('change', preference);
      screen.removeEventListener('pointerdown', down);
      screen.removeEventListener('pointermove', move);
      screen.removeEventListener('pointerup', up);
      screen.removeEventListener('pointercancel', up);
      screen.removeEventListener('pointerleave', leave);
      document.removeEventListener('visibilitychange', resume);
      for (const plate of [screen, town, hill]) plate.width = plate.height = 0;
    };
  }, []);

  return (
    <div className="clannad-autumn">
      <section className="clannad-autumn__stage" aria-label="秋：夕照书签" data-testid="clannad-autumn-stage">
        <canvas ref={canvas} role="button" tabIndex={0} aria-label="划动卷起落叶，轻点或按回车翻阅回忆"
          onKeyDown={e => {
            if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); controls.current.recall(); }
          }} />
        <header>
          <span>CLANNAD · 03 / AUTUMN</span>
          <h2>夕照书签</h2>
          <p>After School</p>
        </header>
        <footer>
          <div className="clannad-autumn__memory" aria-live="polite">
            <span>{memory < 0 ? '17 : 00' : '0' + (memory + 1) + ' / 04'}</span>
            <p key={memory}>{memory < 0 ? '划过坡道卷起落叶，轻点画面翻开回忆。' : memories[memory]}</p>
          </div>
          <div className="clannad-autumn__controls">
            <button type="button" onClick={() => controls.current.gust()}>吹起秋风</button>
            <button type="button" onClick={() => controls.current.recall()}>翻一页</button>
            <button type="button" aria-label={paused ? '继续播放' : '暂停动画'} onClick={() => controls.current.play(!paused)}>
              {paused ? <Play size={16} /> : <Pause size={16} />}
            </button>
          </div>
        </footer>
      </section>
    </div>
  );
}
