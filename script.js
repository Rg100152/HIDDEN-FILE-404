// ============ HIDDEN FILE 404 — script.js ============

const STORAGE_KEY = 'hf404_v2';

const state = {
  manifest: [],
  levels: [],          // normalized level data
  current: 0,
  progress: { solved: [], current: 0, timerStart: Date.now() },
  sound: true,
  mode: 'uv',
  uvOn: true,
  bcOn: false,
  zoomOn: false,
  brightness: 100,
  contrast: 100,
  revealedHints: 0,
  timerStart: Date.now(),
  usingFallback: false,
};

const $ = (id) => document.getElementById(id);

// ---------- Fallback demo levels (10) ----------
function makeFallbackImage(label) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 400">
    <rect width="600" height="400" fill="#050a08"/>
    <rect x="40" y="40" width="520" height="320" fill="#0a1410" stroke="#1a3a28" stroke-width="2"/>
    <text x="300" y="180" font-family="monospace" font-size="22" fill="#00ff66" text-anchor="middle">${label}</text>
    <text x="300" y="220" font-family="monospace" font-size="12" fill="#6b7c74" text-anchor="middle">CLASSIFIED EVIDENCE</text>
    <circle cx="300" cy="280" r="40" fill="none" stroke="#00ff66" stroke-width="1" opacity="0.4"/>
  </svg>`;
  return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
}

const FALLBACK_LEVELS = [];
for (let i = 1; i <= 10; i++) {
  FALLBACK_LEVELS.push({
    id: `level-${String(i).padStart(2,'0')}`,
    title: `demo_level_${i}`,
    puzzle_type: i % 3 === 0 ? 'uv_light' : (i % 3 === 1 ? 'brightness_reveal' : 'zoom_clue'),
    answer: `CODE${i}`,
    hints: [`Hint 1 for level ${i}: look at the center.`, `Hint 2 for level ${i}: the answer is CODE${i}.`],
    main_image: null,
    _img: makeFallbackImage(`LEVEL ${i}`),
  });
}

// ---------- Init ----------
async function init() {
  loadProgress();
  state.timerStart = state.progress.timerStart || Date.now();
  state.progress.timerStart = state.timerStart;

  try {
    let res = await fetch('/api/levels');
    if (!res.ok) res = await fetch('levels/manifest.json');
    if (!res.ok) throw new Error('no manifest');
    const manifest = await res.json();
    state.manifest = manifest;
    state.usingFallback = false;
    // normalize levels by fetching configs lazily; store manifest entries
    state.levels = manifest.map((m, idx) => ({
      id: m.id,
      title: m.title,
      _index: idx,
    }));
  } catch (e) {
    console.warn('Using fallback levels:', e.message);
    state.usingFallback = true;
    state.manifest = FALLBACK_LEVELS.map((l, idx) => ({ id: l.id, title: l.title, _index: idx }));
    state.levels = state.manifest.map((m, idx) => ({ id: m.id, title: m.title, _index: idx }));
  }

  renderFileList();
  await loadLevel(state.progress.current || 0);
  startTimer();
  bindEvents();
  updateHintsLabel();
}

function loadProgress() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const p = JSON.parse(saved);
      state.progress = {
        solved: p.solved || [],
        current: p.current || 0,
        timerStart: p.timerStart || Date.now(),
      };
    } else {
      state.progress = { solved: [], current: 0, timerStart: Date.now() };
    }
  } catch (e) {
    state.progress = { solved: [], current: 0, timerStart: Date.now() };
  }
  state.solvedSet = new Set(state.progress.solved);
}

function saveProgress() {
  state.progress.solved = [...state.solvedSet];
  state.progress.current = state.current;
  state.progress.timerStart = state.timerStart;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state.progress));
}

function maxUnlocked() {
  let m = 0;
  const n = state.manifest.length;
  for (let i = 0; i < n; i++) {
    if (i === 0 || state.solvedSet.has(i - 1)) m = i;
    else break;
  }
  return m;
}

// ---------- Level loading ----------
async function fetchConfig(i) {
  if (state.usingFallback) {
    return FALLBACK_LEVELS[i];
  }
  const lvl = state.manifest[i];
  const base = `levels/${lvl.id}/`;
  try {
    let res = await fetch('/api/level/' + lvl.id);
    if (!res.ok) res = await fetch(base + 'config.json');
    if (!res.ok) throw new Error('config fail');
    const cfg = await res.json();
    cfg._base = base;
    cfg._img = base + (cfg.main_image ? cfg.main_image.split('/').pop() : 'clue-main.jpg');
    // main_image path from config is like levels/level-XX/clue-main.jpg -> use filename
    if (cfg.main_image) {
      const parts = cfg.main_image.split('/');
      cfg._img = base + parts[parts.length - 1];
    }
    return cfg;
  } catch (e) {
    return null;
  }
}

async function loadLevel(i) {
  if (i < 0 || i >= state.manifest.length) return;
  if (i > maxUnlocked()) return;
  state.current = i;
  state.revealedHints = 0;

  const lvl = state.manifest[i];
  const cfg = await fetchConfig(i);
  state.currentConfig = cfg || {};

  const title = (cfg && cfg.title) ? cfg.title : lvl.title;
  const slug = title.toUpperCase().replace(/_/g, '_');
  $('level-ind').textContent = `LEVEL ${String(i+1).padStart(2,'0')} / ${state.manifest.length}`;
  $('source').textContent = `SOURCE: FILE_${String(i+1).padStart(2,'0')}_${slug}.DAT`;

  const act = i < 20 ? 'ACT I: THE LOCKED ROOM'
    : i < 40 ? 'ACT II: DIGITAL INVESTIGATION'
    : i < 60 ? 'ACT III: DARK WEB DEPTHS'
    : i < 80 ? 'ACT IV: HIDDEN TRUTH'
    : 'ACT V: FINAL MYSTERY';
  $('act-label').textContent = `[ ${act} ]`;

  const ptype = (cfg && cfg.puzzle_type) ? cfg.puzzle_type : 'mystery_image';
  $('puzzle-info').textContent = `TYPE: ${ptype.toUpperCase().replace(/_/g, ' ')}`;

  // auto-activate primary tool per puzzle type
  state.uvOn = true; state.bcOn = false; state.zoomOn = false;
  state.brightness = 100; state.contrast = 100;
  if ($('brightness')) $('brightness').value = 100;
  if ($('contrast')) $('contrast').value = 100;
  if (ptype === 'brightness_reveal') { state.bcOn = true; state.brightness = 180; state.contrast = 140; if ($('brightness')) $('brightness').value = 180; if ($('contrast')) $('contrast').value = 140; }
  if (ptype === 'zoom_clue') { state.zoomOn = true; }
  $('btn-uv').classList.toggle('active', state.uvOn);
  $('btn-bc').classList.toggle('active', state.bcOn);
  $('btn-zoom').classList.toggle('active', state.zoomOn);
  $('bc-sliders').style.display = state.bcOn ? 'flex' : 'none';
  applyFilters();

  // image
  const img = $('clue-img');
  const fb = $('fallback-gfx');
  let src = '';
  if (state.usingFallback) {
    src = FALLBACK_LEVELS[i]._img;
  } else {
    src = (cfg && cfg._img) ? cfg._img : `levels/${lvl.id}/clue-main.jpg`;
  }
  img.onerror = () => { img.style.display = 'none'; fb.style.display = 'flex'; fb.textContent = 'NO SIGNAL — CLASSIFIED IMAGE MISSING'; };
  img.onload = () => { img.style.display = ''; fb.style.display = 'none'; };
  img.src = src;

  // hidden layer cipher
  const hidden = $('hidden-layer');
  const answer = (cfg && cfg.answer) ? cfg.answer : '???';
  hidden.innerHTML = `<div class="cipher">${answer}</div>`;

  // hints
  const hints = (cfg && Array.isArray(cfg.hints)) ? cfg.hints : [];
  state.currentHints = hints;
  const hc = $('hints-content');
  hc.innerHTML = '';
  hc.classList.remove('open');

  $('passcode').value = '';
  $('feedback').textContent = '';
  $('feedback').className = 'feedback';

  renderFileList();
  updateHintsLabel();
  saveProgress();
  setMode('uv');

  // reset tool state
  applyFilters();
}

// ---------- File list ----------
function renderFileList() {
  const list = $('file-list');
  list.innerHTML = '';
  const unlocked = maxUnlocked();
  state.manifest.forEach((lvl, i) => {
    const item = document.createElement('div');
    const isLocked = i > unlocked;
    const isActive = i === state.current;
    const isSolved = state.solvedSet.has(i);
    item.className = 'file-item' + (isLocked ? ' locked' : '') + (isActive ? ' active' : '');
    const slug = lvl.title.toUpperCase().replace(/_/g, '_');
    const status = isLocked ? 'LOCKED' : (isSolved ? 'SOLVED' : (isActive ? 'ACTIVE' : 'OPEN'));
    const statusClass = isLocked ? 'locked' : (isSolved ? 'solved' : 'active');
    const icon = isLocked ? '🔒' : '📁';
    item.innerHTML = `${icon} FILE_${String(i+1).padStart(2,'0')}: ${slug} <span class="status ${statusClass}">[${status}]</span>`;
    if (!isLocked) {
      item.addEventListener('click', () => loadLevel(i));
    }
    list.appendChild(item);
  });
}

// ---------- Events ----------
function bindEvents() {
  const canvas = $('canvas-wrap');
  const uv = $('uv-cursor');
  const hidden = $('hidden-layer');

  // UV follow
  const moveHandler = (e) => {
    const rect = canvas.getBoundingClientRect();
    const x = (e.touches ? e.touches[0].clientX : e.clientX) - rect.left;
    const y = (e.touches ? e.touches[0].clientY : e.clientY) - rect.top;
    uv.style.left = x + 'px';
    uv.style.top = y + 'px';
    if (state.uvOn) {
      hidden.style.clipPath = `circle(90px at ${x}px ${y}px)`;
    }
    if (state.zoomOn) updateZoomLens(x, y, rect);
  };
  canvas.addEventListener('mousemove', moveHandler);
  canvas.addEventListener('touchmove', (e) => { e.preventDefault(); moveHandler(e); }, { passive: false });
  canvas.addEventListener('mouseenter', () => { uv.style.display = 'block'; });
  canvas.addEventListener('mouseleave', () => {
    uv.style.display = 'none';
    hidden.style.clipPath = 'circle(0px at 50% 50%)';
    $('zoom-lens').style.display = 'none';
  });

  $('btn-decrypt').addEventListener('click', submitAnswer);
  $('passcode').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') submitAnswer();
  });

  $('btn-hints').addEventListener('click', () => {
    $('hints-content').classList.toggle('open');
  });

  $('btn-sound').addEventListener('click', () => {
    state.sound = !state.sound;
    $('btn-sound').textContent = state.sound ? '🔊' : '🔇';
  });

  $('btn-settings').addEventListener('click', () => {
    $('settings-modal').style.display = 'flex';
  });
  $('btn-close-settings').addEventListener('click', () => {
    $('settings-modal').style.display = 'none';
  });
  $('btn-reset').addEventListener('click', resetProgress);

  // tools
  $('btn-uv').addEventListener('click', () => {
    state.uvOn = !state.uvOn;
    $('btn-uv').classList.toggle('active', state.uvOn);
    if (!state.uvOn) hidden.style.clipPath = 'circle(0px at 50% 50%)';
  });
  $('btn-bc').addEventListener('click', () => {
    state.bcOn = !state.bcOn;
    $('btn-bc').classList.toggle('active', state.bcOn);
    $('bc-sliders').style.display = state.bcOn ? 'flex' : 'none';
  });
  $('btn-zoom').addEventListener('click', () => {
    state.zoomOn = !state.zoomOn;
    $('btn-zoom').classList.toggle('active', state.zoomOn);
    if (!state.zoomOn) $('zoom-lens').style.display = 'none';
  });
  $('btn-jigsaw').addEventListener('click', () => setMode('jigsaw'));
  $('btn-tiles').addEventListener('click', () => setMode('tiles'));
  $('btn-uv').addEventListener('click', () => setMode('uv'));
  $('brightness').addEventListener('input', (e) => { state.brightness = +e.target.value; applyFilters(); });
  $('contrast').addEventListener('input', (e) => { state.contrast = +e.target.value; applyFilters(); });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'F1') {
      e.preventDefault();
      revealNextHint();
    }
  });
}

function setMode(mode) {
  state.mode = mode;
  ['uv','bc','zoom','jigsaw','tiles'].forEach(m => {
    const b = $('btn-' + m);
    if (b) b.classList.toggle('active', m === mode || (m === 'bc' && state.bcOn));
  });
  // reset tool flags
  state.uvOn = (mode === 'uv');
  state.zoomOn = (mode === 'zoom');
  state.bcOn = (mode === 'bc');
  $('bc-sliders').style.display = state.bcOn ? 'flex' : 'none';
  // hide boards
  const cw = $('canvas-wrap');
  const oldBoard = cw.querySelector('.jigsaw-board, .tile-board');
  if (oldBoard) oldBoard.remove();
  $('clue-img').style.display = '';
  $('hidden-layer').style.clipPath = 'circle(0px at 50% 50%)';
  if (mode === 'jigsaw') buildJigsaw();
  if (mode === 'tiles') buildTiles();
  applyFilters();
}

function buildJigsaw() {
  const cw = $('canvas-wrap');
  const img = $('clue-img');
  if (!img.src) return;
  img.style.display = 'none';
  const board = document.createElement('div');
  board.className = 'jigsaw-board';
  const quads = ['0% 0%', '100% 0%', '0% 100%', '100% 100%'];
  const order = [0,1,2,3].sort(() => Math.random() - 0.5);
  const cells = [];
  order.forEach((q) => {
    const cell = document.createElement('div');
    cell.className = 'jigsaw-piece';
    cell.style.backgroundImage = `url(${img.src})`;
    cell.style.backgroundSize = '200% 200%';
    cell.style.backgroundPosition = quads[q];
    cell.dataset.correct = q;
    cell.addEventListener('click', () => onJigsawClick(cell, cells, board));
    cells.push(cell);
    board.appendChild(cell);
  });
  cw.appendChild(board);
  state._jigsawCells = cells;
  state._jigsawQuads = quads;
}

let jigsawSelected = null;
function onJigsawClick(cell, cells, board) {
  if (jigsawSelected === null) {
    jigsawSelected = cell;
    cell.classList.add('selected');
  } else if (jigsawSelected === cell) {
    cell.classList.remove('selected');
    jigsawSelected = null;
  } else {
    // swap background positions and correct data
    const a = jigsawSelected, b = cell;
    const tmpPos = a.style.backgroundPosition;
    a.style.backgroundPosition = b.style.backgroundPosition;
    b.style.backgroundPosition = tmpPos;
    const tmpC = a.dataset.correct;
    a.dataset.correct = b.dataset.correct;
    b.dataset.correct = tmpC;
    a.classList.remove('selected');
    jigsawSelected = null;
    checkJigsaw(cells);
  }
}

function checkJigsaw(cells) {
  const solved = cells.every((c, i) => parseInt(c.dataset.correct) === i);
  if (solved) {
    $('hidden-layer').style.clipPath = 'circle(2000px at 50% 50%)';
    $('feedback').textContent = '✓ PUZZLE SOLVED! ENTER THE PASSWORD.';
    $('feedback').className = 'feedback ok';
  }
}

function buildTiles() {
  const cw = $('canvas-wrap');
  const img = $('clue-img');
  if (!img.src) return;
  img.style.display = 'none';
  const board = document.createElement('div');
  board.className = 'tile-board';
  let remaining = 9;
  for (let i = 0; i < 9; i++) {
    const tile = document.createElement('div');
    tile.className = 'tile';
    tile.addEventListener('click', () => {
      if (tile.classList.contains('removed')) return;
      tile.classList.add('removed');
      remaining--;
      if (remaining === 0) {
        $('hidden-layer').style.clipPath = 'circle(2000px at 50% 50%)';
        $('feedback').textContent = '✓ PUZZLE SOLVED! ENTER THE PASSWORD.';
        $('feedback').className = 'feedback ok';
      }
    });
    board.appendChild(tile);
  }
  cw.appendChild(board);
}

function applyFilters() {
  const img = $('clue-img');
  if (state.bcOn) {
    img.style.filter = `brightness(${state.brightness}%) contrast(${state.contrast}%)`;
  } else {
    img.style.filter = '';
  }
}

function updateZoomLens(x, y, rect) {
  const lens = $('zoom-lens');
  const img = $('clue-img');
  lens.style.display = 'block';
  lens.style.left = (x - 70) + 'px';
  lens.style.top = (y - 70) + 'px';
  // magnify: scale image inside lens
  const scale = 2.5;
  const imgRect = img.getBoundingClientRect();
  const relX = x - (imgRect.left - rect.left);
  const relY = y - (imgRect.top - rect.top);
  lens.innerHTML = `<img src="${img.src}" style="width:${imgRect.width*scale}px;height:${imgRect.height*scale}px;transform:translate(${-relX*scale+70}px,${-relY*scale+70}px);">`;
}

function updateHintsLabel() {
  const total = (state.currentHints || []).length;
  const btn = $('btn-hints');
  btn.textContent = `HINTS (${state.revealedHints}/${total}) ${state.revealedHints < total ? '— F1' : ''} ▾`;
}

function revealNextHint() {
  const hints = state.currentHints || [];
  if (state.revealedHints < hints.length) {
    state.revealedHints++;
    const hc = $('hints-content');
    hc.classList.add('open');
    hc.innerHTML = hints.slice(0, state.revealedHints).map((h, idx) => `<p>${idx+1}. ${h}</p>`).join('');
    updateHintsLabel();
  }
}

function submitAnswer() {
  const input = $('passcode').value;
  const correct = (state.currentConfig && state.currentConfig.answer) ? state.currentConfig.answer : '';
  const fb = $('feedback');
  if (input.trim().toLowerCase() === correct.trim().toLowerCase() && correct !== '') {
    fb.textContent = '✓ DECRYPTED. ACCESS GRANTED.';
    fb.className = 'feedback ok';
    flash('ok');
    playSound(true);
    state.solvedSet.add(state.current);
    state.progress.solved = [...state.solvedSet];
    saveProgress();
    $('canvas-wrap').classList.add('unlocked');
    setTimeout(() => {
      $('canvas-wrap').classList.remove('unlocked');
      if (state.current + 1 < state.manifest.length) {
        loadLevel(state.current + 1);
      } else {
        fb.textContent = '✓ ALL FILES DECRYPTED. CASE CLOSED.';
      }
    }, 1200);
  } else {
    fb.textContent = '✗ ACCESS DENIED. WRONG PASSCODE.';
    fb.className = 'feedback err';
    flash('err');
    playSound(false);
    document.body.classList.add('shake');
    setTimeout(() => document.body.classList.remove('shake'), 400);
  }
}

function flash(type) {
  const el = $('flash-overlay');
  el.className = type === 'ok' ? 'ok' : 'err';
  setTimeout(() => { el.className = ''; }, 400);
}

function playSound(ok) {
  if (!state.sound) return;
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.frequency.value = ok ? 880 : 220;
    gain.gain.value = 0.1;
    osc.start();
    osc.stop(ctx.currentTime + (ok ? 0.2 : 0.15));
  } catch (e) {}
}

function resetProgress() {
  localStorage.removeItem(STORAGE_KEY);
  state.solvedSet = new Set();
  state.current = 0;
  state.timerStart = Date.now();
  state.progress = { solved: [], current: 0, timerStart: state.timerStart };
  saveProgress();
  $('settings-modal').style.display = 'none';
  renderFileList();
  loadLevel(0);
}

function startTimer() {
  setInterval(() => {
    const sec = Math.floor((Date.now() - state.timerStart) / 1000);
    const h = String(Math.floor(sec / 3600)).padStart(2, '0');
    const m = String(Math.floor((sec % 3600) / 60)).padStart(2, '0');
    const s = String(sec % 60).padStart(2, '0');
    $('timer').textContent = `${h}:${m}:${s}`;
  }, 1000);
}

window.addEventListener('DOMContentLoaded', init);
