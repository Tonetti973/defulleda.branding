// Visor 3D de les peces del configurador.
// Three.js està allotjat al mateix lloc (assets/vendor) per respectar la CSP.
import * as THREE from './assets/vendor/three.module.min.js';
import { paintShirtPattern } from './patterns.js';

const FONT = 'Arial, Helvetica, sans-serif';

const FONTS = {
  f1: { css: 'Arial Black, Arial, sans-serif', weight: 900 },
  f2: { css: 'Georgia, Times New Roman, serif', weight: 700 },
  f3: { css: 'Impact, Arial Narrow, sans-serif', weight: 400 }
};

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function hexToRgb(hex) {
  const match = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(String(hex || '').trim());
  if (!match) return '0, 0, 0';
  return `${parseInt(match[1], 16)}, ${parseInt(match[2], 16)}, ${parseInt(match[3], 16)}`;
}

function zoneColor(s, zone, fallback) {
  if (s && Array.isArray(s.colors) && s.zones) {
    const index = s.zones[zone];
    if (Number.isInteger(index) && s.colors[index]) return s.colors[index];
  }
  return fallback || '#ffffff';
}

// Posicions del nom i del número a la samarreta 3D.
const NAME_3D = {
  'back-top': { theta: Math.PI, y: 0.62, arc: 1.5, base: 0.2, texW: 512, texH: 128, texSize: 84 },
  'back-bottom': { theta: Math.PI, y: 0.34, arc: 1.5, base: 0.18, texW: 512, texH: 128, texSize: 84 },
  'front-left': { theta: -0.52, y: 0.4, arc: 0.7, base: 0.15, texW: 512, texH: 128, texSize: 84 },
  'front-right': { theta: 0.52, y: 0.4, arc: 0.7, base: 0.15, texW: 512, texH: 128, texSize: 84 },
  'sleeve-left': { sleeve: -1, texW: 512, texH: 128, texSize: 84 },
  'sleeve-right': { sleeve: 1, texW: 512, texH: 128, texSize: 84 }
};

const NUM_3D = {
  'back': { theta: Math.PI, y: -0.14, arc: 1.75, base: 0.8, stroke: true, texW: 512, texH: 340, texSize: 260 },
  'front': { theta: 0, y: -0.2, arc: 1.0, base: 0.48, stroke: true, texW: 512, texH: 340, texSize: 260 },
  'front-left': { theta: -0.5, y: 0.16, arc: 0.7, base: 0.34, stroke: true, texW: 512, texH: 340, texSize: 260 },
  'front-right': { theta: 0.5, y: 0.16, arc: 0.7, base: 0.34, stroke: true, texW: 512, texH: 340, texSize: 260 },
  'sleeve-left': { sleeve: -1, stroke: true, texW: 384, texH: 200, texSize: 150 },
  'sleeve-right': { sleeve: 1, stroke: true, texW: 384, texH: 200, texSize: 150 }
};

export function createKit3D(container) {
  if (!container) return null;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  } catch (error) {
    return null;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.domElement.setAttribute('aria-hidden', 'true');
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 80);
  camera.position.set(0, 0.28, 5.3);
  camera.lookAt(0, -0.12, 0);

  scene.add(new THREE.HemisphereLight(0xffffff, 0x8f9aa8, 1.15));
  const keyLight = new THREE.DirectionalLight(0xffffff, 1.9);
  keyLight.position.set(2.4, 4, 6);
  scene.add(keyLight);
  const fillLight = new THREE.DirectionalLight(0xe4ecff, 0.5);
  fillLight.position.set(-4, 1.5, 3.5);
  scene.add(fillLight);
  const rimLight = new THREE.DirectionalLight(0xffffff, 0.8);
  rimLight.position.set(-2, 2.5, -5);
  scene.add(rimLight);

  const pivot = new THREE.Group();
  scene.add(pivot);

  const owned = [];
  const track = (item) => {
    if (item) owned.push(item);
    return item;
  };

  let drag = false;
  let lastX = 0;
  let lastY = 0;
  let currentY = 0;
  let targetY = 0;
  let currentX = 0;
  let targetX = 0;
  let zoomFactor = 1;
  let baseZ = 7.7;
  let pinchDist = 0;
  const pointers = new Map();
  let rafId = 0;
  let disposed = false;

  function schedule() {
    if (!disposed && !rafId) rafId = requestAnimationFrame(tick);
  }

  function render() {
    if (!disposed) renderer.render(scene, camera);
  }

  function tick() {
    rafId = 0;
    if (disposed) return;
    currentY += (targetY - currentY) * 0.2;
    currentX += (targetX - currentX) * 0.2;
    pivot.rotation.y = currentY;
    pivot.rotation.x = currentX;
    render();
    if (Math.abs(targetY - currentY) > 0.001 || Math.abs(targetX - currentX) > 0.001) {
      rafId = requestAnimationFrame(tick);
    }
  }

  function pinching() {
    if (pointers.size !== 2) return 0;
    const [a, b] = [...pointers.values()];
    return Math.hypot(a.x - b.x, a.y - b.y);
  }

  function onPointerDown(event) {
    if (event.button && event.button !== 0) return;
    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    drag = pointers.size === 1;
    pinchDist = pinching();
    lastX = event.clientX;
    lastY = event.clientY;
    try {
      renderer.domElement.setPointerCapture(event.pointerId);
    } catch (error) {
      // Sense captura el drag continua mentre el punter és damunt el visor.
    }
    renderer.domElement.classList.add('is-dragging');
  }

  function onPointerMove(event) {
    if (!pointers.has(event.pointerId)) return;
    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (pointers.size === 2) {
      const distance = pinching();
      if (pinchDist > 0 && distance > 0) zoomBy(pinchDist / distance);
      pinchDist = distance;
      return;
    }
    if (!drag) return;
    const dx = event.clientX - lastX;
    const dy = event.clientY - lastY;
    lastX = event.clientX;
    lastY = event.clientY;
    targetY += dx * 0.011;
    targetX = clamp(targetX + dy * 0.006, -1.05, 1.05);
    schedule();
  }

  function endDrag(event) {
    pointers.delete(event.pointerId);
    pinchDist = 0;
    if (pointers.size === 0) {
      drag = false;
      renderer.domElement.classList.remove('is-dragging');
    }
    try {
      renderer.domElement.releasePointerCapture(event.pointerId);
    } catch (error) {
      // Ignorem si la captura ja no existeix.
    }
  }

  function onWheel(event) {
    event.preventDefault();
    zoomBy(event.deltaY > 0 ? 1.08 : 0.93);
  }

  renderer.domElement.addEventListener('pointerdown', onPointerDown);
  renderer.domElement.addEventListener('pointermove', onPointerMove);
  renderer.domElement.addEventListener('pointerup', endDrag);
  renderer.domElement.addEventListener('pointercancel', endDrag);
  renderer.domElement.addEventListener('wheel', onWheel, { passive: false });

  function canvasTexture(width, height, draw) {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, width, height);
    draw(ctx, width, height);
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 4;
    return track(texture);
  }

  function imageTexture(dataUrl) {
    if (!dataUrl) return null;
    let texture;
    try {
      texture = new THREE.TextureLoader().load(dataUrl, () => schedule());
    } catch (error) {
      return null;
    }
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 4;
    return track(texture);
  }

  // Patró pintat dins d'una meitat de la textura (amplada w).
  function paintPattern(ctx, w, h, tipus, s, e1, e2) {
    if (tipus === 'shirt') {
      paintShirtPattern(ctx, s.patro, e1, e2, w, h);
      return;
    }
    if (tipus === 'shirt') {
      if (s.patro === 'franges') {
        for (let i = 0; i < 8; i += 1) ctx.fillRect((i / 8) * w + w / 32, 0, w / 16, h);
      } else if (s.patro === 'ratlles') {
        for (let i = 1; i < 6; i += 2) ctx.fillRect(0, (i / 6) * h, w, h / 12);
      } else if (s.patro === 'banda') {
        ctx.save();
        ctx.translate(w / 2, h / 2);
        ctx.rotate(Math.PI / 4);
        ctx.fillStyle = e1;
        ctx.fillRect(-w * 0.09, -h, w * 0.18, h * 2);
        ctx.fillStyle = e2;
        ctx.fillRect(-w * 0.11, -h, w * 0.02, h * 2);
        ctx.fillRect(w * 0.09, -h, w * 0.02, h * 2);
        ctx.restore();
      } else if (s.patro === 'meitats') {
        ctx.fillStyle = e1;
        ctx.fillRect(w / 2, 0, w / 2, h);
      } else if (s.patro === 'centre') {
        ctx.fillStyle = e2;
        ctx.fillRect(w / 2 - w * 0.075, 0, w * 0.028, h);
        ctx.fillRect(w / 2 + w * 0.047, 0, w * 0.028, h);
        ctx.fillStyle = e1;
        ctx.fillRect(w / 2 - w * 0.047, 0, w * 0.094, h);
      } else if (s.patro === 'diagonal') {
        ctx.strokeStyle = e1;
        ctx.lineWidth = w * 0.022;
        ctx.beginPath();
        for (let c = -h; c <= w + h; c += w / 8) {
          ctx.moveTo(c, h);
          ctx.lineTo(c + h, 0);
        }
        ctx.stroke();
      } else if (s.patro === 'sash') {
        ctx.save();
        ctx.translate(w / 2, h / 2);
        ctx.rotate(-Math.PI / 4);
        ctx.fillStyle = e1;
        ctx.fillRect(-w * 0.09, -h, w * 0.18, h * 2);
        ctx.fillStyle = e2;
        ctx.fillRect(-w * 0.11, -h, w * 0.02, h * 2);
        ctx.fillRect(w * 0.09, -h, w * 0.02, h * 2);
        ctx.restore();
      } else if (s.patro === 'degradat') {
        const rgb = hexToRgb(e1);
        const grad = ctx.createLinearGradient(0, 0, w, 0);
        grad.addColorStop(0, `rgba(${rgb}, 0.95)`);
        grad.addColorStop(0.35, `rgba(${rgb}, 0)`);
        grad.addColorStop(0.65, `rgba(${rgb}, 0)`);
        grad.addColorStop(1, `rgba(${rgb}, 0.95)`);
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);
      } else if (s.patro === 'panells') {
        ctx.fillStyle = e1;
        ctx.fillRect(w * 0.2, 0, w * 0.1, h);
        ctx.fillRect(w * 0.7, 0, w * 0.1, h);
        ctx.fillStyle = e2;
        ctx.fillRect(w * 0.285, 0, w * 0.015, h);
        ctx.fillRect(w * 0.7, 0, w * 0.015, h);
      } else if (s.patro === 'banda-diagonal') {
        ctx.fillStyle = e2;
        ctx.fillRect(0, h * 0.32, w, h * 0.18);
        ctx.save();
        ctx.beginPath();
        ctx.rect(0, h * 0.32, w, h * 0.18);
        ctx.clip();
        ctx.strokeStyle = e1;
        ctx.lineWidth = w * 0.016;
        ctx.beginPath();
        for (let c = -h * 0.2; c <= w + h * 0.2; c += w / 14) {
          ctx.moveTo(c, h * 0.5);
          ctx.lineTo(c + h * 0.18, h * 0.32);
        }
        ctx.stroke();
        ctx.restore();
      } else if (s.patro === 'diagonal-baix') {
        ctx.save();
        ctx.beginPath();
        ctx.rect(0, h * 0.56, w, h * 0.44);
        ctx.clip();
        ctx.strokeStyle = e1;
        ctx.lineWidth = w * 0.02;
        ctx.beginPath();
        for (let c = -h * 0.6; c <= w + h * 0.6; c += w / 10) {
          ctx.moveTo(c, h);
          ctx.lineTo(c + h * 0.44, h * 0.56);
        }
        ctx.stroke();
        ctx.restore();
      } else if (s.patro === 'tall-diagonal') {
        const rgb = hexToRgb(e2);
        const grad = ctx.createLinearGradient(w * 0.8, 0, w * 0.35, h);
        grad.addColorStop(0, `rgba(${rgb}, 0.95)`);
        grad.addColorStop(0.65, `rgba(${rgb}, 0.75)`);
        grad.addColorStop(1, `rgba(${rgb}, 0)`);
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(w * 0.62, 0);
        ctx.lineTo(w * 0.92, 0);
        ctx.lineTo(w * 0.92, h * 0.55);
        ctx.lineTo(w * 0.38, h);
        ctx.lineTo(w * 0.28, h);
        ctx.closePath();
        ctx.fill();
      } else if (s.patro === 'degradat-central') {
        const rgb = hexToRgb(e2);
        const grad = ctx.createLinearGradient(0, 0, w, 0);
        grad.addColorStop(0, `rgba(${rgb}, 0)`);
        grad.addColorStop(0.5, `rgba(${rgb}, 0.95)`);
        grad.addColorStop(1, `rgba(${rgb}, 0)`);
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);
      } else if (s.patro === 'ratlles-primes') {
        ctx.fillStyle = e2;
        for (let x = w * 0.03; x < w; x += w / 9) ctx.fillRect(x, 0, w * 0.012, h);
        ctx.fillStyle = e1;
        for (let x = 0; x < w; x += w / 27) ctx.fillRect(x, 0, w * 0.005, h);
      } else if (s.patro === 'banda-pit') {
        ctx.fillStyle = e2;
        ctx.fillRect(0, h * 0.34, w, h * 0.055);
        ctx.fillRect(0, h * 0.445, w, h * 0.055);
        ctx.fillStyle = e1;
        ctx.fillRect(0, h * 0.41, w, h * 0.022);
      }
    } else if (tipus === 'pants') {
      if (s.patro === 'franja') {
        ctx.fillStyle = e1;
        ctx.fillRect(w * 0.215, 0, w * 0.07, h);
        ctx.fillRect(w * 0.715, 0, w * 0.07, h);
      } else if (s.patro === 'diagonal') {
        ctx.save();
        ctx.translate(w / 2, h / 2);
        ctx.rotate(Math.PI / 5);
        ctx.fillStyle = e1;
        ctx.fillRect(-w * 0.28, -h, w * 0.1, h * 2);
        ctx.fillRect(w * 0.12, -h, w * 0.1, h * 2);
        ctx.restore();
      } else if (s.patro === 'meitats') {
        ctx.fillStyle = e1;
        ctx.fillRect(w / 2, 0, w / 2, h);
      }
    } else if (s.patro === 'anelles') {
      ctx.fillStyle = e1;
      ctx.fillRect(0, h * 0.07, w, h * 0.055);
      ctx.fillRect(0, h * 0.155, w, h * 0.04);
    } else if (s.patro === 'banda') {
      ctx.fillStyle = e1;
      ctx.fillRect(w * 0.22, 0, w * 0.065, h);
    }
  }

  // Plecs suaus del teixit, costures laterals i ombra de la vora inferior.
  function drawFolds(ctx, w, h, options) {
    const opt = options || {};
    const streaks = [
      [0.045, -1], [0.1, 1], [0.155, -1], [0.205, -1], [0.295, 1], [0.35, -1],
      [0.415, 1], [0.475, -1], [0.53, 1], [0.59, -1], [0.655, 1], [0.71, -1],
      [0.8, -1], [0.855, 1], [0.905, -1], [0.96, 1]
    ];
    ctx.save();
    for (const [u, sign] of streaks) {
      const x = u * w;
      const half = w * 0.024;
      const grad = ctx.createLinearGradient(x - half, 0, x + half, 0);
      const alpha = sign > 0 ? 0.07 : 0.055;
      const rgb = sign > 0 ? '255,255,255' : '18,26,38';
      grad.addColorStop(0, `rgba(${rgb},0)`);
      grad.addColorStop(0.5, `rgba(${rgb},${alpha})`);
      grad.addColorStop(1, `rgba(${rgb},0)`);
      ctx.fillStyle = grad;
      ctx.fillRect(x - half, 0, half * 2, h);
    }
    if (opt.seams !== false) {
      for (const u of [0.25, 0.75]) {
        const grad = ctx.createLinearGradient(w * (u - 0.013), 0, w * (u + 0.013), 0);
        grad.addColorStop(0, 'rgba(15,23,35,0)');
        grad.addColorStop(0.5, 'rgba(15,23,35,0.17)');
        grad.addColorStop(1, 'rgba(15,23,35,0)');
        ctx.fillStyle = grad;
        ctx.fillRect(w * (u - 0.013), 0, w * 0.026, h);
      }
    }
    const hem = ctx.createLinearGradient(0, h * 0.94, 0, h);
    hem.addColorStop(0, 'rgba(15,23,35,0)');
    hem.addColorStop(1, 'rgba(15,23,35,0.15)');
    ctx.fillStyle = hem;
    ctx.fillRect(0, h * 0.94, w, h * 0.06);
    const neck = ctx.createLinearGradient(0, 0, 0, h * 0.05);
    neck.addColorStop(0, 'rgba(15,23,35,0.12)');
    neck.addColorStop(1, 'rgba(15,23,35,0)');
    ctx.fillStyle = neck;
    ctx.fillRect(0, 0, w, h * 0.05);
    ctx.restore();
  }

  // Teixit: colors per zones (fins a 4) + patró, o l'estampat generat.
  // Samarreta: el patró només es pinta al davant (meitat central de la textura).
  // El darrere queda amb el color de fons, lliure per a nom, dorsal i logotip.
  function drawFabric(ctx, w, h, tipus, s) {
    const front = zoneColor(s, 'front', s.primari) || '#ffffff';
    const back = zoneColor(s, 'back', s.primari) || front;
    const e1 = zoneColor(s, 'element1', s.secundari) || '#ffffff';
    const e2 = zoneColor(s, 'element2', s.secundari) || '#ffffff';
    ctx.fillStyle = front;
    ctx.fillRect(0, 0, w, h);
    if (tipus === 'shirt') {
      if (back !== front) {
        ctx.fillStyle = back;
        ctx.fillRect(0, 0, w * 0.25, h);
        ctx.fillRect(w * 0.75, 0, w * 0.25, h);
      }
      ctx.save();
      ctx.beginPath();
      ctx.rect(w * 0.25, 0, w * 0.5, h);
      ctx.clip();
      ctx.translate(w * 0.25, 0);
      paintPattern(ctx, w * 0.5, h, tipus, s, e1, e2);
      ctx.restore();
      drawFolds(ctx, w, h);
      return;
    }
    // Pantalons i mitges: el patró es manté a tot el voltant.
    if (back !== front) {
      ctx.fillStyle = back;
      ctx.fillRect(0, 0, w * 0.25, h);
      ctx.fillRect(w * 0.75, 0, w * 0.25, h);
    }
    const half = w * 0.5;
    ctx.save();
    ctx.beginPath();
    ctx.rect(w * 0.25, 0, half, h);
    ctx.clip();
    ctx.translate(w * 0.25, 0);
    paintPattern(ctx, half, h, tipus, s, e1, e2);
    ctx.restore();
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, w * 0.25, h);
    ctx.rect(w * 0.75, 0, w * 0.25, h);
    ctx.clip();
    ctx.translate(-w * 0.25, 0);
    paintPattern(ctx, half, h, tipus, s, e1, e2);
    ctx.translate(w, 0);
    paintPattern(ctx, half, h, tipus, s, e1, e2);
    ctx.restore();
  }

  function textTexture(text, options) {
    const { width = 512, height = 160, size = 110, color = '#ffffff', stroke = false, vertical = false, font = FONT, weight = 900 } = options || {};
    return canvasTexture(width, height, (ctx) => {
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = color;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const maxWidth = (vertical ? height : width) * 0.86;
      let fontSize = size;
      ctx.font = `${weight} ${fontSize}px ${font}`;
      while (fontSize > 12 && ctx.measureText(text).width > maxWidth) {
        fontSize -= 4;
        ctx.font = `${weight} ${fontSize}px ${font}`;
      }
      if (stroke) {
        ctx.strokeStyle = 'rgba(0, 0, 0, 0.28)';
        ctx.lineWidth = Math.max(3, fontSize * 0.06);
        ctx.lineJoin = 'round';
      }
      ctx.save();
      ctx.translate(width / 2, height / 2);
      if (vertical) ctx.rotate(-Math.PI / 2);
      if (stroke) ctx.strokeText(text, 0, 0);
      ctx.fillText(text, 0, 0);
      ctx.restore();
    });
  }

  function clothTexture(color) {
    return canvasTexture(1024, 512, (ctx, w, h) => {
      ctx.fillStyle = color || '#ffffff';
      ctx.fillRect(0, 0, w, h);
      drawFolds(ctx, w, h, { seams: false });
    });
  }

  function fabricMaterial(tipus, s, estampat) {
    const color = zoneColor(s, 'front', s.primari) || '#ffffff';
    if (estampat && estampat.dataUrl) {
      if (tipus === 'shirt') {
        // Estampat només al davant; el darrere conserva el color de fons.
        const texture = canvasTexture(2048, 1024, (ctx, w, h) => {
          const back = zoneColor(s, 'back', s.primari) || color;
          ctx.fillStyle = back;
          ctx.fillRect(0, 0, w, h);
          ctx.fillStyle = color;
          ctx.fillRect(w * 0.25, 0, w * 0.5, h);
        });
        const img = new Image();
        img.onload = () => {
          if (disposed) return;
          const canvas = texture.image;
          const ctx = canvas.getContext('2d');
          const fw = canvas.width * 0.5;
          const fh = canvas.height;
          const ratio = fw / fh;
          let sw = img.width;
          let sh = img.height;
          let sx = 0;
          let sy = 0;
          if (sw / sh > ratio) {
            sw = sh * ratio;
            sx = (img.width - sw) / 2;
          } else {
            sh = sw / ratio;
            sy = (img.height - sh) / 2;
          }
          ctx.save();
          ctx.beginPath();
          ctx.rect(canvas.width * 0.25, 0, fw, fh);
          ctx.clip();
          ctx.drawImage(img, sx, sy, sw, sh, canvas.width * 0.25, 0, fw, fh);
          ctx.restore();
          drawFolds(ctx, canvas.width, canvas.height);
          texture.needsUpdate = true;
          schedule();
        };
        img.src = estampat.dataUrl;
        return track(new THREE.MeshStandardMaterial({ map: texture, roughness: 0.87, metalness: 0 }));
      }
      const imageTex = imageTexture(estampat.dataUrl);
      if (imageTex) return track(new THREE.MeshStandardMaterial({ map: imageTex, roughness: 0.87, metalness: 0 }));
    }
    const size = tipus === 'shirt' ? [2048, 1024] : [512, 512];
    const texture = canvasTexture(size[0], size[1], (ctx, w, h) => drawFabric(ctx, w, h, tipus, s));
    return track(new THREE.MeshStandardMaterial({ map: texture, roughness: 0.87, metalness: 0 }));
  }

  function cylinder(group, material, radiusTop, radiusBottom, height, x, y, z, options) {
    const opt = options || {};
    const geometry = track(
      new THREE.CylinderGeometry(radiusTop, radiusBottom, height, opt.segments || 40, 1, Boolean(opt.open))
    );
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    if (opt.flatten) mesh.scale.z = opt.flatten;
    if (opt.seamBack) mesh.rotation.y = Math.PI;
    if (opt.rotateZ) mesh.rotation.z = opt.rotateZ;
    if (opt.rotateX) mesh.rotation.x = opt.rotateX;
    group.add(mesh);
    return mesh;
  }

  // Text o logotip corbat perquè segueixi la forma de la peça.
  function decal(group, texture, options) {
    if (!texture) return null;
    const { x = 0, y = 0, height = 0.4, arc = 1.2, theta = 0, radius = 0.945, flatten = 0.6, rotZ = 0 } = options || {};
    const geometry = track(new THREE.CylinderGeometry(radius, radius, height, 24, 1, true, theta - arc / 2, arc));
    const material = track(
      new THREE.MeshBasicMaterial({ map: texture, transparent: true, depthWrite: false, side: THREE.FrontSide })
    );
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, y, 0);
    mesh.scale.z = flatten;
    mesh.rotation.z = rotZ;
    group.add(mesh);
    return mesh;
  }

  // Text pla damunt la màniga (les mànigues són cilindres a part).
  function patch(group, texture, options) {
    if (!texture) return null;
    const { x = 0, y = 0, z = 0.375, width = 0.3, height = 0.13, rotZ = 0 } = options || {};
    const mesh = new THREE.Mesh(
      track(new THREE.PlaneGeometry(width, height)),
      track(new THREE.MeshBasicMaterial({ map: texture, transparent: true, depthWrite: false }))
    );
    mesh.position.set(x, y, z);
    mesh.rotation.z = rotZ;
    group.add(mesh);
    return mesh;
  }

  // Col·loca el nom o el número segons la configuració del panell.
  function placeElement(group, text, cfg, map, refHeight, color) {
    const c = cfg || {};
    const pos = map[c.pos] || map[Object.keys(map)[0]];
    const font = FONTS[c.font] || FONTS.f1;
    const heightCm = Number(c.height) > 0 ? Number(c.height) : refHeight;
    const scale = clamp(heightCm / refHeight, 0.4, 2.4);
    const rot = -((Number(c.angle) || 0) * Math.PI) / 180;
    const texture = textTexture(text, {
      width: pos.texW,
      height: pos.texH,
      size: pos.texSize,
      color,
      font: font.css,
      weight: font.weight,
      stroke: Boolean(pos.stroke)
    });
    if (pos.sleeve) {
      patch(group, texture, {
        x: pos.sleeve * 0.8,
        y: 0.36,
        z: 0.255,
        rotZ: -pos.sleeve * 0.35 + rot,
        width: clamp((pos.texW / pos.texH) * 0.11 * scale, 0.12, 0.42),
        height: clamp(0.11 * scale, 0.06, 0.2)
      });
      return;
    }
    const offset = c.layer === 'back' ? -0.012 : 0.012;
    decal(group, texture, {
      y: pos.y,
      height: pos.base * scale,
      arc: pos.arc,
      theta: pos.theta,
      radius: 0.94 + offset,
      flatten: 0.56,
      rotZ: rot
    });
  }

  // Samarreta esportiva: cos llarg amb espatlles caigudes i vora corbada,
  // mànigues curtes penjades amb puny de canalé i coll rodó amb cinta interior.
  function buildShirt(group, mats, s, logo) {
    const { fabricMat, sleeveMat, collarColor, cuffColor, textColor, backColor } = mats;

    const profile = [
      [0.885, -1.32], [0.89, -1.24], [0.88, -1.1], [0.872, -0.8], [0.87, -0.4],
      [0.87, 0], [0.875, 0.3], [0.89, 0.5], [0.9, 0.68], [0.88, 0.82],
      [0.78, 0.895], [0.62, 0.95], [0.46, 0.985], [0.35, 1.0]
    ].map(([r, y]) => new THREE.Vector2(r, y));
    const torsoGeo = track(new THREE.LatheGeometry(profile, 72));
    // Vora inferior corba: més baixa al centre del davant i del darrere.
    const pos = torsoGeo.attributes.position;
    const hemTop = -1.32 + 0.22;
    for (let i = 0; i < pos.count; i += 1) {
      const y = pos.getY(i);
      if (y < hemTop) {
        const z = pos.getZ(i);
        const r = Math.hypot(pos.getX(i), z) || 1;
        const t = clamp((hemTop - y) / 0.22, 0, 1);
        pos.setY(i, y - 0.085 * t * t * Math.abs(z / r));
      }
    }
    torsoGeo.computeVertexNormals();
    const torso = new THREE.Mesh(torsoGeo, fabricMat);
    torso.scale.z = 0.56;
    torso.rotation.y = Math.PI;
    group.add(torso);
    // Cara interior del cos: es veu quan es mira la samarreta des de baix.
    // Porta un degradat fosc cap amunt perquè es llegeixi com l'interior.
    const innerTex = canvasTexture(512, 512, (ctx, w, h) => {
      ctx.fillStyle = backColor || '#ffffff';
      ctx.fillRect(0, 0, w, h);
      const shade = ctx.createLinearGradient(0, 0, 0, h);
      shade.addColorStop(0, 'rgba(6,10,16,0.66)');
      shade.addColorStop(0.5, 'rgba(6,10,16,0.5)');
      shade.addColorStop(1, 'rgba(6,10,16,0.38)');
      ctx.fillStyle = shade;
      ctx.fillRect(0, 0, w, h);
    });
    const shellMat = track(new THREE.MeshStandardMaterial({ map: innerTex, roughness: 1, metalness: 0, side: THREE.BackSide }));
    const inner = new THREE.Mesh(track(torsoGeo.clone()), shellMat);
    inner.scale.set(0.975, 0.998, 0.56 * 0.975);
    inner.rotation.y = Math.PI;
    group.add(inner);

    // Mànigues: penjades cap avall, amb l'espatlla arrodonida que s'enfonsa dins el cos.
    const sx = 0.64;
    const sy = 0.6;
    const ex = 0.97;
    const ey = -0.08;
    const len = Math.hypot(ex - sx, ey - sy);
    const ang = Math.atan2(ex - sx, sy - ey);
    const ux = (ex - sx) / len;
    const uy = (ey - sy) / len;
    const flat = 0.9;
    const rTop = 0.34;
    const rBot = 0.27;
    const dome = 0.3;
    const cuffMat = track(new THREE.MeshStandardMaterial({ color: cuffColor || '#101820', roughness: 0.9, metalness: 0 }));
    const innerMat = track(new THREE.MeshStandardMaterial({ color: '#0e131a', roughness: 1, metalness: 0, side: THREE.DoubleSide }));
    const discMat = track(new THREE.MeshStandardMaterial({ color: '#080b10', roughness: 1, metalness: 0 }));
    // Perfil de la màniga: cònica i amb la part de dalt en cúpula (sense arestes).
    const sleeveGeo = (() => {
      const pts = [new THREE.Vector2(rBot, -len / 2)];
      const shoulderY = len / 2 - dome;
      for (let i = 0; i <= 10; i += 1) {
        const t = i / 10;
        pts.push(new THREE.Vector2(rBot + (rTop - rBot) * t, -len / 2 + (shoulderY + len / 2) * t));
      }
      for (let i = 1; i <= 16; i += 1) {
        const a = (i / 16) * (Math.PI / 2);
        pts.push(new THREE.Vector2(Math.max(0.0001, rTop * Math.cos(a)), shoulderY + dome * Math.sin(a)));
      }
      return track(new THREE.LatheGeometry(pts, 36));
    })();
    [-1, 1].forEach((side) => {
      const cx = side * ((sx + ex) / 2);
      const cy = (sy + ey) / 2;
      const rot = side * ang;
      const sleeve = new THREE.Mesh(sleeveGeo, sleeveMat);
      sleeve.position.set(cx, cy, 0);
      sleeve.rotation.z = rot;
      sleeve.scale.z = flat;
      group.add(sleeve);
      // Obertura fosca: tub interior, fons negre i puny de canalé obert.
      cylinder(group, innerMat, 0.262, 0.262, 0.32, cx + side * ux * (len / 2 - 0.16), cy + uy * (len / 2 - 0.16), 0, { rotateZ: rot, segments: 32, flatten: flat, open: true });
      cylinder(group, discMat, 0.26, 0.26, 0.02, cx + side * ux * (len / 2 - 0.3), cy + uy * (len / 2 - 0.3), 0, { rotateZ: rot, segments: 32, flatten: flat });
      cylinder(group, cuffMat, 0.278, 0.276, 0.085, cx + side * ux * (len / 2 - 0.04), cy + uy * (len / 2 - 0.04), 0, { rotateZ: rot, segments: 36, flatten: flat, open: true });
    });

    // Coll rodó de canalé amb cinta interior clara.
    const collarMat = track(new THREE.MeshStandardMaterial({
      color: collarColor || '#101820', roughness: 0.9, metalness: 0, side: THREE.DoubleSide
    }));
    const collar = new THREE.Mesh(track(new THREE.TorusGeometry(0.355, 0.058, 16, 72)), collarMat);
    collar.geometry.rotateX(Math.PI / 2);
    collar.position.set(0, 1.005, 0);
    collar.scale.set(1, 1, 0.56);
    group.add(collar);
    const neckMat = track(new THREE.MeshStandardMaterial({ color: '#aeb6c0', roughness: 0.95, metalness: 0, side: THREE.DoubleSide }));
    const neck = new THREE.Mesh(track(new THREE.CylinderGeometry(0.322, 0.318, 0.07, 48, 1, true)), neckMat);
    neck.position.set(0, 0.975, 0);
    neck.scale.z = 0.56;
    group.add(neck);

    const color = textColor || '#ffffff';
    const equip = String(s.equip || '').trim();
    const nom = String(s.nom || '').trim();
    const dorsal = String(s.dorsal || '').trim();

    if (equip) {
      decal(group, textTexture(equip.toUpperCase(), { width: 512, height: 128, size: 84, color }), {
        y: 0.44, height: 0.24, arc: 1.2, radius: 0.95, flatten: 0.56
      });
    }
    if (logo && logo.dataUrl) {
      decal(group, imageTexture(logo.dataUrl), { y: 0.36, height: 0.26, arc: 0.62, theta: -0.48, radius: 0.945, flatten: 0.56 });
    }
    if (nom) placeElement(group, nom.toUpperCase(), s.nomCfg, NAME_3D, 3.3, color);
    if (dorsal) placeElement(group, dorsal, s.numCfg, NUM_3D, 18.9, color);
  }

  function buildPants(group, fabricMat, secondaryMat, s, textColor) {
    group.position.y = 0.05;
    cylinder(group, fabricMat, 0.95, 0.9, 0.52, 0, 0.72, 0, { flatten: 0.62, seamBack: true, segments: 48 });
    cylinder(group, secondaryMat, 0.965, 0.94, 0.18, 0, 0.97, 0, { flatten: 0.62, segments: 48 });
    cylinder(group, fabricMat, 0.52, 0.44, 1.75, -0.46, -0.36, 0, { flatten: 0.62, seamBack: true, segments: 32 });
    cylinder(group, fabricMat, 0.52, 0.44, 1.75, 0.46, -0.36, 0, { flatten: 0.62, seamBack: true, segments: 32 });

    const dorsal = String(s.dorsal || '').trim();
    if (dorsal) {
      const cfg = s.numCfg || {};
      const font = FONTS[cfg.font] || FONTS.f1;
      const scale = clamp((Number(cfg.height) || 10) / 10, 0.4, 2);
      const rot = -((Number(cfg.angle) || 0) * Math.PI) / 180;
      const texture = textTexture(dorsal, {
        width: 512, height: 360, size: 260, color: textColor || '#ffffff', stroke: true, font: font.css, weight: font.weight
      });
      const pos = cfg.pos || 'front-right';
      if (pos === 'back') {
        decal(group, texture, { x: 0, y: 0.78, height: 0.34 * scale, arc: 1.2, theta: Math.PI, radius: 0.965, flatten: 0.62, rotZ: rot });
      } else {
        decal(group, texture, {
          x: pos === 'front-left' ? -0.46 : 0.46, y: -0.3, height: 0.62 * scale, arc: 1.5, radius: 0.5, flatten: 0.62, rotZ: rot
        });
      }
    }
  }

  function buildSocks(group, fabricMat, secondaryMat, tipus, s, textColor) {
    group.position.y = -0.2;
    const verticalText = tipus === 'socks_custom' ? String(s.equip || '').trim() : '';
    const textTex = verticalText
      ? textTexture(verticalText.toUpperCase(), { width: 160, height: 512, size: 90, color: textColor || s.text || '#ffffff', vertical: true })
      : null;

    [-0.42, 0.42].forEach((x, index) => {
      const sock = new THREE.Group();
      sock.position.x = x;
      sock.rotation.y = index === 0 ? 0.16 : -0.16;

      cylinder(sock, fabricMat, 0.27, 0.25, 1.45, 0, 0.36, 0, { seamBack: true, segments: 32 });
      cylinder(sock, secondaryMat, 0.285, 0.285, 0.12, 0, 1.03, 0, { segments: 32 });
      cylinder(sock, fabricMat, 0.25, 0.25, 0.62, 0, -0.33, 0.24, { rotateX: Math.PI / 2, segments: 28 });

      const toe = new THREE.Mesh(track(new THREE.SphereGeometry(0.252, 24, 16)), fabricMat);
      toe.position.set(0, -0.33, 0.55);
      sock.add(toe);

      if (textTex) {
        const plane = new THREE.Mesh(
          track(new THREE.PlaneGeometry(0.4, 0.9)),
          track(new THREE.MeshBasicMaterial({ map: textTex, transparent: true, depthWrite: false }))
        );
        plane.position.set(0, 0.36, 0.275);
        sock.add(plane);
      }
      group.add(sock);
    });
  }

  function clearBuild() {
    while (pivot.children.length) pivot.remove(pivot.children[0]);
    while (owned.length) {
      const item = owned.pop();
      if (item && typeof item.dispose === 'function') item.dispose();
    }
  }

  function setDesign(tipus, s, logo, estampat) {
    if (disposed || !s) return;
    clearBuild();
    const group = new THREE.Group();
    const fabricMat = fabricMaterial(tipus, s, estampat);
    const frontColor = zoneColor(s, 'front', s.primari);
    const collarColor = zoneColor(s, 'collar', s.secundari);
    const cuffColor = zoneColor(s, 'cuffs', s.secundari);
    const textColor = zoneColor(s, 'text', s.text);
    const secondaryMat = track(
      new THREE.MeshStandardMaterial({ color: collarColor, roughness: 0.87, metalness: 0 })
    );

    if (tipus === 'shirt') {
      const primaryMat = track(
        new THREE.MeshStandardMaterial({ color: frontColor, roughness: 0.87, metalness: 0 })
      );
      const sleeveColor = zoneColor(s, 'sleeves', s.primari);
      const sleeveMat = track(
        new THREE.MeshStandardMaterial({ map: clothTexture(sleeveColor), roughness: 0.87, metalness: 0 })
      );
      const backColor = zoneColor(s, 'back', s.primari) || frontColor;
      buildShirt(group, { fabricMat, sleeveMat, primaryMat, collarColor, cuffColor, textColor, backColor }, s, logo);
    } else if (tipus === 'pants') buildPants(group, fabricMat, secondaryMat, s, textColor);
    else buildSocks(group, fabricMat, secondaryMat, tipus, s, textColor);

    pivot.add(group);
    schedule();
  }

  function setSide(side, immediate) {
    const base = side === 'back' ? Math.PI : 0;
    const turns = Math.round((currentY - base) / (Math.PI * 2));
    targetY = base + turns * Math.PI * 2;
    targetX = 0;
    if (immediate) {
      currentY = targetY;
      currentX = 0;
      pivot.rotation.y = currentY;
      pivot.rotation.x = 0;
      render();
    } else {
      schedule();
    }
  }

  function zoomBy(factor) {
    zoomFactor = clamp(zoomFactor * factor, 0.55, 1.45);
    camera.position.z = baseZ * zoomFactor;
    render();
  }

  function resetView() {
    zoomFactor = 1;
    targetX = 0;
    targetY = Math.round(currentY / (Math.PI * 2)) * Math.PI * 2;
    camera.position.z = baseZ;
    schedule();
    render();
  }

  function resize3d() {
    if (disposed) return;
    const width = container.clientWidth || 320;
    const height = container.clientHeight || 320;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    // Allunya la càmera si la pantalla és estreta perquè la peça sencera es vegi.
    const halfFov = (camera.fov * Math.PI) / 360;
    const fitWidthZ = 2.7 / (2 * Math.tan(halfFov) * camera.aspect);
    baseZ = Math.max(5.3, fitWidthZ);
    camera.position.z = baseZ * zoomFactor;
    camera.updateProjectionMatrix();
    render();
  }

  const resizeObserver = new ResizeObserver(() => resize3d());
  resizeObserver.observe(container);
  resize3d();

  function dispose() {
    disposed = true;
    if (rafId) cancelAnimationFrame(rafId);
    resizeObserver.disconnect();
    clearBuild();
    renderer.dispose();
    if (renderer.domElement.parentNode) renderer.domElement.parentNode.removeChild(renderer.domElement);
  }

  return { setDesign, setSide, zoomBy, resetView, resize: resize3d, dispose };
}
