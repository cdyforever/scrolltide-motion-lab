import { useEffect, useRef, useState } from 'react';
import { Flower2, Pause, Play, RotateCcw } from 'lucide-react';
import './ClannadSpring.css';

const TAU = 2 * Math.PI;
type Brush = CanvasRenderingContext2D;
const pinks = ['#fffef5', '#ffe5ef', '#ffaccc', '#ff84ae', '#f26f9f'];
const wishes = [
  '坡道那么长，幸好有人放慢了脚步。',
  '那天，风把两张车票吹到了一起。',
  '往后的每个春天，都一起走吧。',
];

// The landscape uses a 1600×900 paper space. Paint once, then move the
// camera and the live petals independently; no raster assets or fonts needed.
function paintHill(c: Brush) {
  let seed = 202604;
  const rand = () => ((seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296);
  const pick = (colors: string[]) => colors[Math.floor(rand() * colors.length)];
  const rect = (color: string, x: number, y: number, w: number, h: number) => {
    c.fillStyle = color;
    c.fillRect(x, y, w, h);
  };
  const wash = (top: number, bottom: number, ...colors: string[]) => {
    const g = c.createLinearGradient(0, top, 0, bottom);
    colors.forEach((color, index) => g.addColorStop(index / (colors.length - 1), color));
    return g;
  };
  function shape(color: string | CanvasGradient, d: string, width = 0) {
    const path = new Path2D(d);
    if (width) {
      c.lineWidth = width;
      c.strokeStyle = color;
      c.stroke(path);
    } else {
      c.fillStyle = color;
      c.fill(path);
    }
  }
  function dab(color: string, x: number, y: number, rx: number, ry = rx, angle = 0) {
    c.fillStyle = color;
    c.beginPath();
    c.ellipse(x, y, rx, ry, angle, 0, TAU);
    c.fill();
  }
  function glow(x: number, y: number, radius: number, color: string) {
    const g = c.createRadialGradient(x, y, 0, x, y, radius);
    g.addColorStop(0, color);
    g.addColorStop(1, color.slice(0, 7) + '00');
    c.fillStyle = g;
    c.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  }

  // Sky, long high-altitude streaks, and two banks of cumulus.
  c.lineCap = c.lineJoin = 'round';
  c.fillStyle = wash(0, 570, '#449cdd', '#8ed8f5', '#dcf5fc', '#fff6da');
  c.fillRect(0, 0, 1600, 900);
  for (let i = 0; i < 80; i++) {
    dab('#ffffff30', rand() * 1600, rand() * 460, 15 + rand() * 112, rand() * 2, -0.13);
  }
  for (const [x, y, r] of [[464, 294, 150], [650, 353, 113], [1025, 247, 117], [1190, 304, 140]]) {
    for (let i = 0; i < 130; i++) {
      const dx = rand() * 2 - 1, top = Math.sqrt(1 - dx * dx);
      const py = y - r * (top * rand() * 0.63 + Math.sin(dx * 5) * 0.12);
      const s = r * (0.07 + rand() * 0.17);
      dab('#ffffff70', x + dx * r, py, s * 1.45, s);
    }
    for (let i = 0; i < 44; i++) {
      dab('#b7e2f74d', x + (rand() - 0.5) * r * 2.2, y - rand() * r * 0.28, rand() * r * 0.45, rand() * r * 0.12);
    }
  }
  shape('#abced9', 'M0 400Q240 355 407 402T738 412Q790 407 871 372T1098 390L1600 390V620H0Z');
  shape('#86b9b8', 'M0 451Q127 422 296 454T660 476Q818 469 906 431T1155 438L1600 442V620H0Z');

  // Classroom windows carry individual reflections; a small copper-roofed clock marks the crest.
  rect('#f8ead7', 680, 380, 410, 169);
  rect('#9ab0be', 680, 382, 410, 9);
  rect('#587898', 675, 375, 420, 6);
  rect('#f5f8ef', 675, 372, 420, 3);
  for (let row = 0; row < 4; row++) {
    const y = 399 + row * 39;
    rect('#bfbbc3', 680, y + 25, 410, 3);
    for (let col = 0; col < 22; col++) {
      const x = 689 + col * 18;
      rect(pick(['#7da6c4', '#a8cbe0', '#92abbe', '#b3d2db']), x, y, 14, 22);
      rect('#6582a4', x, y, 14, 4);
      rect('#fff9e0', x, y + 5, 14, 1.4);
      if (rand() > 0.74) shape('#fff6dcaa', `M${x} ${y + 6}h14l-14 16Z`);
    }
  }
  rect('#fcf2da', 792, 303, 76, 229);
  rect('#a1b2c5', 864, 303, 15, 232);
  rect('#aeb6b7', 792, 302, 72, 14);
  rect('#e1cfbb', 795, 366, 66, 4);
  shape('#577e95', 'M781 303L834 258L888 303Z');
  shape('#79b8be', 'M781 303L834 258L862 303Z');
  shape('#476583', 'M782 304H888M834 265V237', 3);
  dab('#fbd78d', 834, 240, 4);
  dab('#5a7188', 828, 340, 22);
  dab('#fffbe8', 828, 340, 19);
  for (let i = 0; i < 12; i++) {
    dab('#7899b0', 828 + Math.cos(i * TAU / 12) * 16, 340 + Math.sin(i * TAU / 12) * 16, 1.1);
  }
  shape('#52617b', 'M820 346L828 340L839 348', 2);
  for (let i = 0; i < 3; i++) {
    rect('#809eb1', 804 + i * 18, 383, 11, 78);
    rect('#deb9ad', 797 + i * 18, 379, 2, 90);
  }
  for (let i = 0; i < 105; i++) {
    const x = 570 + rand() * 555;
    const r = rand() * 32 + 14;
    if (Math.abs(x - 805) > 35 + r) {
      dab(pick(['#7eb0a2','#90b8a7','#aac89c','#add48e']), x, 527 - r * 0.62, r, r * 0.85);
    }
  }
  rect('#7090a0', 774, 471, 63, 53);
  for (let i = 0; i < 4; i++) {
    rect('#bfd7d6', 776 + i * 15.5, 473, 12, 42);
    rect('#fff6d8', 776 + i * 15.5, 499, 12, 2);
  }
  rect('#eff1de', 766, 465, 80, 7);
  for (const x of [754, 847]) {
    rect('#9ea8b1', x, 480, 14, 50);
    rect('#e4ded4', x, 480, 10, 50);
    rect('#767e8f', x - 2, 477, 18, 4);
  }
  // Power lines hang in catenary-like curves instead of converging on straight rays.
  for (let i = 0; i < 3; i++) {
    c.save();
    c.translate(0, i * 13);
    shape('#53648aa6', 'M6 -39Q377 253 578 263Q667 330 734 399Q842 475 1050 325Q1232 279 1650 -22', 1.7);
    c.restore();
  }
  for (const [x, y, s] of [[580, 255, 1],[735, 394, 0.55],[1051, 318, 0.82]]) {
    c.save();
    c.translate(x, y);
    c.scale(s, s);
    shape('#607699', 'M0 330V-8M-26 9H26M-16 35H16', 5);
    rect('#869daf', 4, 52, 16, 37);
    rect('#f7e9ce', 5, 52, 3, 37);
    for (let i = -1; i <= 1; i++) rect('#647c98', 22 * i - 2, 0, 5, 7);
    c.restore();
  }

  // Sloping pavement, two shaded verges and patches of sunlight.
  c.fillStyle = wash(501, 900, '#8eb9a3', '#477f7d', '#364f69');
  c.fillRect(0, 529, 1600, 380);
  shape(wash(495, 905, '#fff4da', '#eadaca', '#bfb1be', '#9a93b1'), 'M742 519Q790 516 871 519L1525 900H33Z');
  shape('#d6c3c899', 'M742 519L62 900H0V841Z M871 519L1600 820V900H1490Z');
  shape('#fff8e6', 'M742 519L133 900H97Z M871 519L1434 900H1466Z');
  shape('#68628280', 'M742 519L110 900H83Z M871 519L1466 900H1480Z');
  for (let i = 0; i < 1600; i++) {
    const h = rand() ** 1.4;
    const x = 804 + (rand() - 0.5) * (115 + h * 1350), y = 520 + h * 380;
    if (Math.cos(x / 110 + y / 53) + Math.sin(y / 22 - x / 139) > 0.3) {
      dab('#56498b20', x, y, h * (rand() * 55 + 4), h * (rand() * 12 + 2), -0.16);
    } else {
      dab('#fff5c52e', x, y, rand() * 28 * h, rand() * 8 * h, -0.2);
    }
  }
  for (let i = 0; i < 1700; i++) {
    const q = rand();
    const x = 805 + (rand() < 0.5 ? -1 : 1) * (60 + q * 690) * (1 - rand() ** 3);
    dab(pick(pinks), x, 516 + q * 394, 0.8 + 4 * q, 0.4 + q * 1.5, rand() * 0.9 - 0.45);
  }

  // Branches fork in several broad strokes. Each flower mass is shaded
  // from beneath before smaller, brighter flecks break up the silhouette.
  function crown(x: number, y: number, r: number) {
    const tints = ['#a5638e', '#cd7fa3', '#ed92b5', '#ffb7cc', '#ffcfdb', '#ffe4e5', '#fff3e9'];
    const groups = Array.from({length: 21}, () => {
      const angle = rand() * TAU, d = Math.sqrt(rand());
      return { x: x + Math.cos(angle) * r * d, y: y + Math.sin(angle) * r * d * 0.63, s: r * (0.19 + rand() * 0.34) };
    });
    groups.sort((a, b) => b.y - a.y);
    for (const group of groups) {
      const {x: cx, y: cy, s} = group;
      const tone = Math.max(0, Math.min(4, Math.floor(2 + (y - cy) / r * 3.7 + rand())));
      dab(tints[tone], cx, cy, s, s * 0.76);
      for (let k = 0; k < 36; k++) {
        const a = rand() * TAU, d = Math.sqrt(rand()) * s;
        const v = Math.sin(a) * d, size = (0.05 + rand() * 0.25) * s;
        const light = Math.max(0, Math.min(6, tone + Math.round(rand() * 2 - 0.3 - v / s * 1.8)));
        dab(tints[light], cx + Math.cos(a) * d, cy + v * 0.77, size, size * 0.76, a);
      }
    }
    for (let i = 0; i < 230; i++) {
      const a = rand() * TAU, d = Math.sqrt(rand()) * r * 1.44;
      const py = y + Math.sin(a) * d * 0.77;
      const s = r * (0.015 + 0.039 * rand());
      dab(pick(py < y ? pinks.slice(0, 3) : pinks), x + Math.cos(a) * d, py, s, s * 0.59, a);
    }
  }
  function cherry(x: number, y: number, s: number, side: number) {
    c.save();
    c.translate(x, y);
    c.scale(s * side, s);
    crown(-46, -426, 161);
    crown(125, -504, 147);
    shape('#433958', 'M-62 0Q-27 -31 -37 -128L-42 -246L-82 -330L-146 -379L-228 -475L-140 -406L-73 -363L-33 -316L-16 -427L-42 -533L-5 -468L7 -393L-7 -320L42 -343L122 -454L131 -523L143 -444L95 -357L221 -422L317 -432L198 -391L102 -332L52 -317L10 -280L-4 -196L11 -109L16 -44Q19 -11 61 6Z');
    shape('#70516a', 'M-49 0Q-21 -33 -27 -132L-35 -260L-78 -337L-25 -287L-9 -383L2 -389L-15 -290L-13 -232L-23 -181L-10 -62Z');
    shape('#bc8091', 'M29 -4L5 -38L-9 -174L-4 -239L-1 -280L54 -319L87 -323L15 -268L-1 -183L18 -47Z');
    for (let i = 0; i < 38; i++) {
      const h = rand() * 272;
      const px = rand() * 42 - 35 - Math.sin(h / 91) * 7;
      dab(pick(['#bf89956b','#56405c96','#f4c0a450']), px, -h, 0.5 + rand() * 2.9, 3 + rand() * 16, -0.06);
    }
    for (let i = 0; i < 13; i++) {
      const a = rand() * 2.6 - 1.36;
      const px = Math.sin(a) * (155 + rand() * 145);
      const py = -334 - Math.cos(a) * (132 + rand() * 89);
      shape('#664864', `M0 -280Q${px * 0.19} -337 ${px} ${py}l${(rand() - 0.5) * 126} -70`, rand() * 6 + 2);
    }
    crown(-158, -429, 119);
    crown(230, -465, 110);
    crown(67, -520, 160);
    crown(-71, -377, 101);
    crown(155, -392, 69);
    c.restore();
  }
  c.save();
  c.clip(new Path2D('M0 0H1600V662L870 520H740L0 658Z'));
  for (const [dx, y, s] of [[128, 531, 0.19], [183, 550, 0.31], [277, 579, 0.49], [411, 622, 0.72], [622, 695, 1.06], [815, 751, 1.4]]) {
    cherry(801 - dx, y, s, 1);
    cherry(808 + dx + 18, y + 7, s * 0.94, -1);
  }

  c.restore();
  // Dense hedgerows, broken up by tiny field flowers and new leaves.
  for (const sign of [-1, 1]) {
    for (let i = 0; i < 145; i++) {
      const t = i / 145;
      const x = 807 + sign * (55 + t * 760);
      const y = 518 + 98 * t - 14 * Math.sin(t * 17) * t;
      const r = 6 + t * 42;
      dab('#487d72', x, y, r, r);
      for (let k = 0; k < 30; k++) {
        const v = rand();
        const color = v > 0.69 ? '#99cd88' : v > 0.3 ? '#70a879' : '#407571';
        dab(rand() > 0.956 ? '#fff2b9' : color,
          x + (rand() - 0.5) * r * 2, y - r * v, r * (0.04 + rand() * 0.15), r * 0.073, rand() * 2 - 1);
      }
    }
  }

  // Enamel railings on a low wall; depth steps follow the hill's perspective.
  function railing(right: boolean) {
    c.save();
    if (right) { c.translate(1614, 0); c.scale(-1, 1); }
    shape('#626381', 'M0 654L725 513V521L0 765Z');
    shape('#aba1ac', 'M0 650L725 513L0 703Z');
    shape('#f9e3cf', 'M0 644L725 513L0 656Z');
    for (let depth = 0.055; depth < 1.35; depth *= 1.33) {
      const x = 760 - depth * 760;
      const y = 509 + depth * 139;
      rect('#366072', x, y - depth * 143, 22 * depth, 151 * depth);
      rect('#82bcc1', x + 3 * depth, y - depth * 143, 11 * depth, 151 * depth);
      rect('#ecf3d9', x + 12 * depth, y - depth * 143, 6 * depth, 151 * depth);
      rect('#b7e2d6', x - 3 * depth, y - depth * 151, 28 * depth, 14 * depth);
    }
    shape('#3f6172', 'M0 507L724 509L0 530ZM0 583L724 513L0 599Z');
    shape('#d0f2e7', 'M0 502L724 509L0 512ZM0 578L724 513L0 585Z');
    c.restore();
  }
  railing(false);
  railing(true);

  // A parked bicycle, left by the fence. No character or external art.
  c.save();
  c.translate(372, 633);
  c.rotate(-0.22);
  dab('#42395842', 0, 50, 145, 8, 0.02);
  for (const x of [-68, 64]) {
    for (let j = 0; j < 12; j++) {
      const dx = 43 * Math.cos(j * Math.PI / 12), dy = 43 * Math.sin(j * Math.PI / 12);
      shape('#f7ecd780', `M${x + dx} ${dy}L${x - dx} ${-dy}`, 1);
    }
    c.beginPath(); c.arc(x, 0, 44, 0, TAU);
    c.strokeStyle = '#343958'; c.lineWidth = 6; c.stroke();
    c.strokeStyle = '#efe2d8'; c.lineWidth = 2; c.stroke();
    dab('#fff0d6', x, 0, 5);
  }
  shape('#433552', 'M-68 0L-22 -55L-6 4ZM-29 -70L-6 4L47 -53L-25 -54M64 0L39 -80L20 -88M-112 -50H-25', 6);
  shape('#f67b70', 'M-68 0L-22 -55L-6 4ZM-29 -70L-6 4L47 -53L-25 -54M64 0L39 -80', 3);
  shape('#513a50', 'M-43 -76Q-36 -82 -9 -73L-11 -68L-40 -68ZM53 -75H100L95 -48H58Z');
  shape('#e0b881', 'M54 -73H98L94 -51H59Z');
  shape('#ffecd0', 'M56 -68H97M60 -61H96M64 -74L66 -51M75 -74V-51M87 -74L85 -51', 2);
  dab('#44405a', -6, 4, 12);
  shape('#eee4dd', 'M-6 4L-4 21H5', 3);
  c.restore();

  // Late blossom sprays frame the top edge. Sunlight spills through gaps.
  shape('#5d405d', 'M0 0H391L489 79L657 99L520 101L457 88L306 57L196 113L44 84Z');
  shape('#66415e', 'M1125 0L1011 75L909 95L1033 69L1072 69L1162 0Z');
  for (const [x, y, size] of [[79, 30, 211], [320, 43, 150], [505, 65, 86], [663, 15, 78], [990, 21, 67], [1160, 26, 146], [1440, 55, 168], [1560, 48, 203]]) {
    crown(x, y, size);
  }
  c.globalCompositeOperation = 'screen';
  glow(993, 178, 390, '#ffe099a3');
  glow(992, 172, 124, '#fff7d7bf');
  glow(789, 511, 320, '#fce6ca6b');
  for (let i = 0; i < 10; i++) {
    const x = 895 + rand() * 214;
    shape('#fff5cc13', `M${x} 109L${x - 452} 870L${x - 520 - rand() * 145} 870Z`);
  }
  for (let i = 0; i < 105; i++) {
    const x = rand() * 1600, y = rand() * 900;
    if (x < 496 || x > 1112 || y < 160) {
      dab('#fff9d025', x, y, rand() * 15);
      glow(x, y, 30 + rand() * 65, '#fff9d023');
    }
  }
  c.globalCompositeOperation = 'source-over';
}

function installSpring(canvas: HTMLCanvasElement, onWish: (index: number) => void) {
  const ctx = canvas.getContext('2d', { alpha: false })!;
  const paper = document.createElement('canvas');
  paper.width = 1600;
  paper.height = 900;
  paintHill(paper.getContext('2d', { willReadFrequently: true })!);
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  let width = 1, height = 1, time = 0, frame = 0, then = 0, wishesSent = 0;
  let visible = true, paused = false, charge = 0, cameraX = 0, cameraY = 0;
  const cursor = { x: 0.5, y: 0.48, inside: false, held: false, id: -1 };
  const petal = new Path2D('M-1 0C-.57 -.9 .6 -.86 1 -.24L.74 0L1 .21C.7 .88 -.43 .86 -1 0');
  const petals = Array.from({length: 152}, (_, i) => ({
    x: Math.random(), y: Math.random(), z: (i / 152) ** 2,
    phase: Math.random() * TAU, dx: 0, dy: 0,
    color: pinks[i % pinks.length],
  }));
  type Letter = { x: number; y: number; age: number; energy: number; angle: number };
  const letters: Letter[] = [];

  function draw(dt: number) {
    time += dt;
    const { x, y, held, inside } = cursor;
    charge = held ? Math.min(1, charge + dt * 0.92) : 0;
    const ease = 1 - Math.exp(-dt * 3.8);
    cameraX += ((inside ? x - 0.5 : 0) - cameraX) * ease;
    cameraY += ((inside ? y - 0.5 : 0) - cameraY) * ease;
    const still = reduced.matches;
    const zoom = still ? 1 : 1.04 + charge * 0.035 + 0.007 * Math.sin(time * 0.31);
    const sw = Math.min(1600, 900 * width / height) / zoom;
    const sh = Math.min(900, 1600 * height / width) / zoom;
    const left = (1600 - sw) * (0.5 + (still ? 0 : cameraX * 0.49));
    const top = (900 - sh) * (0.5 + (still ? 0 : cameraY * 0.61));
    ctx.drawImage(paper, left, top, sw, sh, 0, 0, width, height);
    const sunX = (992 - left) * width / sw, sunY = (172 - top) * height / sh;
    const size = Math.max(0.64, Math.min(width / 900, 1.3));
    function shine(px: number, py: number, radius: number, alpha: number) {
      const g = ctx.createRadialGradient(px, py, 0, px, py, radius);
      g.addColorStop(0, '#fffef5');
      g.addColorStop(0.12, '#fff4c5d6');
      g.addColorStop(0.5, '#ffcc6c49');
      g.addColorStop(1, '#ffdd8a00');
      ctx.fillStyle = g;
      ctx.globalAlpha = alpha;
      ctx.fillRect(px - radius, py - radius, 2 * radius, 2 * radius);
      ctx.globalAlpha = 1;
    }
    ctx.globalCompositeOperation = 'lighter';
    shine(sunX, sunY, size * (58 + 12 * Math.sin(time)), 0.68);
    if (held) shine(x * width, y * height, size * (24 + charge * 90), 0.58);
    ctx.globalCompositeOperation = 'source-over';
    function flake(px: number, py: number, angle: number, scale: number, fold: number, color: string) {
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(angle);
      ctx.scale(scale, scale * fold);
      ctx.fillStyle = color;
      ctx.fill(petal);
      if (scale > 4) {
        ctx.lineWidth = 0.12;
        ctx.strokeStyle = '#cf548b66';
        ctx.stroke(petal);
      }
      ctx.restore();
    }
    for (let i = 0; i < petals.length; i++) {
      const p = petals[i];
      const a = p.phase + time * (0.82 + p.z);
      const rx = p.x * width - x * width, ry = p.y * height - y * height;
      const dist = Math.sqrt(rx * rx + ry * ry);
      const fall = (12 + 31 * p.z + Math.cos(a) * 7) * size;
      const wind = (13 + 13 * Math.sin(time * 0.7) + 24 * Math.sin(a) + 14 * p.z) * size;
      if (held && !still && (i % 4 === 0 || dist < 170)) {
        const angle = a * 2.5;
        const radius = size * (28 + 80 * (1 - charge)) * (0.55 + Math.cos(angle * 5) * 0.38);
        p.dx = (Math.cos(angle) * radius - rx) * 4.4 - wind;
        p.dy = (Math.sin(angle) * radius - ry) * 4.4 - fall;
      } else {
        p.dx *= Math.exp(-dt * 2.1);
        p.dy *= Math.exp(-dt * 2.1);
        if (inside && dist < 120 * size && !still) {
          const force = 1 - dist / (120 * size);
          p.dx += (rx - ry * 0.5) * force * dt * 9;
          p.dy += (ry + rx * 0.5) * force * dt * 9;
        }
      }
      if (!still) {
        p.x += (wind + p.dx) * dt / width;
        p.y += (fall + p.dy) * dt / height;
        if (p.y > 1.05 || p.y < -0.09) { p.y = -0.04; p.x = Math.random(); p.dy = 0; }
        if (p.x > 1.06 || p.x < -0.06) { p.x = p.x > 1 ? -0.05 : 1.05; p.dx = 0; }
      }
      flake(p.x * width, p.y * height, Math.sin(a) + a * 0.62,
        (1.6 + p.z * 7.8) * size, 0.12 + 0.8 * Math.abs(Math.sin(a * 2.3)), p.color);
    }
    if (held && charge > 0.32) {
      const alpha = Math.min(1, (charge - 0.32) / 0.56);
      ctx.globalAlpha = alpha;
      for (let k = 0; k < 5; k++) {
        const a = TAU * k / 5 + (still ? 0 : time * 0.58);
        const radius = (11 + 9 * alpha) * size;
        flake(x * width + Math.cos(a) * radius, y * height + Math.sin(a) * radius, a, radius, 1, '#ffe2ed');
      }
      ctx.globalAlpha = 1;
    }
    // A five-petalled light rises towards the clock tower on release.
    for (let i = letters.length - 1; i >= 0; i--) {
      const l = letters[i];
      l.age += dt;
      const t = Math.min(1, l.age / 2.45);
      const progress = still ? 0 : t * t * (3 - 2 * t);
      const px = l.x * width + ((828 - left) * width / sw - l.x * width) * progress;
      const py = l.y * height + ((340 - top) * height / sh - l.y * height) * progress - 0.29 * height * Math.sin(progress * Math.PI);
      const radius = (1 - t * 0.85) * size * (12 + 10 * l.energy);
      ctx.globalCompositeOperation = 'lighter';
      shine(px, py, radius * 4.6, 1 - t);
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = Math.min(1, (1 - t) * 5);
      for (let k = 0; k < 5; k++) {
        const a = TAU * k / 5 + l.angle + progress * 3;
        flake(px + radius * Math.cos(a), py + radius * Math.sin(a), a, radius, 1, k % 2 ? '#fff4ea' : '#ffc4d5');
      }
      ctx.globalAlpha = 1;
      if (t === 1) letters.splice(i, 1);
    }
  }

  function tick(now: number) {
    frame = 0;
    const dt = then ? Math.min(0.045, (now - then) / 1000) : 0;
    then = now;
    draw(dt);
    wake();
  }
  function wake() {
    if (!frame && visible && !paused && (!reduced.matches || letters.length || cursor.held)) {
      frame = requestAnimationFrame(tick);
    }
  }
  function pause(value: boolean) {
    paused = value;
    cancelAnimationFrame(frame);
    frame = then = 0;
    wake();
  }
  function resize() {
    width = Math.max(1, canvas.clientWidth);
    height = Math.max(1, canvas.clientHeight);
    const dpr = Math.min(2, devicePixelRatio || 1);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    draw(0);
  }
  function move(e: PointerEvent) {
    if (cursor.id !== -1 && cursor.id !== e.pointerId) return;
    const box = canvas.getBoundingClientRect();
    cursor.inside = true;
    cursor.x = Math.min(1, Math.max(0, (e.clientX - box.left) / box.width));
    cursor.y = Math.min(1, Math.max(0, (e.clientY - box.top) / box.height));
  }
  function hold(e: PointerEvent) {
    if (!e.isPrimary || e.button !== 0 || paused) return;
    move(e);
    cursor.id = e.pointerId;
    cursor.held = true;
    canvas.setPointerCapture(e.pointerId);
    wake();
  }
  function cancel() {
    cursor.inside = cursor.held = false;
    cursor.id = -1;
    charge = 0;
  }
  function leave() { if (!cursor.held) cursor.inside = false; }
  function send(x = 0.5, y = 0.7, energy = 1) {
    if (paused) return;
    if (letters.length >= 6) letters.shift();
    letters.push({ x, y, energy, age: 0, angle: time * 0.76 });
    if (!reduced.matches) {
      for (const p of petals) {
        if (Math.hypot((p.x - x) * width, (p.y - y) * height) < 140) {
          p.dx = Math.cos(p.phase) * (170 + 320 * energy);
          p.dy = Math.sin(p.phase) * (170 + 320 * energy) - 60;
        }
      }
    }
    onWish(++wishesSent);
    wake();
  }
  function release(e: PointerEvent) {
    if (cursor.held && e.pointerId === cursor.id) {
      send(cursor.x, cursor.y, charge);
      cancel();
    }
  }
  function reset() {
    cancel();
    letters.length = time = wishesSent = cameraX = cameraY = 0;
    petals.forEach(p => { p.x = Math.random(); p.y = Math.random(); p.dx = p.dy = 0; });
    onWish(0);
    draw(0);
  }

  const resizeObserver = new ResizeObserver(resize);
  const intersection = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    pause(paused);
  });
  resize();
  resizeObserver.observe(canvas);
  intersection.observe(canvas);
  canvas.addEventListener('pointermove', move);
  canvas.addEventListener('pointerdown', hold);
  canvas.addEventListener('pointerup', release);
  canvas.addEventListener('pointerleave', leave);
  canvas.addEventListener('pointercancel', cancel);
  canvas.addEventListener('lostpointercapture', cancel);
  reduced.addEventListener('change', wake);
  wake();
  return {
    send, pause, reset,
    dispose() {
      pause(true);
      intersection.disconnect();
      resizeObserver.disconnect();
      canvas.removeEventListener('pointermove', move);
      canvas.removeEventListener('pointerdown', hold);
      canvas.removeEventListener('pointerup', release);
      canvas.removeEventListener('pointerleave', leave);
      canvas.removeEventListener('pointercancel', cancel);
      canvas.removeEventListener('lostpointercapture', cancel);
      reduced.removeEventListener('change', wake);
      paper.width = paper.height = 0;
    },
  };
}

export function ClannadSpring() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const scene = useRef<ReturnType<typeof installSpring> | null>(null);
  const [count, setCount] = useState(0);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    const spring = installSpring(canvas.current!, setCount);
    scene.current = spring;
    return () => { spring.dispose(); scene.current = null; };
  }, []);
  return (
    <div className="clannad-spring">
      <section className="clannad-spring__stage" data-testid="clannad-spring-stage" aria-label="春：樱坂来信">
        <canvas ref={canvas} aria-label="春日樱花坡道，长按聚拢花瓣，松开发送花信" />
        <div className="clannad-spring__title">
          <span>CLANNAD · 01 / SPRING</span>
          <h2>樱坂来信</h2>
          <p>Letters from the Hill</p>
        </div>
        <div className="clannad-spring__panel">
          <div className="clannad-spring__story" aria-live="polite">
            <span>{count ? '花信 · ' + String(count).padStart(2, '0') : '四月 · 08:20'}</span>
            <p>{count ? wishes[(count - 1) % wishes.length] : '轻拂花雨，长按聚起一朵樱花，松手寄往坡顶。'}</p>
          </div>
          <div className="clannad-spring__controls">
            <button type="button" disabled={paused} onClick={() => scene.current?.send()}><Flower2 size={17}/>寄一朵春天</button>
            <button type="button" aria-label={paused ? '继续花雨' : '暂停花雨'} onClick={() => { scene.current?.pause(!paused); setPaused(!paused); }}>
              {paused ? <Play size={16}/> : <Pause size={16}/>}
            </button>
            <button type="button" aria-label="重置花信" onClick={() => scene.current?.reset()}><RotateCcw size={16}/></button>
          </div>
        </div>
      </section>
    </div>
  );
}
