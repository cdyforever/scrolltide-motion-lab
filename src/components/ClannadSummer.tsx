import { useEffect, useRef, useState } from 'react';
import { Moon, Pause, Play, Sun, Volume2, VolumeX, Waves } from 'lucide-react';
import './ClannadSummer.css';

type Ink = CanvasRenderingContext2D;
type Color = string | CanvasGradient;
const TAU = Math.PI * 2;
const H = 600;
const bank = 363;
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

function randomSequence(seed: number) {
  return () => {
    seed = Math.imul(seed, 1664525) + 1013904223 | 0;
    return (seed >>> 0) / 4294967296;
  };
}
function gradient(c: Ink, y: number, end: number, ...colors: string[]) {
  const g = c.createLinearGradient(0, y, 0, end);
  colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color));
  return g;
}
function oval(c: Ink, x: number, y: number, rx: number, ry: number, color: Color, rot = 0) {
  c.fillStyle = color;
  c.beginPath();
  c.ellipse(x, y, rx, ry, rot, 0, TAU);
  c.fill();
}
function glow(c: Ink, x: number, y: number, r: number, color: string) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, color.slice(0, 7) + '00');
  c.fillStyle = g;
  c.fillRect(x - r, y - r, r * 2, r * 2);
}
function line(c: Ink, color: Color, thickness: number, ...points: number[]) {
  c.strokeStyle = color;
  c.lineWidth = thickness;
  c.beginPath();
  c.moveTo(points[0], points[1]);
  for (let i = 2; i < points.length; i += 2) c.lineTo(points[i], points[i + 1]);
  c.stroke();
}

// Paint the two times of day once per resize. Each puff catches light on its upper left.
function landscape(c: Ink, w: number, night: boolean) {
  const rand = randomSequence(8412);
  const sky = night
    ? ['#071643', '#27437e', '#597bb3', '#ecabb6']
    : ['#1769b7', '#3cb3e2', '#a0e5f7', '#fffad6'];
  c.fillStyle = gradient(c, 0, 310, ...sky);
  c.fillRect(0, 0, w, bank);
  const sunX = w * (w < 720 ? 0.64 : 0.4);
  glow(c, sunX, 114, 250, night ? '#8b97ff42' : '#fcffdb85');
  if (night) {
    const star = randomSequence(7);
    for (let i = 0; i < w / 3; i++) {
      oval(c, w * star(), star() * 230, 0.3 + star(), 0.8, '#fffff9b2');
    }
    glow(c, sunX, 72, 74, '#fffcdb99');
    oval(c, sunX, 72, 21, 21, '#fff9d9');
  } else {
    // A slowly fading contrail behind the cloud towers.
    for (let i = 0; i < 400; i++) {
      const p = i / 400;
      oval(c, w * p, 171 - p * 236 + Math.sin(p * 63) * 0.9, 3 + p * 7, 0.65 + p * 2.5, '#ffffff59', -0.22);
    }
  }

  function cloud(cx: number, cy: number, scale: number) {
    c.save();
    c.translate(cx, cy);
    c.scale(scale, scale);
    const puffs: number[][] = [];
    for (const [x, y, r] of [[-152, 6, 32], [-84, -28, 54], [-36, -43, 60], [0, -89, 76], [68, -42, 63], [114, -7, 48], [0, -10, 75]]) {
      for (let i = 0; i < 34; i++) {
        const a = rand() * TAU;
        const dist = rand() ** 0.5 * r;
        puffs.push([x + Math.cos(a) * dist, y + Math.sin(a) * dist, (0.12 + rand() * 0.39) * r]);
      }
    }
    puffs.sort((a, b) => a[1] - b[1]);
    const rim = night ? '#acb7e0' : '#fffef0';
    const shade = night ? '#354880' : '#a0cbe9';
    for (const [x, y, r] of puffs) oval(c, x, y, r * 1.23 + 2, r + 2, rim);
    for (const [x, y, r] of puffs) {
      const g = c.createRadialGradient(x - r * 0.58, y - r * 0.62, 0, x, y, r * 1.15);
      g.addColorStop(0, rim);
      g.addColorStop(0.8, shade);
      g.addColorStop(1, shade + '00');
      c.globalAlpha = clamp((y + 182) / 200, 0.12, 0.69);
      oval(c, x, y, r * 1.23, r, g);
    }
    // Rim light and small painted fragments soften the edge of the cloud bank.
    c.globalAlpha = 0.32;
    for (const [x, y, r] of puffs) {
      oval(c, x - r, y - r * 0.7, r * 0.38, r * 0.28, rim);
      oval(c, x - r * 1.42, y - r * 0.8, r * 0.14, r * 0.08, rim);
    }
    c.restore();
  }
  cloud(w * 0.09, 268, 0.42);
  cloud(w * 0.89, 249, 0.54);
  cloud(w * 0.6, 243, Math.min(1.17, w / 640));
  for (let i = 0; i < 165; i++) {
    const x = w * rand(), y = 178 + rand() * 83;
    oval(c, x, y, 8 + rand() * 64, 0.5 + rand() * 2, night ? '#f4cafd18' : '#fffefc51', -0.02);
  }

  // Haze between the receding ridges, then tiny tiled roofs along the opposite bank.
  const hills = night ? ['#4c538a', '#323f72', '#243964'] : ['#77b4cc', '#4995ad', '#327e85'];
  hills.forEach((color, i) => {
    c.fillStyle = gradient(c, 218, 337, color, night ? '#413d71' : '#abd8cd');
    c.beginPath();
    c.moveTo(0, bank);
    for (let x = 0; x <= w + 3; x += 2) {
      const hill = 22 * Math.sin(x * 0.009 + i * 2) + 7 * Math.sin(x * 0.046) + 3 * Math.sin(x * 0.137 + i);
      c.lineTo(x, 246 + 19 * i + hill + rand() * 4);
    }
    c.lineTo(w, bank);
    c.fill();
  });
  for (let i = 0; i < w / 5; i++) {
    const x = w * rand(), y = 307 + rand() * 38, rw = 10 + rand() * 33;
    c.fillStyle = night ? '#28375a' : ['#dce8d6', '#f8f1d5', '#b8d9d5'][i % 3];
    c.fillRect(x, y, rw, 43);
    c.fillStyle = night ? '#131d40' : i % 4 === 0 ? '#a96e5e' : '#4f798e';
    c.beginPath();
    c.moveTo(x - 2, y + 2);
    c.lineTo(x + 5, y - 5);
    c.lineTo(x + rw - 5, y - 5);
    c.lineTo(x + rw + 3, y + 2);
    c.fill();
    c.fillStyle = night && i % 3 !== 0 ? '#ffdba2' : '#48748c';
    for (let j = 3; j < rw - 3; j += 6) c.fillRect(x + j, y + 6, 3, 4);
  }
  c.fillStyle = night ? '#0d2243' : '#1c745c';
  c.fillRect(0, 349, w, 14);
  for (let i = 0; i < w * 0.78; i++) {
    const x = rand() * w, y = 354 - rand() * 11;
    const r = 2 + rand() * 12;
    oval(c, x, y, r, r, night ? '#153454' : '#569858');
    oval(c, x + 2, y + 3, r, r, night ? '#102744' : '#287562');
  }
  // Riveted railway viaduct and concrete piers.
  const iron = night ? '#0b1932' : '#214559';
  for (let x = -45; x < w + 140; x += 169) {
    c.fillStyle = gradient(c, 322, 365, night ? '#121736' : '#3f606c', night ? '#28274a' : '#9baca4');
    c.fillRect(x - 7, 321, 16, 45);
    c.fillStyle = night ? '#394264' : '#d2d6b7';
    c.fillRect(x - 7, 321, 4, 45);
    c.fillRect(x - 11, 324, 25, 3);
    for (let j = 0; j < 8; j++) {
      const a = x + j * 21.125;
      line(c, iron, 1.7, a, 322, a + 10.5, 308, a + 21, 322);
    }
  }
  c.fillStyle = iron;
  c.fillRect(0, 305, w, 6);
  c.fillRect(0, 321, w, 3);
  c.fillStyle = night ? '#977883' : '#d6c7a8';
  c.fillRect(0, 305, w, 1.3);
  c.fillStyle = night ? '#101e37' : '#34767d';
  c.fillRect(0, bank - 2, w, 2);
}

function railway(c: Ink, w: number, t: number, night: number) {
  const span = 129;
  const x = ((0.47 * w + 2.5 * span + t * Math.min(w * 0.09, 64)) % (w + 5.1 * span)) - 4 * span;
  // Three scarlet carriages in a shaft of sunlight.
  for (let i = 0; i < 3; i++) {
    const a = x + span * i;
    if (a > w || a < -span) continue;
    c.fillStyle = '#203243';
    c.fillRect(a, 299, span, 6);
    c.fillStyle = '#b9c8cc';
    c.fillRect(a + 4, 273, span - 11, 6);
    c.fillStyle = '#586773';
    c.fillRect(a + 22, 271, 29, 3);
    c.fillRect(a + 74, 271, 29, 3);
    c.fillStyle = gradient(c, 276, 301, '#ef6244', '#cd352d', '#a82230');
    c.beginPath();
    c.roundRect(a, 276, span - 3, 25, 3);
    c.fill();
    c.fillStyle = '#fff3ce';
    c.fillRect(a, 291, span - 3, 3);
    const reflection = gradient(c, 279, 290, '#143354', '#74b9ce');
    c.lineWidth = 0.7;
    c.strokeStyle = '#511931';
    for (let j = 0; j < 10; j++) {
      const windowX = a + 4 + j * 12;
      c.fillStyle = reflection;
      c.fillRect(windowX, 280, 9, 9);
      c.globalAlpha = night;
      c.fillStyle = '#ffe198';
      c.fillRect(windowX, 280, 9, 9);
      c.globalAlpha = 1;

      if (j === 1 || j === 8) c.strokeRect(windowX - 1, 279, 11, 20);
    }
    c.fillStyle = '#ffe1a6';
    c.fillRect(a, 276, span - 5, 1.5);
    if (i === 2) {
      glow(c, a + 124, 296, 18, '#fffbb8a6');
      oval(c, a + 124, 296, 1.6, 1.6, '#fffecb');
    }
    if (i !== 1) line(c, '#2a4153', 1.6, a + 68, 273, a + 54, 266, a + 62, 259, a + 78, 259);
  }
  for (let i = 0; i <= w / 169 + 1; i++) {
    const a = 169 * i - 45;
    line(c, '#203a50', 2.4, a, 306, a, 237);
    line(c, '#203a50', 1.5, a, 241, a + 16, 241, a, 256);
    line(c, '#203a50', 0.9, a + 16, 241, a + 16, 259);
    c.beginPath();
    c.moveTo(a, 244);
    c.quadraticCurveTo(a + 83, 260, a + 169, 244);
    c.stroke();
  }
  line(c, '#203a50', 0.95, 0, 259, w, 259);
}

// Reflection is read from the already painted sky, train and bridge, not a second animation.
function river(c: Ink, layer: HTMLCanvasElement, w: number, t: number, night: number) {
  const scale = c.canvas.height / H;
  const rand = randomSequence(217);
  c.save();
  c.translate(0, bank);
  c.scale(1, -1);
  for (let y = 0; y <= H - bank; y += 3) {
    const depth = y / (H - bank);
    const wave = Math.sin(y * 0.21 + t * 2.1) + 0.6 * Math.sin(y * 1.93 - t * 3.6) + rand();
    const dx = (1 + depth * 6) * wave;
    const sy = bank - y * 1.28 - 4 + wave * (1 + depth * 8);
    c.drawImage(layer, 0, Math.max(0, sy) * scale, c.canvas.width, 4 * scale, dx - 24, -y - 3.3, w + 48, 3.6);
  }
  c.restore();
  c.fillStyle = gradient(c, bank, H, '#1665804d', '#258aa984', '#005380e6');
  c.fillRect(0, bank, w, H - bank);
  c.globalAlpha = night;
  c.fillStyle = gradient(c, bank, H, '#0514368c', '#07143bcc');
  c.fillRect(0, bank, w, H - bank);
  c.globalAlpha = 1;
  for (let i = 0; i < w * 1.05; i++) {
    const x = rand() * w, y = rand() * (H - bank), p = y / (H - bank);
    const l = Math.sin(2 * t + i * 13.13 + 0.045 * x) * 0.5 + 0.5;
    const glint = Math.abs(x - w * (w < 720 ? 0.64 : 0.4)) < (rand() * 125 + 16) * (0.38 + p);
    const brightness = glint ? l ** 3 : l ** 8 * 0.39;
    c.globalAlpha = brightness;
    c.fillStyle = glint ? '#fffed0' : '#c4ffff';
    c.fillRect(x + l * p * 9, bank + y, 1 + rand() * p * 32, 0.5 + p * 1.3);
    if (brightness > 0.91) c.fillRect(x + l * p * 9 + 1, bank + y - 3, 1, 7);
  }
  c.globalAlpha = 1;
}

function glassBell(c: Ink, x: number, angle: number, t: number) {
  c.save();
  c.translate(x, -2);
  c.rotate(angle);
  line(c, '#193649', 1.2, 0, 0, 0, 84);
  line(c, '#fffede', 0.8, 1, 0, 1, 84);
  c.translate(0, 110);
  const glass = c.createRadialGradient(-10, -9, 4, 0, 0, 43);
  glass.addColorStop(0, '#fbffff58');
  glass.addColorStop(0.54, '#2bc2f43d');
  glass.addColorStop(0.83, '#0e67bb91');
  glass.addColorStop(0.96, '#bdefffbd');
  glass.addColorStop(1, '#ffffff');
  c.beginPath();
  c.moveTo(-31, 23);
  c.bezierCurveTo(-61, -58, 61, -58, 31, 23);
  c.quadraticCurveTo(0, 30, -31, 23);
  c.fillStyle = glass;
  c.fill();
  c.lineWidth = 1.5;
  c.strokeStyle = '#fffc';
  c.stroke();
  oval(c, 0, -38, 4, 3, '#fb5d41');
  oval(c, 0, 23, 31, 4, '#00638b80');
  c.stroke();
  line(c, '#227b916e', 1, 0, -36, 0, 18);
  // A pair of enamel goldfish painted on the glass.
  for (const dir of [1, -1]) {
    c.save();
    c.translate(dir * 13, dir * 7);
    c.scale(dir, 1);
    c.rotate(-0.44);
    c.fillStyle = '#ec4b35';
    c.beginPath();
    c.moveTo(4, 1);
    c.quadraticCurveTo(8, -9, 16, -6);
    c.quadraticCurveTo(11, -3, 16, 6);
    c.quadraticCurveTo(10, 7, 4, 1);
    c.fill();
    oval(c, 0, 0, 8, 5, '#f95738');
    oval(c, -3, -2, 3.7, 1.5, '#ffb452');
    oval(c, -5, -1, 1, 1, '#431b29');
    c.restore();
  }
  oval(c, -23, -21, 5.2, 11, '#ffffffed', 0.69);
  oval(c, -29, -8, 1.8, 3.1, '#ffffffbd');
  oval(c, 28, 6, 2.4, 9, '#c8efffc9', 0.08);
  glow(c, -24, -22, 16, '#fffecbba');
  c.rotate(1.8 * angle + Math.sin(t * 2.5) * 0.1);
  oval(c, 0, 23, 4.5, 8, '#af3f28');
  line(c, '#efe4bc', 1.1, 0, 27, 0, 55);
  c.translate(0, 54);
  c.rotate(0.13 * Math.sin(2.1 * t) + 0.38 * angle);
  const shift = Math.sin(t * 2.4) * 7;
  c.beginPath();
  c.moveTo(-11, 0);
  c.lineTo(11, 0);
  c.quadraticCurveTo(5 + shift, 45, 13 + shift, 100);
  c.lineTo(-10 + shift, 97);
  c.quadraticCurveTo(-17 + shift, 45, -11, 0);
  c.fillStyle = gradient(c, 0, 100, '#fffee8', '#feeece', '#ffbd92');
  c.fill();
  oval(c, 0, 5, 1.7, 1.7, '#812a34');
  c.fillStyle = '#592c36';
  c.font = '13px serif';
  c.textAlign = 'center';
  [...'また明日'].forEach((letter, i) => c.fillText(letter, shift * i / 4 - 2, 27 + i * 16));
  c.fillStyle = '#cf413b';
  c.fillRect(shift - 3, 82, 6, 6);
  c.restore();
}

function reeds(c: Ink, w: number, t: number, night: number) {
  const rand = randomSequence(714);
  for (let i = 0; i < 240; i++) {
    const side = i % 4 ? 1 : -1;
    const x = side > 0 ? w * rand() * 0.33 : w - rand() * w * 0.2;
    const d = side > 0 ? 1 - x / (0.33 * w) : 1 - (w - x) / (0.2 * w);
    const len = (20 + rand() * 150) * d;
    const bend = Math.sin(t * 1.5 + x * 0.013) * 14 * d + (rand() - 0.4) * 78;
    const tip = H - len;
    c.beginPath();
    c.moveTo(x - 5, H);
    c.quadraticCurveTo(x + bend / 4, H - len * 0.7, x + bend, tip);
    c.quadraticCurveTo(x + bend / 3 + 3, H - len * 0.64, x + 7, H);
    c.fillStyle = night > 0.55 ? '#071b36' : ['#0b4552', '#24725c', '#559452', '#255954'][i % 4];
    c.fill();
    if (i % 15 === 0) {
      oval(c, x + bend + 4, tip + 3, 2.8, 14, '#ffe997ad', 0.55);
    }
  }
}

type Skip = { x: number; y: number; at: number; weight: number; played: boolean };

function splash(c: Ink, skip: Skip, age: number) {
  const radius = (4 + 73 * Math.sqrt(age)) * skip.weight;
  c.globalAlpha = (1 - age / 1.8) ** 2;
  for (let i = 0; i < 3; i++) {
    c.beginPath();
    c.ellipse(skip.x, skip.y, radius - i, radius * 0.22 - i * 0.15, 0, 0, TAU);
    c.strokeStyle = i === 1 ? '#fffcc9' : '#bfffff99';
    c.lineWidth = i === 1 ? 1.8 : 0.8;
    c.stroke();
  }
  if (age < 0.54) {
    for (let j = 0; j < 11; j++) {
      const dx = Math.sin(j * 2.12) * 96 * age;
      const dy = age * (440 * age - 130 - 90 * Math.sin(j * 42) ** 2);
      if (dy < 0) oval(c, skip.x + dx, skip.y + dy, 1.7, 2.6, '#ffffed');
    }
  }
  const y = skip.y - age * 125;
  glow(c, skip.x, y, 33, '#ffe891cb');
  oval(c, skip.x, y, 4, 4, '#fffde2');
  c.globalAlpha = 1;
}

export function ClannadSummer() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [night, setNight] = useState(false);
  const [sound, setSound] = useState(false);
  const [paused, setPaused] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [caption, setCaption] = useState('把石子抛向河心，或轻轻拨动风铃。');
  const audio = useRef<AudioContext | null>(null);
  const controls = useRef({ night, paused, sound, toss: () => {}, redraw: () => {} });

  function bell(frequency: number) {
    const ac = audio.current;
    if (!ac || !controls.current.sound || ac.state === 'closed') return;
    const now = ac.currentTime;
    for (const [partial, gain, duration] of [[1, 0.058, 1.6], [2.68, 0.012, 0.75], [4.04, 0.008, 0.42]]) {
      const oscillator = ac.createOscillator(), volume = ac.createGain();
      oscillator.frequency.value = frequency * partial;
      volume.gain.setValueAtTime(0, now);
      volume.gain.linearRampToValueAtTime(gain, now + 0.009);
      volume.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      oscillator.connect(volume).connect(ac.destination);
      oscillator.start(now);
      oscillator.stop(now + duration + 0.02);
    }
  }
  function toggleAudio() {
    if (sound) {
      void audio.current?.close();
      audio.current = null;
    } else {
      if (!window.AudioContext) {
        setCaption('浏览器不支持铃音，仍可以拨动风铃。');
        return;
      }
      audio.current = new AudioContext();
      void audio.current.resume();
    }
    setSound(!sound);
    controls.current.sound = !sound;
    if (!sound) bell(1174.66);
  }
  useEffect(() => {
    const scene = canvas.current!;
    const c = scene.getContext('2d');
    if (!c) return;
    const ctrl = controls.current;
    const day = document.createElement('canvas'), dusk = document.createElement('canvas');
    const layer = document.createElement('canvas');
    const upper = layer.getContext('2d')!;
    let w = 0, scale = 1, last = 0, t = 0, now = 0, fade = 0, frame = 0;
    let visible = true, drag: number | null = null, angle = -0.06, velocity = 0;
    let skips: Skip[] = [];
    let lastBell = -2;
    const flag = window.matchMedia('(prefers-reduced-motion: reduce)');

    function draw(dt: number) {
      if (!c || !w) return;
      if (!ctrl.paused) { t += dt; now += dt; }
      const goal = ctrl.night ? 1 : 0;
      fade = ctrl.paused ? goal : fade + (goal - fade) * (1 - Math.exp(-dt * 3.2));
      if (Math.abs(goal - fade) < 0.001) fade = goal;
      if (drag === null && !ctrl.paused) {
        velocity += (Math.sin(t * 1.9) * 1.4 - 39 * angle - 2.9 * velocity) * dt;
        angle += velocity * dt;
      }
      upper.drawImage(day, 0, 0);
      if (fade > 0) {
        upper.globalAlpha = fade;
        upper.drawImage(dusk, 0, 0);
        upper.globalAlpha = 1;
      }
      upper.save();
      upper.scale(scale, scale);
      railway(upper, w, t, fade);
      upper.restore();
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.drawImage(layer, 0, 0);
      c.scale(scale, scale);
      river(c, layer, w, t, fade);
      skips = skips.filter(skip => now - skip.at < 1.8);
      for (const skip of skips) {
        const age = now - skip.at;
        if (age < 0) continue;
        if (!skip.played) {
          skip.played = true;
          if (now - lastBell > 0.09) {
            lastBell = now;
            bell(587.33 * 2 ** (Math.round((1 - skip.weight) * 15) / 12));
          }
        }
        splash(c, skip, age);
      }
      reeds(c, w, t, fade);
      for (let i = 0; i < 63; i++) {
        const x = w * ((0.14376 * i) % 1) + 21 * Math.sin(t * 0.57 + i * 29);
        const y = 222 + 328 * ((0.619 * i) % 1) + 31 * Math.cos(t * 0.74 + i * 3.2);
        const alpha = (0.5 + 0.5 * Math.sin(i * 7.1 + t * 2)) ** 2;
        c.globalAlpha = alpha * (0.25 + 0.75 * fade);
        glow(c, x, y, 9 + i % 15, '#ffde77bd');
        oval(c, x, y, 1.2 + i % 3, 1.2 + i % 3, '#fffecb');
      }
      c.globalAlpha = 1;
      glassBell(c, w * 0.84, angle, t);
    }
    function tick(stamp: number) {
      frame = 0;
      if (!visible || document.hidden) return;
      draw(last ? Math.min(0.04, (stamp - last) * 0.001) : 0);
      last = stamp;
      if (!ctrl.paused) frame = requestAnimationFrame(tick);
    }
    function refresh() {
      if (!frame && visible && !document.hidden) {
        last = 0;
        frame = requestAnimationFrame(tick);
      }
    }
    function resize() {
      const rect = scene.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      scene.width = Math.max(1, Math.round(rect.width * dpr));
      scene.height = Math.max(1, Math.round(rect.height * dpr));
      scale = scene.height / H;
      w = scene.width / scale;
      for (const plate of [day, dusk, layer]) {
        plate.width = scene.width;
        plate.height = Math.ceil(scale * bank);
        if (plate === layer) continue;
        const ctx = plate.getContext('2d')!;
        ctx.scale(scale, scale);
        landscape(ctx, w, plate === dusk);
      }
      draw(0);
      refresh();
    }
    function toss(x: number, y: number) {
      const k = x < w * 0.5 ? 1 : -1;
      skips = skips.slice(-11);
      for (let i = 0; i < 4; i++) {
        skips.push({ x: x + k * (1 - 0.7 ** i) * w * 0.31,
          y: bank + 5 + (clamp(y, bank + 37, H - 46) - bank) * 0.72 ** i,
          at: now + (ctrl.paused ? -0.14 : i * 0.23), weight: 1 - i * 0.14, played: false });
      }
      if (ctrl.paused) {
        skips = skips.slice(-4);
        draw(0);
      }
      setCaption(ctrl.night ? '沿着那串小小的光，就能走回家。' : '一、二、三、四。下次换你来扔。');
      refresh();
    }
    function point(e: PointerEvent) {
      const r = scene.getBoundingClientRect();
      return { x: (e.clientX - r.left) * w / r.width, y: (e.clientY - r.top) * H / r.height };
    }
    function down(e: PointerEvent) {
      if (!e.isPrimary || e.button !== 0) return;
      const { x, y } = point(e);
      if (y <= 277 && Math.abs(x - w * 0.84 + y * Math.sin(angle)) < 67) {
        drag = e.pointerId;
        scene.setPointerCapture(drag);
        velocity = 0;
        angle = clamp(angle - 0.15, -0.46, 0.46);
        bell(1174.66);
        setCaption('风铃上写的是「明天见」。');
        refresh();
      } else {
        toss(x, y < bank ? bank + 110 : y);
      }
    }
    function move(e: PointerEvent) {
      if (drag !== e.pointerId) return;
      const { x, y } = point(e);
      const previous = angle;
      angle = clamp(Math.atan2(w * 0.84 - x, Math.max(y, 90)), -0.46, 0.46);
      velocity = clamp((angle - previous) * 28, -3, 3);
      refresh();
      if (angle * previous < 0 && now - lastBell > 0.2) {
        lastBell = now;
        bell(1567.98);
      }
    }
    function release(e: PointerEvent) {
      if (drag !== e.pointerId) return;
      drag = null;
      if (ctrl.paused) angle = 0;
      refresh();
    }
    function preferMotion() {
      ctrl.paused = flag.matches;
      setPaused(ctrl.paused);
      refresh();
    }
    ctrl.toss = () => toss(w * 0.4, bank + 109);
    ctrl.redraw = refresh;
    scene.addEventListener('pointerdown', down);
    scene.addEventListener('pointermove', move);
    scene.addEventListener('lostpointercapture', release);
    flag.addEventListener('change', preferMotion);
    document.addEventListener('visibilitychange', refresh);
    const ro = new ResizeObserver(resize);
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (!visible) { cancelAnimationFrame(frame); frame = 0; }
      else refresh();
    });
    ro.observe(scene);
    io.observe(scene);
    return () => {
      ro.disconnect();
      io.disconnect();
      cancelAnimationFrame(frame);
      document.removeEventListener('visibilitychange', refresh);
      flag.removeEventListener('change', preferMotion);
      scene.removeEventListener('pointerdown', down);
      scene.removeEventListener('pointermove', move);
      scene.removeEventListener('lostpointercapture', release);
      for (const plate of [scene, day, dusk, layer]) plate.width = plate.height = 0;
      void audio.current?.close();
      audio.current = null;
    };
  }, []);

  return (
    <div className="clannad-summer">
      <section className="clannad-summer__stage" data-testid="clannad-summer-stage" aria-label="夏：风铃河岸">
        <canvas ref={canvas} aria-hidden="true" />
        <header>
          <span>CLANNAD · 四季短章 / 02</span>
          <h2>风铃河岸</h2>
          <p>The River Between Us</p>
        </header>
        <footer>
          <div aria-live="polite">{caption}</div>
          <div className="clannad-summer__actions">
            <button type="button" onClick={() => controls.current.toss()}><Waves size={16} />打水漂</button>
            <button type="button" aria-pressed={night} onClick={() => {
              controls.current.night = !night; setNight(!night); controls.current.redraw();
              setCaption(night ? '还赶得上，下一班电车。' : '水面暗下来以后，萤火才会亮起来。');
            }}>{night ? <Sun size={16}/> : <Moon size={16}/>}{night ? '夏昼' : '萤夜'}</button>
            <button type="button" aria-pressed={sound} aria-label={sound ? '关闭铃音' : '开启铃音'} onClick={toggleAudio}>
              {sound ? <Volume2 size={17}/> : <VolumeX size={17}/>}
            </button>
            <button type="button" aria-label={paused ? '播放动画' : '暂停动画'} onClick={() => {
              controls.current.paused = !paused; setPaused(!paused); controls.current.redraw();
            }}>{paused ? <Play size={16}/> : <Pause size={16}/>}</button>
          </div>
        </footer>
      </section>
    </div>
  );
}
