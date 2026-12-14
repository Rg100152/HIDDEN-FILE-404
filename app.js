const state = {
  manifest: [],
  current: 0,
  progress: {},
  sound: true,
  timerStart: Date.now(),
  solved: new Set(),
};

const $ = (id) => document.getElementById(id);

async function init() {
  const saved = localStorage.getItem('hf404_progress');
  if (saved) state.progress = JSON.parse(saved);
  if (state.progress.solved) state.solved = new Set(state.progress.solved);
  state.current = state.progress.current || 0;

  try {
    const res = await fetch('levels/manifest.json');
    state.manifest = await res.json();
  } catch (e) {
    console.error('manifest load failed', e);
    return;
  }

  renderFileList();
  await loadLevel(state.current);
  startTimer();
  bindEvents();
}

function maxUnlocked() {
  let m = 0;
  for (let i = 0; i < state.manifest.length; i++) {
    if (i === 0 || state.solved.has(i - 1)) m = i;
    else break;
  }
  return m;
}

function renderFileList() {
  const list = $('file-list');
  list.innerHTML = '';
  const unlocked = maxUnlocked();
  state.manifest.forEach((lvl, i) => {
    const item = document.createElement('div');
    const isLocked = i > unlocked;
    const isActive = i === state.current;
    const isSolved = state.solved.has(i);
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

async function loadLevel(i) {
  if (i < 0 || i >= state.manifest.length) return;
  if (i > maxUnlocked()) return;
  state.current = i;
  const lvl = state.manifest[i];
  const base = `levels/${lvl.id}/`;

  $('level-ind').textContent = `LEVEL ${String(i+1).padStart(2,'0')} / ${state.manifest.length}`;
  $('source').textContent = `SOURCE: FILE_${String(i+1).padStart(2,'0')}_${lvl.title.toUpperCase()}.DAT`;

  // act label by range
  const act = i < 20 ? 'ACT I: THE LOCKED ROOM' : i < 40 ? 'ACT II: DIGITAL INVESTIGATION' : i < 60 ? 'ACT III: DARK WEB DEPTHS' : i < 80 ? 'ACT IV: HIDDEN TRUTH' : 'ACT V: FINAL MYSTERY';
  $('act-label').textContent = `[ ${act} ]`;

  let config = null;
  try {
    const res = await fetch(base + 'config.json');
    config = await res.json();
  } catch (e) {
    config = { title: lvl.title, answer: '', hints: [] };
  }

  const img = $('clue-img');
  img.src = base + 'clue-main.jpg';

  // hidden layer cipher text = answer
  const hidden = $('hidden-layer');
  hidden.innerHTML = `<div class="cipher">${config.answer || '???'}</div>`;

  // hints
  const hints = config.hints || [];
  const hc = $('hints-content');
  hc.innerHTML = hints.map((h, idx) => `<p>${idx+1}. ${h}</p>`).join('') || '<p>No hints.</p>';

  $('passcode').value = '';
  $('feedback').textContent = '';
  $('feedback').className = 'feedback';

  state.currentConfig = config;
  renderFileList();
  saveProgress();
}

function bindEvents() {
  const canvas = $('canvas-wrap');
  const uv = $('uv-cursor');
  const hidden = $('hidden-layer');

  canvas.addEventListener('mouseenter', () => { uv.style.display = 'block'; });
  canvas.addEventListener('mouseleave', () => {
    uv.style.display = 'none';
    hidden.style.clipPath = 'circle(0px at 50% 50%)';
  });
  canvas.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    uv.style.left = x + 'px';
    uv.style.top = y + 'px';
    hidden.style.clipPath = `circle(90px at ${x}px ${y}px)`;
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
    alert('Settings: sound ' + (state.sound ? 'on' : 'off'));
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'F1') {
      e.preventDefault();
      $('hints-content').classList.add('open');
    }
  });
}

function submitAnswer() {
  const input = $('passcode').value;
  const correct = state.currentConfig?.answer || '';
  const fb = $('feedback');
  if (input.trim().toLowerCase() === correct.trim().toLowerCase()) {
    fb.textContent = '✓ DECRYPTED. ACCESS GRANTED.';
    fb.className = 'feedback ok';
    state.solved.add(state.current);
    state.progress.solved = [...state.solved];
    state.progress.current = state.current + 1;
    saveProgress();
    playSound(true);
    // unlock animation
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
    fb.textContent = '✗ WRONG PASSCODE. ACCESS DENIED.';
    fb.className = 'feedback err';
    playSound(false);
    fb.classList.remove('err');
    void fb.offsetWidth;
    fb.classList.add('err');
  }
}

function saveProgress() {
  localStorage.setItem('hf404_progress', JSON.stringify(state.progress));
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
