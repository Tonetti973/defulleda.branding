import { SHIRT_PATTERNS, SHIRT_GROUPS, svgPattern } from './patterns.js';

document.addEventListener('DOMContentLoaded', () => {
  const previewEl = document.getElementById('kitPreview');
  if (!previewEl) return;

  const PALETTE = ['#ffffff', '#101820', '#12706c', '#3aa7e0', '#1f4fe0', '#0b2b4f', '#ee4b8c', '#f6c21a', '#d62828', '#f77f00', '#2a9d8f', '#6a4c93', '#8d99ae', '#b5e48c', '#0b3d91', '#7f0000'];

  const PRODUCTS = {
    samarreta: {
      nom: 'Samarreta', preu: 2060, tipus: 'shirt',
      defecte: {
        colors: ['#1f4fe0', '#ffffff', '#0b2b4f', '#f6c21a'],
        zones: { front: 0, back: 0, sleeves: 0, collar: 1, cuffs: 1, text: 1, element1: 1, element2: 2 },
        patro: 'centre', equip: '', nom: '', dorsal: '10', quantitat: 1,
        nomCfg: { pos: 'back-top', font: 'f1', height: 3.3, width: 30, angle: 0, lock: false, layer: 'front' },
        numCfg: { pos: 'back', font: 'f1', height: 18.9, width: 30, angle: 0, lock: false, layer: 'front' },
        noms: [], nomsMode: 'names'
      }
    },
    pantalons: {
      nom: 'Pantalons', preu: 1240, tipus: 'pants',
      defecte: {
        colors: ['#101820', '#f6c21a', '#ffffff', '#1f4fe0'],
        zones: { front: 0, back: 0, collar: 1, text: 1, element1: 1, element2: 2 },
        patro: 'franja', equip: '', nom: '', dorsal: '10', quantitat: 0,
        nomCfg: { pos: 'back-top', font: 'f1', height: 3.3, width: 30, angle: 0, lock: false, layer: 'front' },
        numCfg: { pos: 'front-right', font: 'f1', height: 10, width: 14, angle: 0, lock: false, layer: 'front' },
        noms: [], nomsMode: 'names'
      }
    },
    mitges_llises: {
      nom: 'Mitges llises', preu: 495, tipus: 'socks',
      defecte: {
        colors: ['#ffffff', '#12706c', '#101820', '#f6c21a'],
        zones: { front: 0, back: 0, collar: 1, text: 2, element1: 1, element2: 2 },
        patro: 'anelles', equip: '', nom: '', dorsal: '', quantitat: 0,
        nomCfg: { pos: 'back-top', font: 'f1', height: 3.3, width: 30, angle: 0, lock: false, layer: 'front' },
        numCfg: { pos: 'back', font: 'f1', height: 18.9, width: 30, angle: 0, lock: false, layer: 'front' },
        noms: [], nomsMode: 'names'
      }
    },
    mitges_personalitzades: {
      nom: 'Mitges personalitzades', preu: 895, tipus: 'socks_custom',
      defecte: {
        colors: ['#ffffff', '#12706c', '#101820', '#f6c21a'],
        zones: { front: 0, back: 0, collar: 1, text: 2, element1: 1, element2: 2 },
        patro: 'anelles', equip: '', nom: '', dorsal: '', quantitat: 0,
        nomCfg: { pos: 'back-top', font: 'f1', height: 3.3, width: 30, angle: 0, lock: false, layer: 'front' },
        numCfg: { pos: 'back', font: 'f1', height: 18.9, width: 30, angle: 0, lock: false, layer: 'front' },
        noms: [], nomsMode: 'names'
      }
    }
  };

  const ZONE_DEFS = {
    shirt: [
      ['front', 'Davant'], ['back', 'Darrere'], ['sleeves', 'Mànigues'], ['collar', 'Coll'],
      ['cuffs', 'Punys'], ['text', 'Text i dorsal'], ['element1', 'Element 1'], ['element2', 'Element 2']
    ],
    pants: [
      ['front', 'Davant'], ['collar', 'Cinturó'], ['text', 'Text i dorsal'], ['element1', 'Element 1'], ['element2', 'Element 2']
    ],
    socks: [
      ['front', 'Cos'], ['collar', 'Vora'], ['text', 'Text'], ['element1', 'Element 1'], ['element2', 'Element 2']
    ]
  };

  const PATTERNS = {
    shirt: SHIRT_PATTERNS.map((p) => [p.id, p.label]),
    pants: [['llis', 'Llis'], ['franja', 'Franja lateral'], ['diagonal', 'Franges diagonals'], ['meitats', 'Meitats']],
    socks: [['llis', 'Llis'], ['anelles', 'Anelles'], ['banda', 'Franja lateral']]
  };

  const SHAPES = {
    shirt: 'M142 38 L96 50 L26 116 L76 174 L112 146 L112 392 L288 392 L288 146 L324 174 L374 116 L304 50 L258 38 C246 68 224 84 200 84 C176 84 154 68 142 38 Z',
    pants: 'M112 60 L288 60 L302 380 L230 380 L200 200 L170 380 L98 380 Z',
    socks: 'M150 36 L250 36 L250 300 C250 312 256 320 268 324 L330 346 C348 353 358 372 352 396 L150 396 Z'
  };

  const FONTS = {
    f1: { label: 'F1', css: 'Arial Black, Arial, sans-serif', weight: 900 },
    f2: { label: 'F2', css: 'Georgia, Times New Roman, serif', weight: 700 },
    f3: { label: 'F3', css: 'Impact, Arial Narrow, sans-serif', weight: 400 }
  };

  const PX_PER_CM = 5.9;

  const NAME_POS = {
    'back-top': { side: 'back', x: 200, y: 126 },
    'back-bottom': { side: 'back', x: 200, y: 172 },
    'sleeve-left': { side: 'front', x: 78, y: 122, rot: -30, factor: 0.85, maxFactor: 0.22 },
    'sleeve-right': { side: 'front', x: 322, y: 122, rot: 30, factor: 0.85, maxFactor: 0.22 },
    'front-left': { side: 'front', x: 148, y: 162, maxFactor: 0.22 },
    'front-right': { side: 'front', x: 252, y: 162, maxFactor: 0.22 }
  };

  const NUM_POS = {
    'front-left': { side: 'front', x: 150, y: 200, factor: 0.42, maxFactor: 0.3 },
    'front-right': { side: 'front', x: 250, y: 200, factor: 0.42, maxFactor: 0.3 },
    'front': { side: 'front', x: 200, y: 248, factor: 0.55, maxFactor: 0.6 },
    'back': { side: 'back', x: 200, y: 312 },
    'sleeve-left': { side: 'front', x: 78, y: 124, rot: -30, factor: 0.42, maxFactor: 0.25 },
    'sleeve-right': { side: 'front', x: 322, y: 124, rot: 30, factor: 0.42, maxFactor: 0.25 }
  };

  const PANTS_NUM_POS = {
    'front-left': { side: 'both', x: 142, y: 342, maxFactor: 0.45 },
    'front-right': { side: 'both', x: 258, y: 342, maxFactor: 0.45 },
    'back': { side: 'both', x: 200, y: 300, maxFactor: 0.5 }
  };

  const NAME_LABELS = {
    'back-top': 'Nom a l’esquena (dalt)',
    'back-bottom': 'Nom a l’esquena (baix)',
    'sleeve-left': 'Nom a la màniga esquerra',
    'sleeve-right': 'Nom a la màniga dreta',
    'front-left': 'Nom al pit esquerre',
    'front-right': 'Nom al pit dret'
  };

  const NUM_LABELS = {
    'front-left': 'Número al pit esquerre',
    'front-right': 'Número al pit dret',
    'front': 'Número al pit central',
    'back': 'Número a l’esquena',
    'sleeve-left': 'Número a la màniga esquerra',
    'sleeve-right': 'Número a la màniga dreta'
  };

  const PANTS_NUM_LABELS = {
    'front-left': 'Número a la cama esquerra',
    'front-right': 'Número a la cama dreta',
    'back': 'Número al darrere'
  };

  const NAME_ORDER = ['back-top', 'back-bottom', 'sleeve-left', 'sleeve-right', 'front-right', 'front-left'];
  const NUM_ORDER = ['front-left', 'front-right', 'front', 'back', 'sleeve-left', 'sleeve-right'];
  const PANTS_NUM_ORDER = ['front-left', 'front-right', 'back'];

  const PICKER_STATE = {
    colors: ['#ffffff', '#ffffff', '#ffffff', '#ffffff'],
    zones: { front: 0, back: 0, sleeves: 0, collar: 0, cuffs: 0, text: 0, element1: 0, element2: 0 },
    patro: 'llis', equip: '', nom: '', dorsal: ''
  };

  const HL_NAME = {
    'back-top': { side: 'back', rect: { x: 158, y: 104, w: 84, h: 16 } },
    'back-bottom': { side: 'back', rect: { x: 158, y: 158, w: 84, h: 16 } },
    'front-left': { side: 'front', rect: { x: 126, y: 146, w: 36, h: 14 } },
    'front-right': { side: 'front', rect: { x: 238, y: 146, w: 36, h: 14 } },
    'sleeve-left': { side: 'front', rect: { x: 52, y: 104, w: 24, h: 34, rot: -35 } },
    'sleeve-right': { side: 'front', rect: { x: 324, y: 104, w: 24, h: 34, rot: 35 } }
  };

  const HL_NUM = {
    'back': { side: 'back', rect: { x: 166, y: 230, w: 68, h: 66 } },
    'front': { side: 'front', rect: { x: 166, y: 168, w: 68, h: 66 } },
    'front-left': { side: 'front', rect: { x: 126, y: 150, w: 32, h: 32 } },
    'front-right': { side: 'front', rect: { x: 242, y: 150, w: 32, h: 32 } },
    'sleeve-left': { side: 'front', rect: { x: 52, y: 104, w: 24, h: 34, rot: -35 } },
    'sleeve-right': { side: 'front', rect: { x: 324, y: 104, w: 24, h: 34, rot: 35 } }
  };

  const HL_NUM_PANTS = {
    'front-left': { side: 'front', rect: { x: 122, y: 300, w: 30, h: 36 } },
    'front-right': { side: 'front', rect: { x: 248, y: 300, w: 30, h: 36 } },
    'back': { side: 'front', rect: { x: 176, y: 292, w: 48, h: 48 } }
  };

  const state = {};
  Object.keys(PRODUCTS).forEach((key) => { state[key] = JSON.parse(JSON.stringify(PRODUCTS[key].defecte)); });
  const logos = {};
  const estampats = {};
  let activeKey = 'samarreta';
  let activeSide = 'front';
  let viewMode = '2d';
  let viewer3d = null;
  let viewer3dLoading = null;
  let update3dTimer = 0;

  const previewNote = document.getElementById('kitPreviewNote');
  const sideToggle = document.getElementById('kitSideToggle');
  const patroGrid = document.getElementById('patroGrid');
  const colorSlotsEl = document.getElementById('kitColorSlots');
  const zonesEl = document.getElementById('kitZones');
  const qtyInput = document.getElementById('qtyInput');
  const qtyLabel = document.getElementById('qtyLabel');
  const equipInput = document.getElementById('equipInput');
  const mitgesTextInput = document.getElementById('mitgesTextInput');
  const nomText = document.getElementById('nomText');
  const nomFontEl = document.getElementById('nomFont');
  const nomColorEl = document.getElementById('nomColor');
  const nomHeight = document.getElementById('nomHeight');
  const nomWidth = document.getElementById('nomWidth');
  const nomAngle = document.getElementById('nomAngle');
  const nomAngleOut = document.getElementById('nomAngleOut');
  const nomPosBtn = document.getElementById('nomPosBtn');
  const nomCenterBtn = document.getElementById('nomCenterBtn');
  const nomLockBtn = document.getElementById('nomLockBtn');
  const nomLayerBtn = document.getElementById('nomLayerBtn');
  const nomsModeEl = document.getElementById('nomsMode');
  const nomAddInput = document.getElementById('nomAddInput');
  const nomAddBtn = document.getElementById('nomAddBtn');
  const nomListEl = document.getElementById('nomList');
  const numText = document.getElementById('numText');
  const numFontEl = document.getElementById('numFont');
  const numColorEl = document.getElementById('numColor');
  const numHeight = document.getElementById('numHeight');
  const numWidth = document.getElementById('numWidth');
  const numAngle = document.getElementById('numAngle');
  const numAngleOut = document.getElementById('numAngleOut');
  const numPosBtn = document.getElementById('numPosBtn');
  const numCenterBtn = document.getElementById('numCenterBtn');
  const numLockBtn = document.getElementById('numLockBtn');
  const numLayerBtn = document.getElementById('numLayerBtn');
  const posPicker = document.getElementById('kitPosPicker');
  const posClose = document.getElementById('kitPosClose');
  const posTitle = document.getElementById('kitPosTitle');
  const posGrid = document.getElementById('kitPosGrid');
  const unitPriceEl = document.getElementById('kitUnitPrice');
  const infoBtn = document.getElementById('kitInfoBtn');
  const saveBtn = document.getElementById('kitSaveBtn');
  const namesBtn = document.getElementById('kitNamesBtn');
  const finishBtn = document.getElementById('kitFinishBtn');
  const logoInput = document.getElementById('logoInput');
  const logoPreview = document.getElementById('logoPreview');
  const logoPreviewImg = document.getElementById('logoPreviewImg');
  const logoRemove = document.getElementById('logoRemove');
  const itemsEl = document.getElementById('kitItems');
  const resultEl = document.getElementById('kitResult');
  const submitBtn = document.getElementById('kitSubmit');
  const preview3dEl = document.getElementById('kit3d');
  const viewButtons = document.querySelectorAll('.kit-view-btn');
  const controls3d = document.getElementById('kit3dControls');
  const promptInput = document.getElementById('kitPromptInput');
  const aiBtn = document.getElementById('kitAiBtn');
  const aiRemove = document.getElementById('kitAiRemove');
  const aiStatus = document.getElementById('kitAiStatus');
  const patroFiltersEl = document.getElementById('patroFilters');
  const degradatGrid = document.getElementById('degradatGrid');
  const patroCountEl = document.getElementById('patroCount');
  const railBtns = document.querySelectorAll('.kit-rail-btn');
  const undoBtn = document.getElementById('kitUndo');
  const redoBtn = document.getElementById('kitRedo');
  const previewCard = document.getElementById('kitPreviewCard');
  const workbenchMain = document.querySelector('.kit-workbench-main');
  const kitModal = document.getElementById('kitModal');
  const modalStage = document.getElementById('kitModalStage');
  const modalPanel = document.getElementById('kitModalPanel');
  const modalBody = document.querySelector('.kit-modal-body');
  const kitGallery = document.getElementById('kitGallery');
  const modalTitle = document.getElementById('kitModalTitle');
  const modalClose = document.getElementById('kitModalClose');
  const kitSections = document.getElementById('kitSections');
  const kitApp = document.querySelector('.kit-app');
  const railEl = document.querySelector('.kit-rail');
  const modalRail = document.getElementById('kitModalRail');
  const RAIL_TITLES = { disseny: 'Disseny general', color: 'Colors', patro: 'Patrons', degradat: 'Degradats', numero: 'Número', nom: 'Nom', text: 'Text', logotip: 'Logotip' };
  let activeTab = null;
  let patroFilter = 'tots';
  let historyUndo = [];
  let historyRedo = [];
  let historySnap = null;
  let historyLock = false;

  function esc(value) {
    return String(value).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  }

  function fmt(cents) {
    return `${(cents / 100).toFixed(2).replace('.', ',')} €`;
  }

  function zoneColorFor(s, zone, fallback) {
    if (s && Array.isArray(s.colors) && s.zones) {
      const index = s.zones[zone];
      if (Number.isInteger(index) && s.colors[index]) return s.colors[index];
    }
    return fallback || (s && s.primari) || '#ffffff';
  }

  function shapeFor(tipus) {
    if (tipus === 'socks' || tipus === 'socks_custom') return SHAPES.socks;
    return SHAPES[tipus] || SHAPES.shirt;
  }

  function buildSvg(tipus, s, side, logo, estampat, prefix = 'kv', highlight = null) {
    const shape = shapeFor(tipus);
    const font = 'Arial, Helvetica, sans-serif';
    const frontC = zoneColorFor(s, 'front', s.primari);
    const backC = zoneColorFor(s, 'back', s.primari);
    const sleeveC = zoneColorFor(s, 'sleeves', s.primari);
    const collarC = zoneColorFor(s, 'collar', s.secundari);
    const cuffC = zoneColorFor(s, 'cuffs', s.secundari);
    const textC = zoneColorFor(s, 'text', s.text);
    const e1 = zoneColorFor(s, 'element1', s.secundari);
    const e2 = zoneColorFor(s, 'element2', s.secundari);
    const baseC = side === 'back' ? backC : frontC;
    const clipId = `${prefix}Clip`;
    const degradatId = `${prefix}Degradat`;
    const estampatId = `${prefix}Estampat`;
    let overlay = '';
    let trim = '';
    let decor = '';
    let patternDef = '';
    let defsExtra = '';
    let estampatLayer = '';
    let underDecor = '';

    function decorText(str, cfg, posMap, refHeight) {
      if (!str) return '';
      const map = posMap || {};
      const c = cfg || {};
      const pos = map[c.pos] || map[Object.keys(map)[0]];
      if (!pos) return '';
      if (pos.side !== 'both' && pos.side !== side) return '';
      const font = FONTS[c.font] || FONTS.f1;
      const heightCm = Number(c.height) > 0 ? Number(c.height) : refHeight;
      const widthCm = Number(c.width) > 0 ? Number(c.width) : 30;
      let size = heightCm * PX_PER_CM * (pos.factor || 1);
      const maxW = Math.max(18, widthCm * PX_PER_CM * (pos.maxFactor || 1));
      if (size > maxW * 1.8) size = maxW * 1.8;
      const est = str.length * size * 0.62;
      const fit = est > maxW ? ` textLength="${maxW.toFixed(1)}" lengthAdjust="spacingAndGlyphs"` : '';
      const rot = (Number(c.angle) || 0) + (pos.rot || 0);
      return `<text x="${pos.x}" y="${pos.y}" text-anchor="middle" font-family="${font.css}" font-weight="${font.weight}" font-size="${size.toFixed(1)}" fill="${textC}"${fit} transform="rotate(${rot} ${pos.x} ${pos.y})">${esc(str)}</text>`;
    }

    if (estampat && estampat.dataUrl) {
      patternDef = `<pattern id="${estampatId}" patternUnits="userSpaceOnUse" width="420" height="420"><image href="${estampat.dataUrl}" width="420" height="420" preserveAspectRatio="xMidYMid slice"/></pattern>`;
      estampatLayer = `<rect x="0" y="0" width="400" height="420" fill="url(#${estampatId})"/>`;
    }

    if (tipus === 'shirt') {
      // El patró només va al davant: el darrere queda per a nom, dorsal i logotip.
      if (side === 'front') {
        const patroSvg = svgPattern(s.patro, e1, e2, 400, 420, prefix);
        defsExtra += patroSvg.defs;
        overlay += patroSvg.body;
      } else {
        estampatLayer = '';
      }
      /*
      if (s.patro === 'franges') {
        for (let x = 92; x < 340; x += 48) overlay += `<rect x="${x}" y="0" width="24" height="420" fill="${e1}"/>`;
      } else if (s.patro === 'ratlles') {
        for (let y = 112; y < 400; y += 52) overlay += `<rect x="0" y="${y}" width="400" height="24" fill="${e1}"/>`;
      } else if (s.patro === 'banda') {
        overlay += `<polygon points="60,420 250,0 320,0 130,420" fill="${e1}"/><line x1="60" y1="420" x2="250" y2="0" stroke="${e2}" stroke-width="6"/><line x1="130" y1="420" x2="320" y2="0" stroke="${e2}" stroke-width="6"/>`;
      } else if (s.patro === 'meitats') {
        overlay += `<rect x="200" y="0" width="200" height="420" fill="${e1}"/>`;
      } else if (s.patro === 'centre') {
        overlay += `<rect x="166" y="0" width="8" height="420" fill="${e2}"/><rect x="226" y="0" width="8" height="420" fill="${e2}"/><rect x="174" y="0" width="52" height="420" fill="${e1}"/>`;
      } else if (s.patro === 'diagonal') {
        let lines = '';
        for (let c = -420; c <= 820; c += 40) lines += `<line x1="${c}" y1="420" x2="${c + 420}" y2="0"/>`;
        overlay += `<g stroke="${e1}" stroke-width="5">${lines}</g>`;
      } else if (s.patro === 'sash') {
        overlay += `<polygon points="521,-63 473,-111 -121,483 -73,531" fill="${e1}"/>`;
        overlay += `<line x1="521" y1="-63" x2="-73" y2="531" stroke="${e2}" stroke-width="6"/><line x1="473" y1="-111" x2="-121" y2="483" stroke="${e2}" stroke-width="6"/>`;
      } else if (s.patro === 'degradat') {
        defsExtra += `<linearGradient id="${degradatId}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${e1}" stop-opacity="0.95"/><stop offset="0.35" stop-color="${e1}" stop-opacity="0"/><stop offset="0.65" stop-color="${e1}" stop-opacity="0"/><stop offset="1" stop-color="${e1}" stop-opacity="0.95"/></linearGradient>`;
        overlay += `<rect x="0" y="0" width="400" height="420" fill="url(#${degradatId})"/>`;
      } else if (s.patro === 'panells') {
        overlay += `<rect x="112" y="0" width="34" height="420" fill="${e1}"/><rect x="254" y="0" width="34" height="420" fill="${e1}"/><rect x="146" y="0" width="7" height="420" fill="${e2}"/><rect x="247" y="0" width="7" height="420" fill="${e2}"/>`;
      } else if (s.patro === 'banda-diagonal') {
        defsExtra += `<clipPath id="${prefix}Band"><rect x="0" y="138" width="400" height="74"/></clipPath>`;
        let lines = '';
        for (let c = -80; c <= 480; c += 26) lines += `<line x1="${c}" y1="212" x2="${c + 74}" y2="138"/>`;
        overlay += `<rect x="0" y="138" width="400" height="74" fill="${e2}"/><g clip-path="url(#${prefix}Band)" stroke="${e1}" stroke-width="6">${lines}</g>`;
      } else if (s.patro === 'diagonal-baix') {
        defsExtra += `<clipPath id="${prefix}Low"><rect x="0" y="250" width="400" height="170"/></clipPath>`;
        let lines = '';
        for (let c = -140; c <= 520; c += 34) lines += `<line x1="${c}" y1="420" x2="${c + 170}" y2="250"/>`;
        overlay += `<g clip-path="url(#${prefix}Low)" stroke="${e1}" stroke-width="5">${lines}</g>`;
      } else if (s.patro === 'tall-diagonal') {
        defsExtra += `<linearGradient id="${prefix}Tall" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${e2}" stop-opacity="0.95"/><stop offset="0.65" stop-color="${e2}" stop-opacity="0.75"/><stop offset="1" stop-color="${e2}" stop-opacity="0"/></linearGradient>`;
        overlay += `<polygon points="400,0 400,250 150,420 70,420" fill="url(#${prefix}Tall)"/>`;
      } else if (s.patro === 'degradat-central') {
        defsExtra += `<linearGradient id="${prefix}DegC" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${e2}" stop-opacity="0"/><stop offset="0.5" stop-color="${e2}" stop-opacity="0.95"/><stop offset="1" stop-color="${e2}" stop-opacity="0"/></linearGradient>`;
        overlay += `<rect x="0" y="0" width="400" height="420" fill="url(#${prefix}DegC)"/>`;
      } else if (s.patro === 'ratlles-primes') {
        let thin = '';
        let thick = '';
        for (let x = 88; x <= 320; x += 14) thin += `<line x1="${x}" y1="0" x2="${x}" y2="420"/>`;
        for (let x = 98; x <= 310; x += 56) thick += `<line x1="${x}" y1="0" x2="${x}" y2="420"/>`;
        overlay += `<g stroke="${e2}" stroke-width="8">${thick}</g><g stroke="${e1}" stroke-width="2.5">${thin}</g>`;
      } else if (s.patro === 'banda-pit') {
        overlay += `<rect x="0" y="142" width="400" height="24" fill="${e2}"/><rect x="0" y="172" width="400" height="10" fill="${e1}"/><rect x="0" y="188" width="400" height="24" fill="${e2}"/>`;
      }

      */

      // Mànigues, coll esportiu amb interior clar, rivet i punys.
      const sleevesPaint = sleeveC;
      trim += `<polygon points="96,50 26,116 76,174 112,146 142,38" fill="${sleevesPaint}"/><polygon points="304,50 374,116 324,174 288,146 258,38" fill="${sleevesPaint}"/>`;
      trim += `<path d="M142 38 C154 68 176 84 200 84 C224 84 246 68 258 38 L250 34 C238 58 220 72 200 72 C180 72 162 58 150 34 Z" fill="#eef1f4"/>`;
      trim += `<path d="M140 38 C153 71 176 89 200 89 C224 89 247 71 260 38" fill="none" stroke="${collarC}" stroke-width="6" stroke-linecap="round"/>`;
      trim += `<path d="M34 110 L26 116 L76 174 L84 168 Z" fill="${cuffC}"/><path d="M366 110 L374 116 L324 174 L316 168 Z" fill="${cuffC}"/>`;
      if (side === 'front') {
        trim += `<rect x="193" y="86" width="14" height="66" fill="${frontC}" stroke="${collarC}" stroke-width="2.4" stroke-linejoin="round"/>`;
        trim += `<line x1="200" y1="89" x2="200" y2="149" stroke="${collarC}" stroke-width="1.6"/>`;
        if (s.equip.trim()) {
          decor += `<text x="200" y="132" text-anchor="middle" font-family="${font}" font-size="22" font-weight="800" letter-spacing="1.5" fill="${textC}">${esc(s.equip.trim().toUpperCase())}</text>`;
        }
        if (logo) {
          decor += `<image href="${logo.dataUrl}" x="118" y="150" width="52" height="52" preserveAspectRatio="xMidYMid meet"/>`;
        }
      }
      const nomCfg = s.nomCfg || {};
      const numCfg = s.numCfg || {};
      const nomSvg = decorText(String(s.nom || '').trim().toUpperCase(), nomCfg, NAME_POS, 3.3);
      const numSvg = decorText(String(s.dorsal || '').trim(), numCfg, NUM_POS, 18.9);
      if (nomCfg.layer === 'back') underDecor += nomSvg; else decor += nomSvg;
      if (numCfg.layer === 'back') underDecor += numSvg; else decor += numSvg;
    } else if (tipus === 'pants') {
      if (s.patro === 'franja') {
        overlay += `<rect x="94" y="0" width="16" height="420" fill="${e1}"/><rect x="290" y="0" width="16" height="420" fill="${e1}"/>`;
      } else if (s.patro === 'diagonal') {
        overlay += `<polygon points="88,400 168,400 128,60 88,60" fill="${e1}"/><polygon points="312,400 232,400 272,60 312,60" fill="${e1}"/>`;
      } else if (s.patro === 'meitats') {
        overlay += `<rect x="200" y="0" width="200" height="420" fill="${e1}"/>`;
      }
      trim += `<rect x="100" y="60" width="200" height="24" fill="${collarC}"/>`;
      const numCfg = s.numCfg || {};
      const numSvg = decorText(String(s.dorsal || '').trim(), numCfg, PANTS_NUM_POS, 10);
      if (numCfg.layer === 'back') underDecor += numSvg; else decor += numSvg;
    } else {
      if (s.patro === 'anelles') {
        overlay += `<rect x="0" y="58" width="400" height="20" fill="${e1}"/><rect x="0" y="92" width="400" height="14" fill="${e1}"/>`;
      } else if (s.patro === 'banda') {
        overlay += `<rect x="224" y="0" width="24" height="420" fill="${e1}"/>`;
      }
      trim += `<rect x="146" y="36" width="108" height="16" fill="${collarC}"/>`;
      if (tipus === 'socks_custom' && s.equip.trim()) {
        decor += `<text x="200" y="215" transform="rotate(-90 200 215)" text-anchor="middle" font-family="${font}" font-size="22" font-weight="800" letter-spacing="2" fill="${textC}">${esc(s.equip.trim().toUpperCase())}</text>`;
      }
    }

    const hlRect = highlight
      ? `<rect x="${highlight.x}" y="${highlight.y}" width="${highlight.w}" height="${highlight.h}" rx="2" fill="#2f3640" opacity="0.8"${highlight.rot ? ` transform="rotate(${highlight.rot} ${highlight.x + highlight.w / 2} ${highlight.y + highlight.h / 2})"` : ''}/>`
      : '';
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 420" role="img" aria-label="Vista prèvia de la peça"><defs>${patternDef}${defsExtra}<clipPath id="${clipId}"><path d="${shape}"/></clipPath></defs><path d="${shape}" fill="${baseC}" stroke="#0b2b2a" stroke-opacity="0.25" stroke-width="2"/><g clip-path="url(#${clipId})">${underDecor}${overlay}${estampatLayer}${trim}${hlRect}${decor}</g></svg>`;
  }

  function updatePreviewNote() {
    const product = PRODUCTS[activeKey];
    if (viewMode === '3d') {
      previewNote.textContent =
        product.tipus === 'shirt'
          ? 'Vista 3D: arrossega per girar-la 360°. El patró només és al davant; el darrere queda per al nom, el dorsal i el logotip.'
          : 'Vista 3D: arrossega per girar-la 360° i fes servir la roda per ampliar.';
      return;
    }
    if (product.tipus === 'shirt') {
      previewNote.textContent = activeSide === 'front' ? 'Vista davant: text del pit i logotip.' : 'Vista darrere: nom i dorsal.';
    } else if (product.tipus === 'pants') {
      previewNote.textContent = 'Vista davant dels pantalons amb el dorsal.';
    } else if (product.tipus === 'socks') {
      previewNote.textContent = 'Mitges llises: només colors i patró.';
    } else {
      previewNote.textContent = 'Mitges personalitzades: colors, patró i text.';
    }
  }

  function sync3D(immediateSide) {
    if (!viewer3d || viewMode !== '3d') return;
    clearTimeout(update3dTimer);
    const run = () => {
      if (!viewer3d || viewMode !== '3d') return;
      viewer3d.setDesign(
        PRODUCTS[activeKey].tipus,
        state[activeKey],
        logos[activeKey] || null,
        estampats[activeKey] || null
      );
      if (immediateSide) viewer3d.setSide(activeSide, true);
    };
    if (immediateSide) run();
    else update3dTimer = setTimeout(run, 80);
  }

  async function ensure3D() {
    if (viewer3d) return true;
    if (!viewer3dLoading) {
      viewer3dLoading = import('./kit3d.js')
        .then((mod) => {
          viewer3d = mod.createKit3D(preview3dEl);
          return Boolean(viewer3d);
        })
        .catch(() => false);
    }
    const ok = await viewer3dLoading;
    if (!ok) viewer3dLoading = null;
    return ok;
  }

  async function setViewMode(mode) {
    if (mode === viewMode) return;
    if (mode === '3d') {
      const ok = await ensure3D();
      if (!ok) {
        previewNote.textContent = 'La vista 3D no està disponible en aquest navegador.';
        return;
      }
    }
    viewMode = mode;
    previewEl.hidden = mode !== '2d';
    preview3dEl.hidden = mode !== '3d';
    viewButtons.forEach((btn) => {
      const active = btn.dataset.view === mode;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
    controls3d.hidden = mode !== '3d';
    if (mode === '3d') {
      viewer3d.resize();
      sync3D(true);
    }
    updatePreviewNote();
  }

  function renderPreview() {
    const product = PRODUCTS[activeKey];
    previewEl.innerHTML = buildSvg(
      product.tipus,
      state[activeKey],
      activeSide,
      logos[activeKey] || null,
      estampats[activeKey] || null
    );
    sideToggle.hidden = product.tipus !== 'shirt';
    updatePreviewNote();
    sync3D(false);
    recordHistory();
  }

  function setAiMessage(text, type) {
    aiStatus.hidden = !text;
    aiStatus.textContent = text || '';
    aiStatus.className = `field-hint kit-ai-status${type === 'error' ? ' is-error' : type === 'ok' ? ' is-ok' : ''}`;
  }

  function syncAiControls() {
    aiRemove.hidden = !estampats[activeKey];
  }

  // Redueix la imatge generada perquè la comanda no superi el límit d'enviament.
  async function shrinkImage(dataUrl, max) {
    const img = new Image();
    await new Promise((resolve, reject) => {
      img.onload = resolve;
      img.onerror = reject;
      img.src = dataUrl;
    });
    const scale = Math.min(1, max / Math.max(img.width || max, img.height || max));
    const width = Math.max(1, Math.round(img.width * scale));
    const height = Math.max(1, Math.round(img.height * scale));
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, width, height);
    ctx.drawImage(img, 0, 0, width, height);
    return canvas.toDataURL('image/jpeg', 0.9);
  }

  function computeSummary() {
    const lines = [];
    let subtotal = 0;
    Object.keys(PRODUCTS).forEach((key) => {
      const product = PRODUCTS[key];
      const qty = state[key].quantitat | 0;
      if (qty > 0) {
        const importCents = product.preu * qty;
        subtotal += importCents;
        lines.push({ key, nom: product.nom, quantitat: qty, preuUnitatCents: product.preu, importCents });
      }
    });
    const iva = Math.round(subtotal * 0.21);
    const ambIva = subtotal + iva;
    const gestio = Math.round(ambIva * 0.15);
    return { lines, subtotal, iva, gestio, total: ambIva + gestio };
  }

  function updateSummary() {
    const summary = computeSummary();
    if (summary.lines.length === 0) {
      itemsEl.innerHTML = '<p class="kit-empty">Encara no hi ha unitats afegides.</p>';
    } else {
      itemsEl.innerHTML = summary.lines
        .map((line) => `<div class="kit-item-line"><span>${esc(line.nom)} × ${line.quantitat} <small>(${fmt(line.preuUnitatCents)}/u.)</small></span><span>${fmt(line.importCents)}</span></div>`)
        .join('');
    }
    document.getElementById('sumSubtotal').textContent = fmt(summary.subtotal);
    document.getElementById('sumIva').textContent = fmt(summary.iva);
    document.getElementById('sumGestio').textContent = fmt(summary.gestio);
    document.getElementById('sumTotal').textContent = fmt(summary.total);
    unitPriceEl.textContent = fmt(PRODUCTS[activeKey].preu);

    document.querySelectorAll('.kit-tab').forEach((tab) => {
      const key = tab.dataset.product;
      const product = PRODUCTS[key];
      const qty = state[key].quantitat | 0;
      tab.textContent = qty > 0 ? `${product.nom} (${qty} u.) · ${fmt(product.preu)}` : `${product.nom} · ${fmt(product.preu)}`;
    });
  }

  function updateVisibility() {
    const tipus = PRODUCTS[activeKey].tipus;
    document.querySelectorAll('#kitSections [data-show], #kitModalPanel [data-show]').forEach((el) => {
      el.hidden = !el.dataset.show.split(' ').includes(tipus);
    });
  }

  function railAvailable(tab, tipus) {
    const btn = document.querySelector(`.kit-rail-btn[data-kit-tab="${tab}"]`);
    if (!btn) return false;
    return (btn.dataset.show || '').split(' ').includes(tipus);
  }

  function updateRail() {
    const tipus = PRODUCTS[activeKey].tipus;
    railBtns.forEach((btn) => {
      const ok = railAvailable(btn.dataset.kitTab, tipus);
      btn.disabled = !ok;
      btn.title = ok ? (RAIL_TITLES[btn.dataset.kitTab] || '') : `No disponible per a ${PRODUCTS[activeKey].nom.toLowerCase()}`;
    });
    if (activeTab && !railAvailable(activeTab, tipus)) closePanel(false);
  }

  // Ordre del modal en Disseny: menú | galeria de fotos | mock-up 3D.
  function syncDissenyLayout() {
    const on = activeTab === 'disseny' && PRODUCTS[activeKey].tipus === 'shirt';
    modalBody.classList.toggle('is-disseny', on);
    if (on) {
      modalBody.insertBefore(modalPanel, modalStage);
    } else {
      modalBody.insertBefore(modalStage, modalPanel);
    }
  }

  function openPanel(tab) {
    if (!railAvailable(tab, PRODUCTS[activeKey].tipus)) return;
    closePanel(false);
    activeTab = tab;
    modalTitle.textContent = RAIL_TITLES[tab] || '';
    modalRail.appendChild(railEl);
    modalStage.appendChild(previewCard);
    const sec = kitSections.querySelector(`[data-section="${tab}"]`);
    if (sec) modalPanel.appendChild(sec);
    syncDissenyLayout();
    kitModal.hidden = false;
    railBtns.forEach((btn) => {
      const on = btn.dataset.kitTab === tab;
      btn.classList.toggle('is-active', on);
      btn.setAttribute('aria-pressed', String(on));
    });
    if (viewer3d && viewMode === '3d') requestAnimationFrame(() => viewer3d.resize());
  }

  function closePanel(restoreFocus = true) {
    if (!activeTab) return;
    const prev = activeTab;
    activeTab = null;
    const sec = modalPanel.querySelector('[data-section]');
    if (sec) kitSections.appendChild(sec);
    workbenchMain.appendChild(previewCard);
    kitApp.insertBefore(railEl, kitApp.firstChild);
    modalBody.insertBefore(modalStage, modalPanel);
    modalBody.classList.remove('is-disseny');
    kitModal.hidden = true;
    railBtns.forEach((btn) => {
      btn.classList.remove('is-active');
      btn.setAttribute('aria-pressed', 'false');
      if (restoreFocus && btn.dataset.kitTab === prev) btn.focus();
    });
    if (viewer3d && viewMode === '3d') requestAnimationFrame(() => viewer3d.resize());
  }

  function syncHistoryButtons() {
    undoBtn.disabled = historyUndo.length === 0;
    redoBtn.disabled = historyRedo.length === 0;
  }

  function recordHistory() {
    if (historyLock) return;
    const snap = JSON.stringify(state);
    if (historySnap === null) {
      historySnap = snap;
      syncHistoryButtons();
      return;
    }
    if (snap === historySnap) return;
    historyUndo.push(historySnap);
    if (historyUndo.length > 40) historyUndo.shift();
    historyRedo = [];
    historySnap = snap;
    syncHistoryButtons();
  }

  function applyHistory(snap) {
    historyLock = true;
    const data = JSON.parse(snap);
    Object.keys(PRODUCTS).forEach((key) => { state[key] = data[key]; });
    historySnap = snap;
    syncPanel();
    renderPreview();
    updateSummary();
    historyLock = false;
    syncHistoryButtons();
  }

  function undo() {
    if (!historyUndo.length) return;
    const current = JSON.stringify(state);
    const prev = historyUndo.pop();
    historyRedo.push(current);
    applyHistory(prev);
  }

  function redo() {
    if (!historyRedo.length) return;
    const current = JSON.stringify(state);
    const next = historyRedo.pop();
    historyUndo.push(current);
    applyHistory(next);
  }

  function syncLogoPreview() {
    const logo = logos[activeKey];
    if (logo) {
      logoPreviewImg.src = logo.dataUrl;
      logoPreview.hidden = false;
    } else {
      logoPreview.hidden = true;
      logoPreviewImg.removeAttribute('src');
      logoInput.value = '';
    }
  }

  function syncPanel() {
    const product = PRODUCTS[activeKey];
    const s = state[activeKey];
    const patterns = PATTERNS[product.tipus] || PATTERNS.socks;

    syncColorSlots(s);
    renderZones(product.tipus, s);

    if (!patterns.some(([value]) => value === s.patro)) s.patro = patterns[0][0];
    if (product.tipus === 'shirt') {
      const list = patroFilter === 'tots' ? SHIRT_PATTERNS : SHIRT_PATTERNS.filter((p) => p.group === patroFilter);
      buildPatternGrid(patroGrid, list.map((p) => [p.id, p.label]), s, 'shirt', 'pt');
      buildPatternGrid(degradatGrid, SHIRT_PATTERNS.filter((p) => p.group === 'degradats').map((p) => [p.id, p.label]), s, 'shirt', 'dg');
      renderPatroFilters();
      patroCountEl.textContent = String(SHIRT_PATTERNS.length);
    } else {
      buildPatternGrid(patroGrid, patterns, s, product.tipus, 'pt');
      degradatGrid.innerHTML = '';
    }

    equipInput.value = s.equip;
    mitgesTextInput.value = s.equip;
    syncCustomControls();
    qtyInput.value = s.quantitat;
    qtyLabel.textContent = `Unitats de ${product.nom.toLowerCase()}`;

    document.querySelectorAll('.kit-tab').forEach((tab) => {
      const isActive = tab.dataset.product === activeKey;
      tab.classList.toggle('is-active', isActive);
      tab.setAttribute('aria-selected', String(isActive));
    });

    updateVisibility();
    updateRail();
    syncDissenyLayout();
    syncGallery(s);
    syncLogoPreview();
    syncAiControls();
  }

  function buildColorSlots() {
    colorSlotsEl.innerHTML = [0, 1, 2, 3].map((slot) => `
      <div class="kit-color-block">
        <span class="kit-label">Color ${slot + 1}</span>
        <div class="swatches" data-slot-swatches="${slot}"></div>
      </div>`).join('');
    [0, 1, 2, 3].forEach((slot) => {
      const container = colorSlotsEl.querySelector(`[data-slot-swatches="${slot}"]`);
      PALETTE.forEach((color) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'swatch';
        btn.style.background = color;
        btn.dataset.color = color;
        btn.setAttribute('aria-label', `Color ${slot + 1}: ${color}`);
        btn.addEventListener('click', () => {
          state[activeKey].colors[slot] = color;
          state[activeKey].disseny = null;
          syncPanel();
          renderPreview();
        });
        container.appendChild(btn);
      });
    });
  }

  function syncColorSlots(s) {
    colorSlotsEl.querySelectorAll('[data-slot-swatches]').forEach((container) => {
      const slot = Number(container.dataset.slotSwatches);
      const current = s.colors[slot];
      container.querySelectorAll('.swatch').forEach((btn) => {
        btn.classList.toggle('is-active', btn.dataset.color === current);
      });
    });
  }

  function renderZones(tipus, s) {
    const defs = ZONE_DEFS[tipus === 'shirt' ? 'shirt' : tipus === 'pants' ? 'pants' : 'socks'];
    zonesEl.innerHTML = defs.map(([zone, label]) => {
      const current = Number.isInteger(s.zones[zone]) ? s.zones[zone] : 0;
      const slots = s.colors.map((color, slot) => `<button type="button" class="zone-slot${slot === current ? ' is-active' : ''}" data-zone="${zone}" data-slot="${slot}" style="background:${color}" aria-label="${label}: Color ${slot + 1}" aria-pressed="${slot === current}" title="Color ${slot + 1}"></button>`).join('');
      return `<div class="kit-zone-row"><span class="kit-zone-label">${label}</span><div class="zone-slots">${slots}</div></div>`;
    }).join('');
    zonesEl.querySelectorAll('.zone-slot').forEach((btn) => {
      btn.addEventListener('click', () => {
        state[activeKey].zones[btn.dataset.zone] = Number(btn.dataset.slot);
        state[activeKey].disseny = null;
        syncPanel();
        renderPreview();
      });
    });
  }

  function renderPatroFilters() {
    patroFiltersEl.innerHTML = SHIRT_GROUPS.map(([key, label]) => `<button type="button" class="kit-filter${key === patroFilter ? ' is-active' : ''}" data-group="${key}" aria-pressed="${key === patroFilter}">${label}</button>`).join('');
    patroFiltersEl.querySelectorAll('.kit-filter').forEach((btn) => {
      btn.addEventListener('click', () => {
        patroFilter = btn.dataset.group;
        syncPanel();
      });
    });
  }

  function buildPatternGrid(container, patterns, s, tipus, prefix = 'pt') {
    const thumbState = { ...s, equip: '', nom: '', dorsal: '' };
    container.innerHTML = patterns.map(([value, label], index) => {
      const active = value === s.patro;
      const thumb = buildSvg(tipus, { ...thumbState, patro: value }, 'front', null, null, `${prefix}${index}`);
      return `<button type="button" class="kit-pattern${active ? ' is-active' : ''}" data-pattern="${value}" role="radio" aria-checked="${active}" aria-label="${label}" title="${label}"><span class="kit-pattern-thumb">${thumb}</span><span class="kit-pattern-name">${label}</span></button>`;
    }).join('');
    container.querySelectorAll('.kit-pattern').forEach((btn) => {
      btn.addEventListener('click', () => {
        state[activeKey].patro = btn.dataset.pattern;
        state[activeKey].disseny = null;
        syncPanel();
        renderPreview();
      });
    });
  }

  // 13 fulls de 6 fotos (2 columnes x 3 files) = 78 models de samarreta.
  // Cada model defineix el patró i els colors segons la foto corresponent.
  // Slots: b = blau, n = blau marí, w = blanc, r = vermell.
  const MODEL_SHEETS = 13;
  const MODEL_COLORS = ['#1f4fe0', '#12295e', '#ffffff', '#d62828'];
  const SLOT = { b: 0, n: 1, w: 2, r: 3 };
  // [patró, color davant, color mànigues, element 1, element 2]
  const MODEL_DESIGNS = [
    ['panells', 'b', 'b', 'w', 'w'], ['ratlles-gruixudes', 'b', 'b', 'n', 'n'], ['quadrants', 'b', 'b', 'n', 'b'], ['ratlles-pit', 'b', 'b', 'n', 'w'], ['escacs-grans', 'b', 'b', 'n', 'n'], ['diagonal-baix', 'b', 'b', 'n', 'n'],
    ['blocs-dreta', 'b', 'b', 'w', 'r'], ['ratlles-amplies', 'b', 'b', 'w', 'n'], ['panells', 'n', 'b', 'b', 'n'], ['bandes-gruixudes', 'b', 'b', 'w', 'w'], ['chevron', 'b', 'b', 'w', 'n'], ['diagonal-gruixada', 'b', 'b', 'n', 'n'],
    ['ratlles-fines', 'b', 'b', 'w', 'w'], ['tall-diagonal', 'b', 'b', 'n', 'n'], ['diagonal-gruixada', 'b', 'b', 'n', 'n'], ['esquerra-diagonal', 'b', 'n', 'n', 'w'], ['franges-gruixudes', 'b', 'b', 'w', 'w'], ['centre', 'b', 'b', 'w', 'n'],
    ['centre', 'b', 'b', 'n', 'w'], ['creu', 'b', 'b', 'w', 'w'], ['banda-creuada', 'b', 'b', 'w', 'n'], ['franges-cinc', 'b', 'b', 'n', 'n'], ['banda-espatlla', 'b', 'n', 'w', 'n'], ['banda-pit', 'b', 'b', 'w', 'n'],
    ['banda-espatlla', 'b', 'n', 'w', 'n'], ['yoke-banda', 'b', 'n', 'n', 'w'], ['degradat-central', 'b', 'n', 'n', 'n'], ['centre-trams', 'b', 'b', 'w', 'n'], ['banda-vertical-doble', 'b', 'b', 'w', 'w'], ['mitja-inferior', 'b', 'b', 'n', 'n'],
    ['yoke-chevron', 'b', 'n', 'n', 'w'], ['centre', 'b', 'n', 'w', 'n'], ['bandes-gruixudes', 'b', 'b', 'w', 'n'], ['banda-vertical', 'b', 'b', 'w', 'w'], ['yoke-chevron', 'b', 'b', 'n', 'w'], ['yoke-chevron', 'b', 'n', 'n', 'w'],
    ['banda-vertical', 'b', 'n', 'w', 'n'], ['banda', 'b', 'n', 'n', 'w'], ['llis', 'b', 'n', 'w', 'w'], ['banda-vertical', 'b', 'n', 'w', 'b'], ['espatlla', 'b', 'n', 'n', 'n'], ['panells', 'b', 'n', 'w', 'n'],
    ['panells', 'b', 'n', 'w', 'n'], ['pin-stripes', 'b', 'n', 'n', 'n'], ['ratlles-amplies', 'w', 'w', 'b', 'b'], ['esquitxos', 'b', 'n', 'n', 'n'], ['esquitxos', 'b', 'b', 'n', 'n'], ['bandes-horitzontals', 'b', 'b', 'n', 'n'],
    ['degradat-inferior', 'b', 'n', 'n', 'n'], ['piping-espatlla', 'b', 'n', 'w', 'w'], ['espatlla', 'b', 'n', 'n', 'w'], ['pit', 'b', 'n', 'w', 'w'], ['banda-espatlla-esq', 'b', 'n', 'w', 'n'], ['mitja-esquerra', 'b', 'n', 'n', 'n'],
    ['ratlles-amplies', 'b', 'n', 'n', 'n'], ['franges-amplies', 'b', 'n', 'w', 'n'], ['yoke-banda', 'b', 'n', 'n', 'w'], ['yoke-blanc', 'b', 'n', 'n', 'w'], ['banda-inversa', 'b', 'n', 'w', 'n'], ['banda-inversa', 'b', 'n', 'w', 'w'],
    ['centre', 'b', 'n', 'n', 'w'], ['banda-vertical', 'b', 'n', 'w', 'w'], ['llis', 'b', 'n', 'w', 'w'], ['franges-fines', 'b', 'n', 'w', 'n'], ['llis', 'b', 'n', 'w', 'w'], ['llis', 'b', 'n', 'w', 'w'],
    ['franges-cinc', 'b', 'n', 'n', 'n'], ['ratlles-gruixudes', 'b', 'n', 'n', 'n'], ['degradat-central', 'b', 'b', 'n', 'n'], ['banda', 'b', 'n', 'w', 'w'], ['banda-pit', 'b', 'b', 'n', 'n'], ['franges-cinc', 'b', 'n', 'n', 'n'],
    ['centre', 'b', 'b', 'w', 'n'], ['banda-diagonal', 'b', 'b', 'w', 'n'], ['diagonal', 'b', 'b', 'w', 'n'], ['ratlles-baix-verticals', 'b', 'b', 'w', 'w'], ['esquitxos', 'b', 'b', 'n', 'n'], ['ratlles-gruixudes', 'b', 'b', 'n', 'n']
  ];

  function applyModelDesign(index) {
    const def = MODEL_DESIGNS[index];
    const s = state[activeKey];
    if (!def || PRODUCTS[activeKey].tipus !== 'shirt') return;
    const [patro, front, sleeves, e1, e2] = def;
    s.colors = MODEL_COLORS.slice();
    s.zones = {
      front: SLOT[front], back: SLOT[front], sleeves: SLOT[sleeves],
      collar: 1, cuffs: 1, text: 2, element1: SLOT[e1], element2: SLOT[e2]
    };
    s.patro = patro;
    s.disseny = index;
  }

  function buildGallery() {
    if (!kitGallery || kitGallery.childElementCount) return;
    const html = [];
    for (let i = 0; i < MODEL_SHEETS * 6; i += 1) {
      const sheet = Math.floor(i / 6) + 1;
      const cell = i % 6;
      const col = cell % 2;
      const row = Math.floor(cell / 2);
      const x = col * 100;
      const y = row * 50;
      html.push(`<button type="button" class="kit-photo" data-photo="${i}" role="radio" aria-checked="false" aria-label="Model de samarreta ${i + 1}" title="Model ${i + 1}" style="background-image:url('assets/images/samarretes%20${sheet}.jpg');background-position:${x}% ${y}%"></button>`);
    }
    kitGallery.innerHTML = html.join('');
    kitGallery.querySelectorAll('.kit-photo').forEach((btn) => {
      btn.addEventListener('click', () => {
        applyModelDesign(Number(btn.dataset.photo));
        activeSide = 'front';
        syncPanel();
        renderPreview();
        if (viewMode !== '3d') setViewMode('3d');
        else if (viewer3d) viewer3d.setSide('front', false);
      });
    });
  }

  function syncGallery(s) {
    if (!kitGallery) return;
    buildGallery();
    const activeIndex = Number.isInteger(s.disseny) ? s.disseny : -1;
    kitGallery.querySelectorAll('.kit-photo').forEach((btn) => {
      const on = btn.dataset.photo === String(activeIndex);
      btn.classList.toggle('is-active', on);
      btn.setAttribute('aria-checked', String(on));
    });
  }

  function buildSeg(el, onChange) {
    el.innerHTML = Object.keys(FONTS).map((key) => `<button type="button" class="kit-seg-btn" data-font="${key}">${FONTS[key].label}</button>`).join('');
    el.querySelectorAll('.kit-seg-btn').forEach((btn) => {
      btn.addEventListener('click', () => onChange(btn.dataset.font));
    });
  }

  function buildSlotRow(el, onPick) {
    el.innerHTML = [0, 1, 2, 3].map((slot) => `<button type="button" class="zone-slot" data-slot="${slot}" aria-label="Color ${slot + 1}" title="Color ${slot + 1}"></button>`).join('');
    el.querySelectorAll('.zone-slot').forEach((btn) => {
      btn.addEventListener('click', () => onPick(Number(btn.dataset.slot)));
    });
  }

  function syncSeg(el, current, locked) {
    el.querySelectorAll('.kit-seg-btn').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.font === current);
      btn.disabled = Boolean(locked);
    });
  }

  function syncSlotRow(el, s, locked) {
    const current = Number.isInteger(s.zones.text) ? s.zones.text : 0;
    el.querySelectorAll('.zone-slot').forEach((btn) => {
      const slot = Number(btn.dataset.slot);
      btn.style.background = s.colors[slot] || '#ffffff';
      btn.classList.toggle('is-active', slot === current);
      btn.setAttribute('aria-pressed', String(slot === current));
      btn.disabled = Boolean(locked);
    });
  }

  function numLabelsFor(tipus) {
    return tipus === 'pants' ? PANTS_NUM_LABELS : NUM_LABELS;
  }

  function renderNames() {
    const s = state[activeKey];
    nomsModeEl.querySelectorAll('button').forEach((btn) => {
      const active = btn.dataset.mode === s.nomsMode;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
    });
    nomAddInput.placeholder = s.nomsMode === 'initials' ? 'Afegeix unes inicials' : 'Afegeix un nom';
    if (!s.noms || !s.noms.length) {
      nomListEl.innerHTML = '<li class="kit-names-empty">Encara no hi ha noms afegits.</li>';
      return;
    }
    nomListEl.innerHTML = s.noms
      .map((nom, index) => `<li><span>${esc(nom)}</span><button type="button" data-remove="${index}" aria-label="Treure ${esc(nom)}">×</button></li>`)
      .join('');
    nomListEl.querySelectorAll('[data-remove]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state[activeKey].noms.splice(Number(btn.dataset.remove), 1);
        syncCustomControls();
      });
    });
  }

  function syncCustomControls() {
    const s = state[activeKey];
    const tipus = PRODUCTS[activeKey].tipus;
    if (s.nomCfg) {
      const cfg = s.nomCfg;
      const locked = Boolean(cfg.lock);
      if (document.activeElement !== nomText) nomText.value = s.nom;
      nomText.disabled = locked;
      syncSeg(nomFontEl, cfg.font, locked);
      syncSlotRow(nomColorEl, s, locked);
      nomHeight.value = cfg.height;
      nomWidth.value = cfg.width;
      nomHeight.disabled = locked;
      nomWidth.disabled = locked;
      nomAngle.value = cfg.angle;
      nomAngle.disabled = locked;
      nomAngleOut.textContent = `${cfg.angle}°`;
      nomPosBtn.disabled = locked;
      nomPosBtn.textContent = `${NAME_LABELS[cfg.pos] || 'Posicions estàndard'} ›`;
      nomLockBtn.setAttribute('aria-pressed', String(locked));
      nomLockBtn.textContent = locked ? 'Desbloquejar' : 'Bloquejar';
      const backLayer = cfg.layer === 'back';
      nomLayerBtn.setAttribute('aria-pressed', String(backLayer));
      nomLayerBtn.textContent = backLayer ? 'Portar davant' : 'Enviar darrere';
      renderNames();
    }
    if (s.numCfg) {
      const cfg = s.numCfg;
      const locked = Boolean(cfg.lock);
      if (document.activeElement !== numText) numText.value = s.dorsal;
      numText.disabled = locked;
      syncSeg(numFontEl, cfg.font, locked);
      syncSlotRow(numColorEl, s, locked);
      numHeight.value = cfg.height;
      numWidth.value = cfg.width;
      numHeight.disabled = locked;
      numWidth.disabled = locked;
      numAngle.value = cfg.angle;
      numAngle.disabled = locked;
      numAngleOut.textContent = `${cfg.angle}°`;
      numPosBtn.disabled = locked;
      numPosBtn.textContent = `${numLabelsFor(tipus)[cfg.pos] || 'Posicions estàndard'} ›`;
      numLockBtn.setAttribute('aria-pressed', String(locked));
      numLockBtn.textContent = locked ? 'Desbloquejar' : 'Bloquejar';
      const backLayer = cfg.layer === 'back';
      numLayerBtn.setAttribute('aria-pressed', String(backLayer));
      numLayerBtn.textContent = backLayer ? 'Portar davant' : 'Enviar darrere';
    }
  }

  function setActiveSide(side) {
    activeSide = side;
    document.querySelectorAll('.kit-side-btn').forEach((btn) => btn.classList.toggle('is-active', btn.dataset.side === side));
  }

  let pickerKind = null;

  function closePicker() {
    pickerKind = null;
    posPicker.hidden = true;
  }

  function openPicker(kind) {
    const s = state[activeKey];
    const tipus = PRODUCTS[activeKey].tipus;
    const isName = kind === 'name';
    const isPants = tipus === 'pants';
    pickerKind = kind;
    const order = isName ? NAME_ORDER : isPants ? PANTS_NUM_ORDER : NUM_ORDER;
    const labels = isName ? NAME_LABELS : numLabelsFor(tipus);
    const hlMap = isName ? HL_NAME : isPants ? HL_NUM_PANTS : HL_NUM;
    const cfg = isName ? s.nomCfg : s.numCfg;
    posTitle.textContent = isName ? 'Posicions del nom' : 'Posicions del número';
    posGrid.innerHTML = order.map((key, index) => {
      const hl = hlMap[key];
      const thumb = buildSvg(isPants ? 'pants' : 'shirt', PICKER_STATE, hl.side, null, null, `pk${index}`, hl.rect);
      const active = cfg && cfg.pos === key;
      return `<button type="button" class="kit-pos-card${active ? ' is-active' : ''}" data-pos="${key}" aria-pressed="${active}"><span class="kit-pos-thumb">${thumb}</span><span class="kit-pos-name">${labels[key]}</span></button>`;
    }).join('');
    posGrid.querySelectorAll('.kit-pos-card').forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.pos;
        const hl = hlMap[key];
        if (cfg) cfg.pos = key;
        closePicker();
        if (hl && hl.side !== 'both' && PRODUCTS[activeKey].tipus === 'shirt') setActiveSide(hl.side);
        syncPanel();
        renderPreview();
        if (viewer3d && viewMode === '3d') viewer3d.setSide(activeSide, false);
      });
    });
    posPicker.hidden = false;
  }

  let namesCycle = 0;

  function initCustomControls() {
    buildSeg(nomFontEl, (font) => {
      if (state[activeKey].nomCfg.lock) return;
      state[activeKey].nomCfg.font = font;
      syncPanel();
      renderPreview();
    });
    buildSeg(numFontEl, (font) => {
      if (state[activeKey].numCfg.lock) return;
      state[activeKey].numCfg.font = font;
      syncPanel();
      renderPreview();
    });
    buildSlotRow(nomColorEl, (slot) => {
      if (state[activeKey].nomCfg.lock) return;
      state[activeKey].zones.text = slot;
      syncPanel();
      renderPreview();
    });
    buildSlotRow(numColorEl, (slot) => {
      if (state[activeKey].numCfg.lock) return;
      state[activeKey].zones.text = slot;
      syncPanel();
      renderPreview();
    });

    nomText.addEventListener('input', () => {
      if (state[activeKey].nomCfg.lock) return;
      state[activeKey].nom = nomText.value;
      renderPreview();
    });

    numText.addEventListener('input', () => {
      if (state[activeKey].numCfg.lock) return;
      const digits = numText.value.replace(/\D/g, '').slice(0, 2);
      numText.value = digits;
      state[activeKey].dorsal = digits;
      renderPreview();
    });

    function bindProps(kind, els, refHeight) {
      const getCfg = () => (kind === 'name' ? state[activeKey].nomCfg : state[activeKey].numCfg);
      els.height.addEventListener('input', () => {
        const cfg = getCfg();
        if (!cfg || cfg.lock) return;
        const v = parseFloat(els.height.value);
        if (!Number.isNaN(v)) {
          cfg.height = Math.min(refHeight * 1.5, Math.max(1, v));
          renderPreview();
        }
      });
      els.height.addEventListener('change', () => syncCustomControls());
      els.width.addEventListener('input', () => {
        const cfg = getCfg();
        if (!cfg || cfg.lock) return;
        const v = parseFloat(els.width.value);
        if (!Number.isNaN(v)) {
          cfg.width = Math.min(30, Math.max(4, v));
          renderPreview();
        }
      });
      els.width.addEventListener('change', () => syncCustomControls());
      els.angle.addEventListener('input', () => {
        const cfg = getCfg();
        if (!cfg || cfg.lock) return;
        cfg.angle = Number(els.angle.value) || 0;
        els.out.textContent = `${cfg.angle}°`;
        renderPreview();
      });
      els.pos.addEventListener('click', () => {
        const cfg = getCfg();
        if (!cfg || cfg.lock) return;
        openPicker(kind);
      });
      els.center.addEventListener('click', () => {
        const cfg = getCfg();
        if (!cfg || cfg.lock) return;
        const tipus = PRODUCTS[activeKey].tipus;
        cfg.pos = kind === 'name' ? 'back-top' : tipus === 'pants' ? 'front-right' : 'back';
        cfg.angle = 0;
        closePicker();
        if (tipus === 'shirt') setActiveSide(cfg.pos === 'back-top' || cfg.pos === 'back-bottom' || cfg.pos === 'back' ? 'back' : 'front');
        syncPanel();
        renderPreview();
        if (viewer3d && viewMode === '3d') viewer3d.setSide(activeSide, false);
      });
      els.lock.addEventListener('click', () => {
        const cfg = getCfg();
        if (!cfg) return;
        cfg.lock = !cfg.lock;
        syncPanel();
      });
      els.layer.addEventListener('click', () => {
        const cfg = getCfg();
        if (!cfg || cfg.lock) return;
        cfg.layer = cfg.layer === 'back' ? 'front' : 'back';
        syncPanel();
        renderPreview();
      });
    }

    bindProps('name', { height: nomHeight, width: nomWidth, angle: nomAngle, out: nomAngleOut, pos: nomPosBtn, center: nomCenterBtn, lock: nomLockBtn, layer: nomLayerBtn }, 3.3);
    bindProps('num', { height: numHeight, width: numWidth, angle: numAngle, out: numAngleOut, pos: numPosBtn, center: numCenterBtn, lock: numLockBtn, layer: numLayerBtn }, 18.9);

    function addName() {
      const value = nomAddInput.value.trim();
      if (!value) return;
      const s = state[activeKey];
      if (!s.noms || s.noms.length >= 30) return;
      s.noms.push(s.nomsMode === 'initials' ? value.slice(0, 3).toUpperCase() : value);
      nomAddInput.value = '';
      syncCustomControls();
    }

    nomsModeEl.querySelectorAll('button').forEach((btn) => {
      btn.addEventListener('click', () => {
        state[activeKey].nomsMode = btn.dataset.mode;
        syncCustomControls();
      });
    });
    nomAddBtn.addEventListener('click', addName);
    nomAddInput.addEventListener('keydown', (event) => {
      if (event.key === 'Enter') {
        event.preventDefault();
        addName();
      }
    });

    posClose.addEventListener('click', closePicker);

    railBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const tab = btn.dataset.kitTab;
        if (activeTab === tab) closePanel(true);
        else openPanel(tab);
      });
    });
    modalClose.addEventListener('click', () => closePanel(true));
    kitModal.addEventListener('click', (event) => {
      if (event.target === kitModal) closePanel(true);
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        if (!posPicker.hidden) closePicker();
        else if (activeTab) closePanel(true);
      }
    });
    undoBtn.addEventListener('click', undo);
    redoBtn.addEventListener('click', redo);

    infoBtn.addEventListener('click', () => {
      const target = document.getElementById('kitContact');
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    finishBtn.addEventListener('click', () => {
      submitBtn.scrollIntoView({ behavior: 'smooth', block: 'center' });
      submitBtn.focus({ preventScroll: true });
    });
    saveBtn.addEventListener('click', async () => {
      const svgEl = previewEl.querySelector('svg');
      if (!svgEl) {
        previewNote.textContent = 'Canvia a «Vista il·lustrada» per desar la vista prèvia.';
        return;
      }
      try {
        const png = await svgToPng(svgEl);
        const link = document.createElement('a');
        link.href = png;
        link.download = `equipacio-${activeKey}.png`;
        document.body.appendChild(link);
        link.click();
        link.remove();
        previewNote.textContent = 'Vista prèvia desada com a imatge.';
      } catch (error) {
        previewNote.textContent = 'No s’ha pogut desar la vista prèvia.';
      }
    });
    namesBtn.addEventListener('click', () => {
      const s = state[activeKey];
      if (!s.noms || !s.noms.length) {
        previewNote.textContent = 'Afegeix noms al panell «Nom» per previsualitzar-los.';
        return;
      }
      if (PRODUCTS[activeKey].tipus !== 'shirt') {
        previewNote.textContent = 'La previsualització de noms és per a la samarreta.';
        return;
      }
      const next = s.noms[namesCycle % s.noms.length];
      namesCycle += 1;
      s.nom = next;
      syncPanel();
      renderPreview();
      previewNote.textContent = `Previsualització del nom: ${next}`;
    });
  }

  buildColorSlots();

  document.querySelectorAll('.kit-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      activeKey = tab.dataset.product;
      activeSide = 'front';
      closePicker();
      namesCycle = 0;
      document.querySelectorAll('.kit-side-btn').forEach((btn) => btn.classList.toggle('is-active', btn.dataset.side === 'front'));
      promptInput.value = estampats[activeKey] ? estampats[activeKey].prompt : '';
      setAiMessage('', 'info');
      syncPanel();
      renderPreview();
      updateSummary();
      sync3D(true);
    });
  });

  document.querySelectorAll('.kit-side-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeSide = btn.dataset.side;
      document.querySelectorAll('.kit-side-btn').forEach((other) => other.classList.toggle('is-active', other === btn));
      renderPreview();
      if (viewer3d && viewMode === '3d') viewer3d.setSide(activeSide, false);
    });
  });

  viewButtons.forEach((btn) => {
    btn.addEventListener('click', () => setViewMode(btn.dataset.view));
  });

  document.querySelectorAll('[data-action3d]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (!viewer3d) return;
      const action = btn.dataset.action3d;
      if (action === 'in') {
        viewer3d.zoomBy(0.85);
      } else if (action === 'out') {
        viewer3d.zoomBy(1.18);
      } else {
        activeSide = 'front';
        document.querySelectorAll('.kit-side-btn').forEach((side) => side.classList.toggle('is-active', side.dataset.side === 'front'));
        viewer3d.resetView();
        viewer3d.setSide('front', false);
      }
    });
  });

  aiBtn.addEventListener('click', async () => {
    const prompt = promptInput.value.trim();
    if (prompt.length < 3) {
      setAiMessage('Descriu breument el dibuix que vols generar.', 'error');
      return;
    }
    aiBtn.disabled = true;
    setAiMessage('Generant el disseny…', 'info');
    try {
      const response = await fetch('/api/generar-estampat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt })
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || !result.ok || !result.imatge) {
        setAiMessage(result.error || 'No s’ha pogut generar el disseny. Torna-ho a provar.', 'error');
        return;
      }
      let dataUrl = result.imatge;
      try {
        dataUrl = await shrinkImage(result.imatge, 768);
      } catch (error) {
        dataUrl = result.imatge;
      }
      estampats[activeKey] = { dataUrl, prompt };
      setAiMessage('Estampat aplicat a la peça activa.', 'ok');
      syncAiControls();
      renderPreview();
    } catch (error) {
      setAiMessage('Error de connexió amb el servidor.', 'error');
    } finally {
      aiBtn.disabled = false;
    }
  });

  aiRemove.addEventListener('click', () => {
    delete estampats[activeKey];
    setAiMessage('Estampat tret de la peça activa.', 'info');
    syncAiControls();
    renderPreview();
  });

  equipInput.addEventListener('input', () => {
    state[activeKey].equip = equipInput.value;
    if (activeKey === 'mitges_personalitzades') mitgesTextInput.value = equipInput.value;
    renderPreview();
  });

  mitgesTextInput.addEventListener('input', () => {
    state[activeKey].equip = mitgesTextInput.value;
    equipInput.value = mitgesTextInput.value;
    renderPreview();
  });

  qtyInput.addEventListener('input', () => {
    let qty = parseInt(qtyInput.value || '0', 10);
    if (Number.isNaN(qty) || qty < 0) qty = 0;
    if (qty > 2000) qty = 2000;
    state[activeKey].quantitat = qty;
    updateSummary();
  });

  logoInput.addEventListener('change', () => {
    const file = logoInput.files && logoInput.files[0];
    if (!file) return;
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
      alert('Format de logotip no admès. Fes servir PNG, JPG o WEBP.');
      logoInput.value = '';
      return;
    }
    if (file.size > 650 * 1024) {
      alert('El logotip és massa gran. El màxim és de 650 KB.');
      logoInput.value = '';
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result);
      logos[activeKey] = { nom: file.name, mime: file.type, dataUrl, base64: dataUrl.split(',')[1] || '' };
      syncLogoPreview();
      renderPreview();
    };
    reader.readAsDataURL(file);
  });

  logoRemove.addEventListener('click', () => {
    delete logos[activeKey];
    syncLogoPreview();
    renderPreview();
  });

  function svgToPng(svgEl) {
    return new Promise((resolve, reject) => {
      const clone = svgEl.cloneNode(true);
      clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
      const xml = new XMLSerializer().serializeToString(clone);
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = 800;
        canvas.height = 840;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/png'));
      };
      img.onerror = () => reject(new Error('No s’ha pogut generar la imatge prèvia.'));
      img.src = `data:image/svg+xml;base64,${btoa(unescape(encodeURIComponent(xml)))}`;
    });
  }

  function showResult(type, message) {
    resultEl.hidden = false;
    resultEl.className = `status-banner ${type === 'ok' ? 'status-active' : 'status-standby'}`;
    resultEl.textContent = message;
  }

  submitBtn.addEventListener('click', async () => {
    const nom = document.getElementById('kitName').value.trim();
    const email = document.getElementById('kitEmail').value.trim();
    const telefon = document.getElementById('kitPhone').value.trim();
    const notes = document.getElementById('kitNotes').value.trim();
    const consent = document.getElementById('kitConsent').checked;

    if (!nom || !email || !telefon) {
      showResult('error', 'Cal omplir el nom, el correu i el telèfon de contacte.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      showResult('error', 'El correu electrònic no és vàlid.');
      return;
    }
    if (!consent) {
      showResult('error', 'Cal acceptar el tractament de dades per enviar la comanda.');
      return;
    }
    const summary = computeSummary();
    if (summary.lines.length === 0) {
      showResult('error', 'La comanda no té cap unitat. Afegeix com a mínim un producte.');
      return;
    }

    submitBtn.disabled = true;
    try {
      let previa = null;
      const svgEl = previewEl.querySelector('svg');
      if (svgEl) {
        try {
          previa = await svgToPng(svgEl);
        } catch (err) {
          previa = null;
        }
      }

      const disseny = {};
      Object.keys(PRODUCTS).forEach((key) => {
        const s = state[key];
        disseny[key] = {
          colors: s.colors.slice(0, 4),
          zones: { ...s.zones },
          primari: zoneColorFor(s, 'front', ''),
          secundari: zoneColorFor(s, 'element1', ''),
          text: zoneColorFor(s, 'text', ''),
          patro: s.patro,
          textPit: s.equip,
          nom: s.nom,
          dorsal: s.dorsal,
          nomCfg: { ...s.nomCfg },
          numCfg: { ...s.numCfg },
          noms: s.noms ? s.noms.slice() : [],
          nomsMode: s.nomsMode || 'names',
          quantitat: s.quantitat
        };
      });

      const logosPayload = Object.keys(logos).map((producte) => ({ producte, data: logos[producte].dataUrl }));
      const estampatsPayload = Object.keys(estampats).map((producte) => ({
        producte,
        prompt: estampats[producte].prompt,
        data: estampats[producte].dataUrl
      }));
      const payload = {
        contacte: { nom, email, telefon, notes, consent },
        items: summary.lines.map((line) => ({ producte: line.key, quantitat: line.quantitat })),
        disseny,
        previa,
        logos: logosPayload,
        estampats: estampatsPayload
      };

      const response = await fetch('/api/equipacions-comanda', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const result = await response.json();

      if (response.ok && result.ok) {
        showResult('ok', `Comanda ${result.referencia} rebuda. Total: ${fmt(result.totals.totalCents)} (IVA i gestió inclosos). Et confirmarem la comanda per correu o telèfon.`);
      } else {
        showResult('error', result.error || 'No s’ha pogut enviar la comanda.');
      }
    } catch (error) {
      showResult('error', 'Error de connexió amb el servidor.');
    } finally {
      submitBtn.disabled = false;
    }
  });

  initCustomControls();
  syncPanel();
  renderPreview();
  updateSummary();
});
