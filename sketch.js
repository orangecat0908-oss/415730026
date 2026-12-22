const FALLBACK_OUTFITS = [
  { name: '星光藍帽', color: '#38bdf8', threeHex: 0x38bdf8, accessory: 'halo', bag: true, glasses: false },
  { name: '草莓甜心', color: '#f472b6', threeHex: 0xf472b6, accessory: 'wings', bag: false, glasses: true },
  { name: '抹茶精靈', color: '#4ade80', threeHex: 0x4ade80, accessory: 'halo', bag: true, glasses: false },
  { name: '蜜桃魔法', color: '#fb923c', threeHex: 0xfb923c, accessory: 'wings', bag: true, glasses: false },
  { name: '紫晶學霸', color: '#c084fc', threeHex: 0xc084fc, accessory: 'halo', bag: false, glasses: true },
  { name: '奶霜小熊', color: '#fde047', threeHex: 0xfde047, accessory: 'wings', bag: true, glasses: true }
];

const OUTFIT_POOL = (() => {
  const base = Array.isArray(window.OUTFITS) ? [...window.OUTFITS] : [];
  for (const item of FALLBACK_OUTFITS) {
    if (base.length >= 6) break;
    if (!base.some((o) => o.name === item.name)) base.push(item);
  }
  return base.slice(0, 6);
})();

const DEFINITION_HINTS = {
  人: '能思考、使用語言並製造工具的高等智慧動物',
  澈: '水質清亮見底、沒有雜質的狀態',
  璀: '玉石或光彩閃爍耀眼的樣子',
  足: '人體行走的部位，成語中常指多餘的補筆',
  兔: '耳朵長、跳躍力強的小型哺乳動物',
  牢: '關押牲畜或犯人的堅固場所',
  廢: '中途停止或荒棄不用',
  蛙: '水陸兩棲、擅長跳躍且會鳴叫的小動物',
  躊: '猶豫不決、原地打轉的步伐',
  凜: '寒冷刺骨，也指嚴肅而令人敬畏的氣勢',
  雙: '成對、兩兩相配的數量',
  舟: '在水上航行的小型船隻',
  炭: '木材或燃料燒製後可取暖的黑色物質',
  楊: '常見於河岸或路旁的落葉喬木',
  精: '提煉出的精華，也指細緻熟練',
  茅: '野生禾本科植物，常比喻領先的位次',
  新: '剛出現、與舊相對的狀態',
  絕: '斷絕、停止，表示沒有中斷',
  口: '進食與說話的器官，也指人口',
  劍: '雙刃冷兵器，象徵鋒利與俠氣',
  鈴: '搖動時會發出清脆聲響的金屬器',
  睛: '眼睛中負責看見光影的部分',
  琴: '撥弦或按鍵發聲的傳統樂器',
  斧: '劈砍木材用的重型工具',
  出: '從內部顯露、浮現出來',
  library: '存放大量書籍供借閱與自習的公共空間',
  vegetable: '可食用的草本植物或菜蔬',
  paper: '由植物纖維製成、供書寫或印刷的薄片',
  key: '用來開啟門鎖或啟動裝置的金屬工具',
  science: '透過觀察與實驗驗證自然規律的學問',
  shine: '發出明亮光芒、閃閃發亮',
  weather: '某地短時間內氣溫、降雨與風力等大氣狀況',
  rises: '位置由低處往高處移動',
  planet: '繞著恆星公轉、自身不發光的大型天體',
  moves: '改變位置或持續運行的狀態',
  sunlight: '來自太陽、能照亮大地並促進植物生長的光線',
  forest: '樹木密集生長、覆蓋廣大土地的生態區',
  flower: '植物負責繁殖、常帶有色彩與香氣的部分',
  honey: '蜜蜂採集花蜜釀製的甜味天然物質',
  bin: '用來集中丟棄垃圾或回收物的容器',
  close: '將門窗或蓋子合上、不再敞開'
};

let sceneState = 'INTRO', subState = 'ROAM';
let playerName = 'Lexi', selectedOutfit = OUTFIT_POOL[0], score = 0, lives = 4;
let balancedQuestioners = QUESTIONERS;
let csvLoadedOnce = false;

let npcCleared = QUESTIONERS.map(() => false);
let npcStreak = QUESTIONERS.map(() => 0);
let npcHintsUsed = QUESTIONERS.map(() => 0);
let activeNpcIndex = -1, currentQuestion = null, usedQuestionIdx = {};
let cardRects = [], cardOrder = [0, 1, 2], optionRects = [], hintBoxRect = null, clearPadRect = null;
let selfCheckBtnRect = null, selfCheckRightRect = null, selfCheckWrongRect = null, shootBtnRect = null;
let catVisibleInModal = false, showHintText = '', feedbackText = '', feedbackIsGood = true;
let writeStrokes = [], currentStroke = [], writePadRect = null, isDrawingHandwriting = false;
let chineseInspectionStarted = false, chineseSelfGrade = null, revealChineseAnswer = false;
let dogRunProgress = 0;
let joyVec = { x: 0, y: 0 };
const keysHeld = {};

const CABIN_SAFE_GAP = 13;

let timers = GameRuntime.createTimers();
let darkMageEncountered = false;
let mageHP = 5, mageMaxHP = 5;
let lastShotAt = 0, interactLockUntil = 0;
let prankBannerText = '';
let activeSurpriseMode = 'NONE';
let resonanceCardSlot = -1;

let vortex2D = {
  playerX: 0.5,
  playerY: 0.76,
  coreHP: 5,
  coreMaxHP: 5,
  orbs: [],
  shots: [],
  particles: [],
  knockbackX: 0,
  knockbackY: 0,
  clearTimerSec: 0,
  cleared: false
};

function getDeltaSec() {
  const raw = typeof deltaTime === 'number' && deltaTime > 0 ? deltaTime / 1000 : 1 / 60;
  return Math.min(0.05, raw);
}

function shuffleQuestionOptionsLocal(question) {
  if (typeof window.shuffleQuestionOptions === 'function') {
    return window.shuffleQuestionOptions(question);
  }
  return {
    ...question,
    options: Array.isArray(question.options) ? [...question.options] : []
  };
}

function syncP5PointerEvents() {
  const layer = document.getElementById('p5-layer');
  if (!layer) return;
  layer.style.pointerEvents = sceneState === 'STAGE' ? 'auto' : 'none';
}

function syncBlurClass() {
  document.body.classList.toggle('vortex-blur', timers.vortexBlindSec > 0);
}

function resetChineseCheckState() {
  writeStrokes = [];
  currentStroke = [];
  chineseInspectionStarted = false;
  chineseSelfGrade = null;
  revealChineseAnswer = false;
  dogRunProgress = 0;
}

function refreshBalancedQuestionBank() {
  if (typeof window.rebalanceQuestionersAnswers === 'function' && Array.isArray(window.QUESTIONERS)) {
    balancedQuestioners = window.rebalanceQuestionersAnswers(window.QUESTIONERS).questioners;
  } else {
    balancedQuestioners = QUESTIONERS;
  }
}

function ensureCabinsNoOverlap() {
  if (typeof ThreeStage !== 'undefined' && typeof ThreeStage.enforceQuestionerSpacing === 'function') {
    ThreeStage.enforceQuestionerSpacing(CABIN_SAFE_GAP);
    return;
  }
  const snap = (typeof ThreeStage !== 'undefined' && ThreeStage.getWorldSnapshot) ? ThreeStage.getWorldSnapshot() : null;
  const bound = snap?.bounds ? Math.max(24, snap.bounds - 6) : 72;

  for (let iter = 0; iter < 16; iter++) {
    for (let i = 0; i < QUESTIONERS.length; i++) {
      const a = QUESTIONERS[i]?.worldPos;
      if (!a) continue;
      for (let j = i + 1; j < QUESTIONERS.length; j++) {
        const b = QUESTIONERS[j]?.worldPos;
        if (!b) continue;
        const dx = b.x - a.x, dz = b.z - a.z;
        const dist = Math.hypot(dx, dz) || 0.001;
        if (dist < CABIN_SAFE_GAP) {
          const push = (CABIN_SAFE_GAP - dist) * 0.5;
          const nx = dx / dist, nz = dz / dist;
          a.x = constrain(a.x - nx * push, -bound, bound);
          a.z = constrain(a.z - nz * push, -bound, bound);
          b.x = constrain(b.x + nx * push, -bound, bound);
          b.z = constrain(b.z + nz * push, -bound, bound);
        }
      }
    }
  }
  if (typeof ThreeStage !== 'undefined' && typeof ThreeStage.syncQuestionerPositions === 'function') {
    ThreeStage.syncQuestionerPositions();
  }
}

function injectIntroCards() {
  const modal = document.getElementById('intro-modal');
  if (!modal) return;
  if (!document.getElementById('intro-incidents-box')) {
    const box = document.createElement('div');
    box.id = 'intro-incidents-box';
    box.className = 'incident-box';
    box.innerHTML = [
      '<h2>⚡ 會遇到的魔法小意外</h2>',
      '<ul>',
      '<li><b>星辰共鳴</b>：下一輪挑牌有一張發光「高難度挑戰牌」，答對 <b>+360 分</b>、答錯 <b>扣 2 血</b>。</li>',
      '<li><b>墨水漩渦（2D 打擊）</b>：切入 2D 漩渦畫面打擊紫球與核心，撐過或擊散噴出 <b>+120 分</b>並跳回 3D；被吸中會震飛並短暫模糊。</li>',
      '<li><b>壞魔法師突襲</b>：黑屏倒數後於 3D 現身並主動攻擊，連按 [空白鍵] 射擊擊退（本局唯一一次）。</li>',
      '</ul>'
    ].join('');
    const rulesBox = modal.querySelector('.rules-box');
    if (rulesBox && rulesBox.parentNode) rulesBox.parentNode.insertBefore(box, rulesBox.nextSibling);
  }
  if (!document.getElementById('intro-mage-warning')) {
    const badge = document.createElement('div');
    badge.id = 'intro-mage-warning';
    badge.style.cssText = [
      'margin:12px 0 16px',
      'padding:14px 16px',
      'border-radius:18px',
      'background:linear-gradient(135deg,#831843,#312e81)',
      'border:2.5px solid #fde047',
      'color:#fef08a',
      'font-size:1.06rem',
      'font-weight:800',
      'line-height:1.5',
      'text-align:center'
    ].join(';');
    badge.innerHTML = '✨ 160×160 書卷園區共 10 位教授（任 4 位過關即達成任務）｜自主練習共 50 題';
    const startBtn = document.getElementById('start-game-btn');
    if (startBtn && startBtn.parentNode) startBtn.parentNode.insertBefore(badge, startBtn);
  }
}

function setup() {
  const cnv = createCanvas(windowWidth, windowHeight);
  cnv.parent('p5-layer');
  if (cnv.elt) cnv.elt.style.touchAction = 'none';
  textAlign(CENTER, CENTER);

  ThreeStage.init();
  ensureCabinsNoOverlap();
  ThreeStage.resetPlayerWorld();
  ThreeStage.setOutfit(selectedOutfit);
  injectIntroCards();
  setupIntroUI();
  setupTouchControls();
  setupKeyboard();
  drawAvatarPreview();
  syncP5PointerEvents();

  const applyQuestionBank = () => {
    refreshBalancedQuestionBank();
    setupPracticeUI();
  };

  if (typeof window.loadQuestionsFromCSV === 'function') {
    window.loadQuestionsFromCSV('./data/questions.csv').then((ok) => {
      csvLoadedOnce = Boolean(ok);
      applyQuestionBank();
    });
  } else {
    applyQuestionBank();
  }
}

function windowResized() { resizeCanvas(windowWidth, windowHeight); }
function lockInteract(ms = 220) { interactLockUntil = performance.now() + ms; }
function canInteract() { return performance.now() >= interactLockUntil; }

function spawnVortexParticles(x, y, col, count = 10) {
  for (let i = 0; i < count; i++) {
    const a = (Math.PI * 2 * i) / count + Math.random() * 0.4;
    const sp = 2 + Math.random() * 4.5;
    vortex2D.particles.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 0.4, col });
  }
}

function triggerShootMagic() {
  const now = performance.now();
  if (now - lastShotAt < 110) return;
  lastShotAt = now;
  AudioEngine.sfxHint();

  if (subState === 'VORTEX_2D' && !vortex2D.cleared) {
    const px = width * vortex2D.playerX;
    const py = height * vortex2D.playerY;
    const cx = width * 0.5;
    const cy = height * 0.46;
    const ang = Math.atan2(cy - py, cx - px);
    vortex2D.shots.push({ x: px, y: py - 18, vx: Math.cos(ang) * 14, vy: Math.sin(ang) * 14 });
    spawnVortexParticles(px, py - 18, '#67e8f9', 4);
    return;
  }
  ThreeStage.shootPlayerMagic();
}

function setupKeyboard() {
  window.addEventListener('keydown', (e) => {
    if (sceneState === 'STAGE' && ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
      e.preventDefault();
    }
    const firstPress = !keysHeld[e.code];
    keysHeld[e.code] = true;

    if (sceneState === 'STAGE' && e.code === 'Space') {
      if (subState === 'DARK_MAGE' || subState === 'VORTEX_2D') triggerShootMagic();
      else if (firstPress && subState !== 'MAGE_WARNING' && canInteract()) handleInteractAction();
    }
    if (sceneState === 'STAGE' && subState === 'QUESTION') {
      const idx = ['Digit1', 'Digit2', 'Digit3', 'Digit4'].indexOf(e.code);
      if (idx !== -1 && currentQuestion) answerQuestion(idx);
    }
  });
  window.addEventListener('keyup', (e) => { keysHeld[e.code] = false; });
}

function drawAvatarPreview() {
  const cvs = document.getElementById('avatar-preview'), cap = document.getElementById('preview-caption');
  if (!cvs) return;
  const ctx = cvs.getContext('2d'); ctx.clearRect(0, 0, cvs.width, cvs.height);

  const grad = ctx.createRadialGradient(120, 130, 16, 120, 130, 96);
  grad.addColorStop(0, 'rgba(253, 224, 71, 0.35)');
  grad.addColorStop(1, 'rgba(244, 114, 182, 0)');
  ctx.fillStyle = grad;
  ctx.beginPath(); ctx.arc(120, 130, 96, 0, Math.PI * 2); ctx.fill();

  if (selectedOutfit.accessory === 'wings') {
    ctx.fillStyle = '#fef08a';
    ctx.beginPath(); ctx.ellipse(54, 152, 34, 14, -0.35, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(186, 152, 34, 14, 0.35, 0, Math.PI * 2); ctx.fill();
  }
  if (selectedOutfit.accessory === 'halo') {
    ctx.strokeStyle = '#fde047'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.ellipse(120, 42, 48, 12, 0, 0, Math.PI * 2); ctx.stroke();
  }
  if (selectedOutfit.bag) {
    ctx.fillStyle = '#f59e0b'; ctx.strokeStyle = '#1e1b4b'; ctx.lineWidth = 3;
    ctx.fillRect(86, 142, 68, 72); ctx.strokeRect(86, 142, 68, 72);
  }
  ctx.fillStyle = selectedOutfit.color; ctx.strokeStyle = '#1e1b4b'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(52, 236); ctx.lineTo(188, 236); ctx.lineTo(120, 118); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#fff1f2'; ctx.beginPath(); ctx.arc(120, 118, 38, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#fda4af';
  ctx.beginPath(); ctx.ellipse(96, 124, 7, 4, 0, 0, Math.PI * 2); ctx.ellipse(144, 124, 7, 4, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#1e1b4b'; ctx.beginPath(); ctx.arc(106, 115, 5.5, 0, Math.PI * 2); ctx.arc(134, 115, 5.5, 0, Math.PI * 2); ctx.fill();
  if (selectedOutfit.glasses) {
    ctx.strokeStyle = '#1e1b4b'; ctx.lineWidth = 3;
    ctx.strokeRect(94, 108, 22, 14); ctx.strokeRect(124, 108, 22, 14);
  }
  ctx.fillStyle = selectedOutfit.color;
  ctx.beginPath(); ctx.ellipse(120, 88, 66, 15, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(78, 88); ctx.lineTo(162, 88); ctx.lineTo(120, 22); ctx.closePath(); ctx.fill(); ctx.stroke();
  if (cap) cap.textContent = `${playerName || 'Lexi'}・${selectedOutfit.name}`;
}

function setupIntroUI() {
  const nameInput = document.getElementById('player-name'), randomBtn = document.getElementById('random-name-btn');
  const outfitPicker = document.getElementById('outfit-picker'), startBtn = document.getElementById('start-game-btn');
  const restartBtn = document.getElementById('restart-btn'), audioBtn = document.getElementById('audio-toggle');

  nameInput.addEventListener('input', () => { playerName = (nameInput.value || 'Lexi').trim().slice(0, 12); drawAvatarPreview(); });
  outfitPicker.innerHTML = '';
  OUTFIT_POOL.forEach((outfit, idx) => {
    const btn = document.createElement('button'); btn.type = 'button';
    btn.className = 'outfit-btn' + (idx === 0 ? ' active' : ''); btn.textContent = `✨ ${outfit.name}`;
    btn.addEventListener('click', () => {
      AudioEngine.sfxClick();
      document.querySelectorAll('.outfit-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active'); selectedOutfit = outfit; ThreeStage.setOutfit(outfit); drawAvatarPreview();
    });
    outfitPicker.appendChild(btn);
  });
  randomBtn.addEventListener('click', () => {
    AudioEngine.sfxClick(); nameInput.value = RANDOM_NAMES[floor(random(RANDOM_NAMES.length))];
    playerName = nameInput.value; drawAvatarPreview();
  });
  startBtn.addEventListener('click', () => {
    AudioEngine.unlock(); AudioEngine.sfxClick();
    playerName = (nameInput.value || 'Lexi').trim().slice(0, 12);
    document.getElementById('intro-modal').classList.add('hidden');
    document.getElementById('touch-controls').classList.add('active');
    sceneState = 'STAGE'; subState = 'ROAM'; lockInteract(250);
    syncP5PointerEvents();
    AudioEngine.setBGM('stage');
    if (document.activeElement) document.activeElement.blur();
    window.focus();
  });
  restartBtn.addEventListener('click', () => { AudioEngine.sfxClick(); restartGame(); });
  audioBtn.addEventListener('click', () => { const m = AudioEngine.toggleMute(); audioBtn.textContent = m ? '🔇 靜音中' : '🔊 音效開'; });
  window.addEventListener('pointerdown', () => { AudioEngine.unlock(); if (sceneState === 'INTRO') AudioEngine.setBGM('intro'); }, { once: true });
}

function buildPracticeItem(q, item) {
  const box = document.createElement('div'); box.className = 'practice-item';
  const title = document.createElement('h3'); title.textContent = `[${q.name}] ${item.prompt}`; box.appendChild(title);

  if (q.subject === 'ZH' && item.targetChar) {
    const padWrap = document.createElement('div'); padWrap.className = 'practice-write-wrap';
    const pad = document.createElement('canvas'); pad.width = 160; pad.height = 160; pad.className = 'practice-write-canvas';
    const ctx = pad.getContext('2d');
    const drawWatermark = () => {
      ctx.save(); ctx.font = 'bold 112px "Noto Serif TC", "PingFang TC", serif';
      ctx.fillStyle = 'rgba(148, 163, 184, 0.35)'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(item.targetChar, pad.width / 2, pad.height / 2 + 4); ctx.restore();
    };
    drawWatermark();
    ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = '#0f172a';
    let drawing = false;
    const getPt = (e) => {
      const r = pad.getBoundingClientRect();
      return { x: (e.clientX - r.left) * (pad.width / r.width), y: (e.clientY - r.top) * (pad.height / r.height) };
    };
    pad.addEventListener('pointerdown', (e) => { drawing = true; const p = getPt(e); ctx.beginPath(); ctx.moveTo(p.x, p.y); });
    pad.addEventListener('pointermove', (e) => { if (!drawing) return; const p = getPt(e); ctx.lineTo(p.x, p.y); ctx.stroke(); });
    GameRuntime.registerPracticePad({ onPointerUp: () => { drawing = false; } });

    const clearBtn = document.createElement('button'); clearBtn.type = 'button'; clearBtn.className = 'practice-opt-btn';
    clearBtn.textContent = '清除筆畫';
    clearBtn.addEventListener('click', () => { ctx.clearRect(0, 0, pad.width, pad.height); drawWatermark(); });
    padWrap.appendChild(pad); padWrap.appendChild(clearBtn); box.appendChild(padWrap);
  }

  const optsWrap = document.createElement('div'); optsWrap.className = 'practice-opts';
  const explain = document.createElement('div'); explain.className = 'practice-explain'; explain.textContent = `💡 ${item.hints[0]}`;
  item.options.forEach((opt, oIdx) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'practice-opt-btn'; b.textContent = `${oIdx + 1}. ${opt}`;
    b.addEventListener('click', () => {
      optsWrap.querySelectorAll('button').forEach((x) => x.classList.remove('correct', 'wrong'));
      if (oIdx === item.answer) { AudioEngine.sfxCorrect(); b.classList.add('correct'); explain.textContent = `✅ 正確！${item.explain}`; }
      else { AudioEngine.sfxWrong(); b.classList.add('wrong'); explain.textContent = `❌ 再試試！${item.hints[1]}`; }
    });
    optsWrap.appendChild(b);
  });
  box.appendChild(optsWrap); box.appendChild(explain);
  return box;
}

function setupPracticeUI() {
  GameRuntime.clearPracticePads();
  const openBtn = document.getElementById('open-practice-btn'), closeBtn = document.getElementById('close-practice-btn');
  const titleEl = document.getElementById('practice-title');
  const listEl = document.getElementById('practice-list');
  if (titleEl) titleEl.textContent = '📖 自主練習（50 題：英文區 × 國文區）';
  listEl.className = 'practice-zones';
  listEl.innerHTML = '';
  openBtn.onclick = () => { AudioEngine.sfxClick(); document.getElementById('practice-modal').classList.remove('hidden'); };
  closeBtn.onclick = () => { AudioEngine.sfxClick(); document.getElementById('practice-modal').classList.add('hidden'); };

  const enZone = document.createElement('section'); enZone.className = 'practice-zone';
  enZone.innerHTML = '<h2 class="practice-zone-title en">🔤 英文區（25 題）</h2>';
  const enList = document.createElement('div'); enList.className = 'practice-list'; enZone.appendChild(enList);

  const zhZone = document.createElement('section'); zhZone.className = 'practice-zone';
  zhZone.innerHTML = '<h2 class="practice-zone-title zh">✍️ 國文區（25 題）</h2>';
  const zhList = document.createElement('div'); zhList.className = 'practice-list'; zhZone.appendChild(zhList);

  balancedQuestioners.forEach((q) => {
    const targetList = q.subject === 'ZH' ? zhList : enList;
    q.questions.forEach((item) => targetList.appendChild(buildPracticeItem(q, item)));
  });

  listEl.appendChild(enZone);
  listEl.appendChild(zhZone);
}

function setupTouchControls() {
  const base = document.getElementById('joystick-base'), knob = document.getElementById('joystick-knob');
  const interactBtn = document.getElementById('touch-interact-btn'), hintBtn = document.getElementById('touch-hint-btn');
  let dragging = false;
  const updateJoy = (cx, cy) => {
    const r = base.getBoundingClientRect(), maxR = r.width * 0.36;
    let dx = cx - (r.left + r.width / 2), dy = cy - (r.top + r.height / 2);
    const mag = Math.hypot(dx, dy);
    if (mag > maxR) { dx = (dx / mag) * maxR; dy = (dy / mag) * maxR; }
    knob.style.transform = `translate(${dx}px, ${dy}px)`; joyVec.x = dx / maxR; joyVec.y = dy / maxR;
  };
  base.addEventListener('pointerdown', (e) => { dragging = true; updateJoy(e.clientX, e.clientY); });
  window.addEventListener('pointermove', (e) => { if (dragging) updateJoy(e.clientX, e.clientY); });
  window.addEventListener('pointerup', () => { dragging = false; knob.style.transform = 'translate(0px, 0px)'; joyVec.x = 0; joyVec.y = 0; });
  interactBtn.addEventListener('click', () => {
    if (sceneState !== 'STAGE' || !canInteract()) return;
    if (subState === 'DARK_MAGE' || subState === 'VORTEX_2D') triggerShootMagic();
    else if (subState !== 'MAGE_WARNING') handleInteractAction();
  });
  hintBtn.addEventListener('click', () => triggerCatHint());
}

function drawOutlinedText(txt, x, y, size, fillCol = '#ffffff', strokeCol = '#090d1a', weight = 5) {
  push(); textSize(size); stroke(strokeCol); strokeWeight(weight); strokeJoin(ROUND); fill(fillCol); text(txt, x, y); pop();
}

function drawWrappedInBox(txt, x, y, w, h, size, fillCol) {
  push(); textAlign(CENTER, CENTER); textSize(size); fill(fillCol); noStroke();
  const chars = [...txt], maxCharsPerLine = Math.max(4, Math.floor((w - 20) / (size * 0.92))), lines = []; let line = '';
  for (const ch of chars) { if ((line + ch).length > maxCharsPerLine) { lines.push(line); line = ch; } else line += ch; }
  if (line) lines.push(line);
  const lineH = size * 1.3, startY = y + h / 2 - ((lines.length - 1) * lineH) / 2;
  lines.slice(0, Math.max(1, Math.floor((h - 8) / lineH))).forEach((ln, idx) => text(ln, x + w / 2, startY + idx * lineH)); pop();
}

function draw() {
  clear();
  if (sceneState !== 'STAGE') return;
  const dt = getDeltaSec();

  if (timers.playerInvulnSec > 0) timers.playerInvulnSec = Math.max(0, timers.playerInvulnSec - dt);
  if (timers.prankBannerSec > 0) timers.prankBannerSec = Math.max(0, timers.prankBannerSec - dt);
  if (timers.vortexBlindSec > 0) timers.vortexBlindSec = Math.max(0, timers.vortexBlindSec - dt);
  syncBlurClass();

  if (subState === 'ROAM') {
    updateMovement();
    maybeTriggerPrank(dt);
    maybeTriggerVortex(dt);
    maybeTriggerDarkMage(dt);
  } else {
    ThreeStage.clearFogShots();
  }

  const isOverlayBattle = subState === 'DARK_MAGE' || subState === 'MAGE_WARNING' || subState === 'VORTEX_2D';
  if (!isOverlayBattle) {
    drawHUD();
    drawMiniMap();
    drawPrankBanner();
  } else {
    drawCompactHUD();
  }

  if (subState === 'ROAM') drawNearbyPrompt();
  else if (subState === 'MAGE_WARNING') drawMageWarning(dt);
  else if (subState === 'DARK_MAGE') drawDarkMageBattle(dt);
  else if (subState === 'VORTEX_2D') drawVortex2DBattle(dt);
  else if (subState === 'CARD_PICK') drawCardPickModal();
  else if (subState === 'QUESTION') drawQuestionModal();
  else if (subState === 'FEEDBACK') drawFeedbackModal();

  if (timers.vortexBlindSec > 0 && subState !== 'VORTEX_2D') {
    fill(15, 23, 42, 130);
    rect(0, 0, width, height);
    drawOutlinedText('💧 墨水濺起！震飛並短暫模糊中', width / 2 + sin(frameCount * 0.6) * 12, height * 0.5, 28, '#fde047');
  }
}

function enterVortex2D() {
  timers.vortexSec = 7.0;
  timers.vortexOrbCooldownSec = 0.43;
  vortex2D = {
    playerX: 0.5,
    playerY: 0.78,
    coreHP: 5,
    coreMaxHP: 5,
    orbs: [],
    shots: [],
    particles: [],
    knockbackX: 0,
    knockbackY: 0,
    clearTimerSec: 0,
    cleared: false
  };
  subState = 'VORTEX_2D';
  AudioEngine.sfxHint();
}

function drawVortex2DBattle(dt) {
  push();
  fill(17, 12, 46, 242);
  rect(0, 0, width, height);

  const cx = width * 0.5;
  const cy = height * 0.46;

  push();
  translate(cx, cy);
  rotate(frameCount * 0.08);
  noFill();
  for (let i = 0; i < 5; i++) {
    stroke(168, 85, 247, 220 - i * 32);
    strokeWeight(6 - i * 0.8);
    arc(0, 0, 320 - i * 52, 240 - i * 38, i * 0.8, i * 0.8 + PI * 1.45);
  }
  fill(88, 28, 135); stroke('#fde047'); strokeWeight(3);
  circle(0, 0, 66);
  pop();

  let mx = joyVec.x, my = joyVec.y;
  if (keysHeld['ArrowLeft'] || keyIsDown(LEFT_ARROW)) mx -= 1;
  if (keysHeld['ArrowRight'] || keyIsDown(RIGHT_ARROW)) mx += 1;
  if (keysHeld['ArrowUp'] || keyIsDown(UP_ARROW)) my -= 1;
  if (keysHeld['ArrowDown'] || keyIsDown(DOWN_ARROW)) my += 1;

  if (!vortex2D.cleared) {
    const px0 = width * vortex2D.playerX;
    const py0 = height * vortex2D.playerY;
    const dx = cx - px0, dy = cy - py0;
    const dist = Math.hypot(dx, dy) || 1;
    const pull = dist < 240 ? 0.144 : 0.066;

    vortex2D.playerX += mx * 0.66 * dt + (dx / dist) * pull * dt + vortex2D.knockbackX;
    vortex2D.playerY += my * 0.66 * dt + (dy / dist) * pull * dt + vortex2D.knockbackY;
    vortex2D.knockbackX *= Math.pow(0.82, dt * 60);
    vortex2D.knockbackY *= Math.pow(0.82, dt * 60);
    vortex2D.playerX = constrain(vortex2D.playerX, 0.1, 0.9);
    vortex2D.playerY = constrain(vortex2D.playerY, 0.18, 0.88);

    timers.vortexSec -= dt;
    if (timers.vortexSec <= 0) {
      vortex2D.cleared = true;
      vortex2D.clearTimerSec = 0.92;
      score += 120;
      AudioEngine.sfxCorrect();
    }

    if (timers.vortexOrbCooldownSec > 0) timers.vortexOrbCooldownSec -= dt;
    else {
      timers.vortexOrbCooldownSec = 0.8;
      const a = Math.random() * Math.PI * 2;
      vortex2D.orbs.push({
        x: cx + Math.cos(a) * 120,
        y: cy + Math.sin(a) * 90,
        r: 18,
        lifeSec: 4.3
      });
    }
  }

  const px = width * vortex2D.playerX;
  const py = height * vortex2D.playerY;

  for (let i = vortex2D.shots.length - 1; i >= 0; i--) {
    const s = vortex2D.shots[i];
    s.x += s.vx * dt * 60; s.y += s.vy * dt * 60;
    fill('#38bdf8'); stroke('#fff'); strokeWeight(2);
    circle(s.x, s.y, 16);

    let hit = false;
    for (let j = vortex2D.orbs.length - 1; j >= 0; j--) {
      if (Math.hypot(s.x - vortex2D.orbs[j].x, s.y - vortex2D.orbs[j].y) < vortex2D.orbs[j].r + 12) {
        spawnVortexParticles(vortex2D.orbs[j].x, vortex2D.orbs[j].y, '#c084fc', 10);
        vortex2D.orbs.splice(j, 1);
        score += 25;
        hit = true;
        break;
      }
    }
    if (!hit && !vortex2D.cleared && Math.hypot(s.x - cx, s.y - cy) < 52) {
      vortex2D.coreHP--;
      score += 30;
      spawnVortexParticles(cx, cy, '#fde047', 12);
      hit = true;
      if (vortex2D.coreHP <= 0) {
        vortex2D.cleared = true;
        vortex2D.clearTimerSec = 0.92;
        score += 120;
        AudioEngine.sfxCorrect();
      }
    }
    if (hit || s.x < -40 || s.x > width + 40 || s.y < -40 || s.y > height + 40) {
      vortex2D.shots.splice(i, 1);
    }
  }

  for (let i = vortex2D.orbs.length - 1; i >= 0; i--) {
    const orb = vortex2D.orbs[i];
    orb.lifeSec -= dt;
    const dx = px - orb.x, dy = py - orb.y;
    const d = Math.hypot(dx, dy) || 1;
    orb.x += (dx / d) * 264 * dt;
    orb.y += (dy / d) * 264 * dt;
    fill('#c084fc'); stroke('#fef08a'); strokeWeight(2.5);
    circle(orb.x, orb.y, orb.r * 2);

    if (!vortex2D.cleared && d < orb.r + 22) {
      vortex2D.orbs.splice(i, 1);
      if (timers.playerInvulnSec <= 0) {
        timers.playerInvulnSec = 1.08;
        timers.vortexBlindSec = 1.58;
        syncBlurClass();
        const pushAng = Math.random() * Math.PI * 2;
        vortex2D.knockbackX = Math.cos(pushAng) * 0.085;
        vortex2D.knockbackY = Math.sin(pushAng) * 0.075;
        spawnVortexParticles(px, py, '#f43f5e', 14);
        AudioEngine.sfxWrong();
      }
    } else if (orb.lifeSec <= 0) {
      vortex2D.orbs.splice(i, 1);
    }
  }

  for (let i = vortex2D.particles.length - 1; i >= 0; i--) {
    const pt = vortex2D.particles[i];
    pt.x += pt.vx * dt * 60; pt.y += pt.vy * dt * 60; pt.life -= dt;
    fill(pt.col); noStroke(); circle(pt.x, pt.y, 7);
    if (pt.life <= 0) vortex2D.particles.splice(i, 1);
  }

  push();
  translate(px, py);
  fill(selectedOutfit.color); stroke('#fde047'); strokeWeight(3);
  triangle(-22, 26, 22, 26, 0, -24);
  fill('#fff1f2'); circle(0, -32, 28);
  pop();

  const secLeft = Math.max(0, Math.ceil(timers.vortexSec));
  drawOutlinedText(
    `🌀 2D 墨水漩渦｜核心 HP ${Math.max(0, vortex2D.coreHP)}/${vortex2D.coreMaxHP}｜倒數 ${secLeft}s（撐過/擊散噴出 +120 分）`,
    width / 2, 96, 20, '#e0f2fe'
  );

  shootBtnRect = { x: width / 2 - 140, y: height - 92, w: 280, h: 62 };
  fill('#7c3aed'); stroke('#fde047'); strokeWeight(3);
  rect(shootBtnRect.x, shootBtnRect.y, shootBtnRect.w, shootBtnRect.h, 16);
  drawOutlinedText('⚡ 打擊漩渦 [空白鍵]', width / 2, shootBtnRect.y + 31, 21, '#fff');

  if (timers.vortexBlindSec > 0) {
    fill(15, 23, 42, 125);
    rect(0, 0, width, height);
    drawOutlinedText('💧 被吸中震飛！短暫模糊中，快射擊核心！', width / 2 + sin(frameCount * 0.7) * 10, height * 0.5, 26, '#fde047');
  }

  if (vortex2D.cleared) {
    drawOutlinedText('💎 墨水漩渦解除！噴出 +120 分，跳回 3D 畫面…', width / 2, height * 0.25, 32, '#4ade80');
    vortex2D.clearTimerSec -= dt;
    if (vortex2D.clearTimerSec <= 0) {
      timers.vortexSec = 0;
      vortex2D.orbs = [];
      vortex2D.shots = [];
      timers.prankBannerSec = 4.0;
      prankBannerText = '💎 墨水漩渦完成打擊！噴出 +120 分並回到 3D 校園！';
      subState = 'ROAM';
    }
  }
  pop();
}

function updateMovement() {
  let dx = joyVec.x, dz = joyVec.y;
  if (keysHeld['ArrowLeft'] || keyIsDown(LEFT_ARROW)) dx -= 1;
  if (keysHeld['ArrowRight'] || keyIsDown(RIGHT_ARROW)) dx += 1;
  if (keysHeld['ArrowUp'] || keyIsDown(UP_ARROW)) dz -= 1;
  if (keysHeld['ArrowDown'] || keyIsDown(DOWN_ARROW)) dz += 1;
  const mag = Math.hypot(dx, dz);
  if (mag > 0.05) ThreeStage.movePlayerBy(dx / Math.max(1, mag), dz / Math.max(1, mag), 0.62);
}

function drawCompactHUD() {
  fill(30, 14, 72, 225); stroke('#fde047'); strokeWeight(2.5); rect(14, 14, 310, 52, 16);
  textAlign(LEFT, CENTER);
  drawOutlinedText(`${playerName}｜${'❤️'.repeat(max(0, lives))}｜${score}分`, 28, 40, 17, '#fde047');
  textAlign(CENTER, CENTER);
}

function drawHUD() {
  const clearedCount = npcCleared.filter(Boolean).length;
  const w = min(width - 210, 620);
  fill(30, 14, 72, 225); stroke('#fde047'); strokeWeight(2.5); rect(14, 14, w, 54, 16);
  textAlign(LEFT, CENTER);
  const label = `${playerName}｜分數 ${score}｜${'❤️'.repeat(max(0, lives))}｜封印 ${clearedCount}/${REQUIRED_CLEAR_COUNT}（共 10 位）`;
  drawOutlinedText(label, 28, 41, 19, '#fde047');
  textAlign(CENTER, CENTER);
}

function drawMiniMap() {
  const snap = ThreeStage.getWorldSnapshot(), size = 148, mx = width - size - 16, my = 72, span = snap.bounds * 2;
  fill(15, 23, 42, 220); stroke('#fde047'); strokeWeight(2.5); rect(mx, my, size, size, 14);
  QUESTIONERS.forEach((q, i) => {
    const nx = mx + ((q.worldPos.x + snap.bounds) / span) * (size - 24) + 12;
    const ny = my + ((q.worldPos.z + snap.bounds) / span) * (size - 24) + 12;
    fill(npcCleared[i] ? '#4ade80' : (q.color || '#f97316'));
    stroke('#090d1a'); strokeWeight(2);
    circle(nx, ny, 11);
  });
  const px = mx + ((snap.player.x + snap.bounds) / span) * (size - 24) + 12;
  const py = my + ((snap.player.z + snap.bounds) / span) * (size - 24) + 12;
  fill(selectedOutfit.color); stroke('#ffffff'); strokeWeight(2); circle(px, py, 12);
}

function drawNearbyPrompt() {
  const idx = ThreeStage.getNearestQuestioner(6.4), bw = min(width - 44, 860), bx = (width - bw) / 2, by = height - 162;
  fill(49, 16, 107, 245); stroke('#fde047'); strokeWeight(4); rect(bx, by, bw, 76, 18);
  if (idx === -1) {
    const hasMissingCabin = typeof ThreeStage.hasCabinMesh === 'function'
      ? QUESTIONERS.some((_, i) => !ThreeStage.hasCabinMesh(i))
      : false;
    const msg = hasMissingCabin
      ? '⚠️ 偵測到部分小木屋 3D 模型未掛載（小地圖仍可定位），可先靠近教授點按 [空白鍵] 挑戰'
      : '160×160 書卷園區出發！10 位教授中任 4 位過關即可達成任務';
    drawOutlinedText(msg, width / 2, by + 38, hasMissingCabin ? 18 : 21, '#fef08a');
    return;
  }
  const q = QUESTIONERS[idx];
  drawOutlinedText(npcCleared[idx] ? `✨ ${q.name}（${q.zone}）已解鎖！` : `🏠 按 [空白鍵] 或點擊此處挑戰 ${q.name}（${q.role}）`, width / 2, by + 38, 24, '#fffbeb');
}

function prepareCardPick() { cardOrder = [0, 1, 2]; }

function handleInteractAction() {
  if (sceneState !== 'STAGE') return;
  if (subState === 'ROAM') {
    const idx = ThreeStage.getNearestQuestioner(6.4);
    if (idx !== -1 && !npcCleared[idx]) {
      activeNpcIndex = idx; catVisibleInModal = false; showHintText = ''; resetChineseCheckState();
      prepareCardPick(); subState = 'CARD_PICK'; lockInteract(200); AudioEngine.sfxDraw();
    }
  } else if (subState === 'FEEDBACK') advanceAfterFeedback();
}

function maybeTriggerPrank(dt) {
  if (subState !== 'ROAM' || activeSurpriseMode !== 'NONE') return;
  if (timers.prankCooldownSec > 0) { timers.prankCooldownSec -= dt; return; }
  if (timers.vortexCooldownSec > 0) timers.vortexCooldownSec -= dt;

  const moving = Math.hypot(joyVec.x, joyVec.y) > 0.15 || keysHeld['ArrowUp'] || keysHeld['ArrowDown'] || keysHeld['ArrowLeft'] || keysHeld['ArrowRight'];
  if (moving && Math.random() < 0.27 * dt) {
    timers.prankCooldownSec = 40;
    timers.vortexCooldownSec = Math.max(timers.vortexCooldownSec, 30);
    timers.prankBannerSec = 4.3;
    activeSurpriseMode = 'STAR_RESONANCE';
    resonanceCardSlot = floor(Math.random() * 3);
    prankBannerText = '🌟 星辰共鳴！下一輪有一張發光「高難度挑戰牌」（+360 分 / 錯扣 2 血）';
    AudioEngine.sfxCorrect();
  }
}

function maybeTriggerVortex(dt) {
  if (subState !== 'ROAM' || timers.prankBannerSec > 2.5) return;
  if (timers.vortexCooldownSec > 0) { timers.vortexCooldownSec -= dt; return; }
  if (timers.prankCooldownSec > 23.3) return;

  const moving = Math.hypot(joyVec.x, joyVec.y) > 0.15 || keysHeld['ArrowUp'] || keysHeld['ArrowDown'] || keysHeld['ArrowLeft'] || keysHeld['ArrowRight'];
  if (moving && Math.random() < 0.288 * dt) {
    timers.vortexCooldownSec = 70;
    timers.prankCooldownSec = Math.max(timers.prankCooldownSec, 31.6);
    enterVortex2D();
  }
}

function drawPrankBanner() {
  if (timers.prankBannerSec <= 0 || !prankBannerText) return;
  const bw = min(width - 48, 740), bx = (width - bw) / 2, by = 78;
  fill(30, 27, 75, 238); stroke('#fde047'); strokeWeight(2.5); rect(bx, by, bw, 44, 12);
  drawOutlinedText(prankBannerText, width / 2, by + 22, 17, '#fef08a');
}

function maybeTriggerDarkMage(dt) {
  if (darkMageEncountered) return;
  if (timers.mageWarmupSec > 0) { timers.mageWarmupSec -= dt; return; }
  if (ThreeStage.getNearestQuestioner(9.0) !== -1) return;
  const moving = Math.hypot(joyVec.x, joyVec.y) > 0.15 || keysHeld['ArrowUp'] || keysHeld['ArrowDown'] || keysHeld['ArrowLeft'] || keysHeld['ArrowRight'];
  if (moving && Math.random() < 0.84 * dt) {
    darkMageEncountered = true;
    timers.mageWarningSec = 2.0;
    subState = 'MAGE_WARNING';
    AudioEngine.sfxWrong();
  }
}

function drawMageWarning(dt) {
  const progress = 1 - timers.mageWarningSec / 2.0;
  fill(5, 3, 14, Math.min(242, Math.floor(145 + progress * 97))); rect(0, 0, width, height);
  drawOutlinedText('⚠️ 黑暗氣息逼近…', width / 2, height * 0.38, 48, '#f43f5e');
  drawOutlinedText('壞魔法師即將在 3D 現身並攻擊！準備連按 [空白鍵]！', width / 2, height * 0.51, 28, '#fde047');
  drawOutlinedText(`倒數 ${Math.max(1, Math.ceil(timers.mageWarningSec))} 秒`, width / 2, height * 0.62, 26, '#e2e8f0');
  timers.mageWarningSec -= dt;
  if (timers.mageWarningSec <= 0) {
    mageHP = mageMaxHP;
    timers.mageAttackCooldownSec = 1.58;
    timers.playerInvulnSec = 1.08;
    subState = 'DARK_MAGE';
    ThreeStage.spawnDarkMage();
  }
}

function drawDarkMageBattle(dt) {
  if (timers.mageAttackCooldownSec > 0) timers.mageAttackCooldownSec -= dt;
  else {
    timers.mageAttackCooldownSec = 1.75;
    ThreeStage.spawnEnemyMagic();
  }
  ThreeStage.stepCombat(
    () => {
      if (subState !== 'DARK_MAGE') return;
      mageHP--; score += 40; AudioEngine.sfxCorrect();
      if (typeof ThreeStage.triggerMageHitFlash === 'function') ThreeStage.triggerMageHitFlash();
      if (mageHP <= 0) {
        GameRuntime.cleanupTransientEffects({ keysHeld, vortex2D, threeStage: ThreeStage, onBlurChange: syncBlurClass });
        lockInteract(260);
        score += 200;
        feedbackIsGood = true;
        feedbackText = '太棒了！你連射魔法擊退壞魔法師（+400 分，本局已不再出現）！';
        subState = 'FEEDBACK';
      }
    },
    () => {
      if (subState !== 'DARK_MAGE' || timers.playerInvulnSec > 0) return;
      lives--; timers.playerInvulnSec = 1.25; AudioEngine.sfxWrong();
      if (lives <= 0) {
        GameRuntime.cleanupTransientEffects({ keysHeld, vortex2D, threeStage: ThreeStage, onBlurChange: syncBlurClass });
        finishGame(false);
      }
    }
  );
  if (subState !== 'DARK_MAGE') return;
  const bw = min(width - 40, 720), bx = (width - bw) / 2, by = 128;
  fill(49, 16, 107, 232); stroke('#f43f5e'); strokeWeight(3); rect(bx, by, bw, 88, 18);
  drawOutlinedText(`😈 壞魔法師主動攻擊中！連按 [空白鍵] 射擊（HP ${mageHP}/${mageMaxHP}）`, width / 2, by + 28, 19, '#fde047');
  const barW = bw - 60, barX = bx + 30, barY = by + 54;
  fill('#1e1b4b'); rect(barX, barY, barW, 20, 10); fill('#f43f5e'); rect(barX, barY, barW * Math.max(0, mageHP / mageMaxHP), 20, 10);
  shootBtnRect = { x: width / 2 - 135, y: height - 106, w: 270, h: 64 };
  fill('#7c3aed'); stroke('#fde047'); strokeWeight(3); rect(shootBtnRect.x, shootBtnRect.y, shootBtnRect.w, shootBtnRect.h, 16);
  drawOutlinedText('⚡ 發射魔法 [空白鍵]', width / 2, shootBtnRect.y + 32, 22, '#fff');
}

function drawCardPickModal() {
  fill(15, 8, 38, 225); rect(0, 0, width, height);
  const q = balancedQuestioners[activeNpcIndex];
  drawOutlinedText(`${q.name}（${q.zone}）— 挑一張魔法牌隨機抽題！`, width / 2, height * 0.18, 30, '#fde047');
  const subtitle = activeSurpriseMode === 'STAR_RESONANCE'
    ? `🌟 星辰共鳴中！發光牌為「高難度挑戰」（+360 分 / 錯扣 2 血）｜連擊：${npcStreak[activeNpcIndex]} / 2`
    : `目前連擊：${npcStreak[activeNpcIndex]} / 2`;
  drawOutlinedText(subtitle, width / 2, height * 0.25, 20, '#67e8f9');

  cardRects = [];
  const cw = min(185, width * 0.28), ch = cw * 1.42, gap = 26, startX = (width - (cw * 3 + gap * 2)) / 2, y = height * 0.54 - ch / 2;
  for (let i = 0; i < 3; i++) {
    const cardId = cardOrder[i], x = startX + i * (cw + gap); cardRects.push({ x, y, w: cw, h: ch, idx: cardId, slot: i });
    const hover = mouseX >= x && mouseX <= x + cw && mouseY >= y && mouseY <= y + ch;
    const isHighlighted = activeSurpriseMode === 'STAR_RESONANCE' && i === resonanceCardSlot;
    fill(hover ? '#7c3aed' : (isHighlighted ? '#581c87' : '#31106b'));
    stroke(isHighlighted ? '#fb7185' : '#fde047');
    strokeWeight(isHighlighted ? 5 : 4);
    rect(x, y + (hover ? -12 : 0), cw, ch, 20);
    const icon = isHighlighted ? '🔥' : '✦';
    drawOutlinedText(icon, x + cw / 2, y + (hover ? -12 : 0) + ch * 0.43, 54, '#fde047');
    drawOutlinedText(isHighlighted ? '高難度挑戰' : `符印 #${cardId + 1}`, x + cw / 2, y + (hover ? -12 : 0) + ch - 34, isHighlighted ? 19 : 22, '#ffffff');
  }
}

function pickCardAndDrawQuestion(cardIdx, slot = 0) {
  AudioEngine.sfxDraw();
  const isGlowingChallenge = activeSurpriseMode === 'STAR_RESONANCE' && slot === resonanceCardSlot;

  const qSet = balancedQuestioners[activeNpcIndex].questions;
  let used = usedQuestionIdx[activeNpcIndex] || [];
  let available = qSet.map((_, i) => i).filter((i) => !used.includes(i));
  if (available.length === 0) {
    used = [];
    available = qSet.map((_, i) => i);
  }
  const offset = (cardIdx + npcStreak[activeNpcIndex] * 2 + (isGlowingChallenge ? 1 : 0)) % available.length;
  const qIdx = available[(Math.floor(Math.random() * available.length) + offset) % available.length];
  usedQuestionIdx[activeNpcIndex] = [...used, qIdx];

  const prepared = shuffleQuestionOptionsLocal(qSet[qIdx]);
  currentQuestion = {
    ...prepared,
    __hardChallenge: isGlowingChallenge,
    __rewardScore: isGlowingChallenge ? 360 : 150,
    __penaltyLives: isGlowingChallenge ? 2 : 1
  };
  if (isGlowingChallenge) {
    activeSurpriseMode = 'NONE';
    resonanceCardSlot = -1;
  }
  catVisibleInModal = false; showHintText = ''; resetChineseCheckState();
  subState = 'QUESTION';
}

function drawLyingCatBig(x, y, msg) {
  const tailWag = sin(frameCount * 0.14) * 14;
  push(); translate(x, y);
  noFill(); stroke('#fdba74'); strokeWeight(10); strokeCap(ROUND); bezier(45, 22, 85, 18 + tailWag, 102, -14 + tailWag, 92, -26 + tailWag);
  fill('#fffbeb'); stroke('#090d1a'); strokeWeight(4); ellipse(0, 22, 118, 56);
  fill('#fdba74'); triangle(-38, -2, -22, -40, -6, -6); triangle(-4, -6, 12, -40, 26, -2);
  fill('#fffbeb'); ellipse(-6, 2, 74, 58); fill('#090d1a'); noStroke(); circle(-20, 0, 7); circle(8, 0, 7); fill('#fb7185'); circle(-6, 9, 7);
  stroke('#090d1a'); strokeWeight(2.5); line(-48, 4, -28, 6); line(-48, 14, -28, 12); line(16, 6, 36, 4); line(16, 12, 36, 14);
  pop();
  const bw = 276, bh = 82, bx = x - bw / 2, by = y - 138;
  fill(254, 240, 138, 252); stroke('#090d1a'); strokeWeight(3); rect(bx, by, bw, bh, 16);
  drawWrappedInBox(`🐱 ${msg}`, bx, by, bw, bh, 15, '#090d1a');
}

function drawCheckDogBig(x, y, targetChar) {
  if (!targetChar) return;
  dogRunProgress = min(1, dogRunProgress + 0.095);
  const eased = 1 - Math.pow(1 - dogRunProgress, 3);
  const startX = width + 140;
  const dx = lerp(startX, x, eased);
  const hop = abs(sin(frameCount * 0.28)) * (1 - eased * 0.55) * 18;
  const tailWag = sin(frameCount * 0.42) * 22;

  const bw = 204, bh = 90, bx = dx - bw / 2, by = y - 172;
  fill(255, 241, 242, 254); stroke('#f472b6'); strokeWeight(4); rect(bx, by, bw, bh, 22);
  drawOutlinedText(`✨ 正確字：${targetChar}`, dx, by + bh / 2, 29, '#831843', '#fbcfe8', 2);

  const sparkle = sin(frameCount * 0.2) * 4;
  drawOutlinedText('✦', dx - 76, by + 16 + sparkle, 18, '#fde047', '#be185d', 2);
  drawOutlinedText('♡', dx + 78, by + 18 - sparkle, 18, '#fb7185', '#831843', 2);

  push(); translate(dx, y - hop);
  noFill(); stroke('#fb923c'); strokeWeight(9); strokeCap(ROUND);
  bezier(-42, 16, -78, 2 + tailWag, -92, -24 + tailWag, -76, -38 + tailWag);
  fill('#fff7ed'); stroke('#1e1b4b'); strokeWeight(4);
  ellipse(0, 22, 110, 54);
  fill('#fed7aa'); ellipse(0, 28, 62, 26);

  const legSwing = sin(frameCount * 0.32) * (1 - eased * 0.65) * 10;
  fill('#fdba74');
  rect(-34, 36, 16, 22 + legSwing, 8);
  rect(-10, 36, 16, 22 - legSwing, 8);
  rect(16, 36, 16, 22 + legSwing, 8);

  fill('#fff7ed'); ellipse(14, 0, 74, 62);
  fill('#f472b6');
  ellipse(-16, 6, 22, 42);
  ellipse(44, 6, 22, 42);
  fill('#fda4af'); noStroke();
  ellipse(-4, 10, 14, 9);
  ellipse(31, 10, 14, 9);

  fill('#1e1b4b');
  circle(2, -4, 9); circle(24, -4, 9);
  fill('#ffffff');
  circle(0, -7, 3.5); circle(22, -7, 3.5);
  fill('#fb7185');
  ellipse(13, 6, 12, 9);
  noFill(); stroke('#1e1b4b'); strokeWeight(2.5);
  arc(8, 12, 10, 8, 0, PI);
  arc(18, 12, 10, 8, 0, PI);
  fill('#fb7185'); noStroke();
  rect(9, 15, 10, 13, 6);
  pop();
}

function drawQuestionModal() {
  fill(15, 8, 38, 228); rect(0, 0, width, height);
  const q = balancedQuestioners[activeNpcIndex], isChinese = q.subject === 'ZH';
  const boxW = isChinese ? min(width * 0.94, 920) : min(width * 0.92, 760), boxH = min(height * 0.84, 580);
  const bx = (width - boxW) / 2, by = (height - boxH) / 2;

  fill('#1e1b4b'); stroke(currentQuestion.__hardChallenge ? '#fb7185' : '#fde047'); strokeWeight(4); rect(bx, by, boxW, boxH, 24);
  const headerTag = currentQuestion.__hardChallenge ? '🔥 高難度挑戰（+360 / 錯扣2血）｜' : '';
  drawOutlinedText(`${headerTag}連擊：${npcStreak[activeNpcIndex]} / 2 ｜ 提示剩餘：${2 - npcHintsUsed[activeNpcIndex]} 次`, bx + boxW * 0.36, by + 36, 18, '#fde047');
  drawOutlinedText(currentQuestion.prompt, bx + boxW * 0.36, by + 92, min(22, boxW * 0.028), '#ffffff');

  const labels = ['A', 'B', 'C', 'D'];
  const leftW = isChinese ? boxW * 0.62 : boxW - 64;
  optionRects = [];
  currentQuestion.options.forEach((opt, i) => {
    const oy = by + 142 + i * 64;
    optionRects.push({ x: bx + 28, y: oy, w: leftW - 24, h: 52, idx: i });
    const hover = mouseX >= bx + 28 && mouseX <= bx + 28 + leftW - 24 && mouseY >= oy && mouseY <= oy + 52;
    fill(hover ? '#ec4899' : '#312e81'); stroke(hover ? '#fde047' : '#a5b4fc'); strokeWeight(3); rect(bx + 28, oy, leftW - 24, 52, 14);
    drawOutlinedText(`${labels[i] || i + 1}. ${opt}`, bx + 28 + (leftW - 24) / 2, oy + 26, 20, '#fffbeb');
  });

  writePadRect = null; clearPadRect = null; selfCheckBtnRect = null; selfCheckRightRect = null; selfCheckWrongRect = null;
  if (isChinese) {
    const px = bx + leftW + 14, py = by + 122, pw = boxW - leftW - 42, ph = 166;
    writePadRect = { x: px, y: py, w: pw, h: ph };
    const borderCol = chineseSelfGrade === 'right' ? '#4ade80' : chineseSelfGrade === 'wrong' ? '#f43f5e' : chineseInspectionStarted ? '#38bdf8' : '#f59e0b';
    fill('#fefce8'); stroke(borderCol); strokeWeight(3); rect(px, py, pw, ph, 16);

    const statusLabel = !chineseInspectionStarted
      ? '✍️ 寫完後按下方「開始檢核」讓狗狗舉字'
      : chineseSelfGrade === 'right'
        ? '✅ 已勾選寫對（仍需選對選項）'
        : chineseSelfGrade === 'wrong'
          ? '❌ 已勾選沒寫對（結算扣血）'
          : '🐶 萌狗已舉出參考字，請勾選寫對或沒寫對';
    drawOutlinedText(statusLabel, px + pw / 2, py - 18, 14, borderCol);

    push(); stroke('#0f172a'); strokeWeight(8); strokeCap(ROUND); strokeJoin(ROUND); noFill();
    for (const st of writeStrokes) { beginShape(); for (const pt of st) vertex(pt.x, pt.y); endShape(); }
    if (currentStroke.length) { beginShape(); for (const pt of currentStroke) vertex(pt.x, pt.y); endShape(); }
    pop();

    selfCheckBtnRect = { x: px, y: py + ph + 8, w: pw, h: 36 };
    fill(chineseInspectionStarted ? '#0369a1' : '#7c3aed');
    stroke('#fde047'); strokeWeight(2);
    rect(selfCheckBtnRect.x, selfCheckBtnRect.y, selfCheckBtnRect.w, selfCheckBtnRect.h, 10);
    drawOutlinedText(chineseInspectionStarted ? '🐶 萌狗已舉出參考字' : '🔍 開始檢核（萌狗舉字）', selfCheckBtnRect.x + pw / 2, selfCheckBtnRect.y + 18, 14, '#fff');

    const gap = 8, halfW = (pw - gap) / 2;
    selfCheckRightRect = { x: px, y: py + ph + 50, w: halfW, h: 36 };
    selfCheckWrongRect = { x: px + halfW + gap, y: py + ph + 50, w: halfW, h: 36 };

    fill(chineseSelfGrade === 'right' ? '#15803d' : '#1e293b');
    stroke(chineseSelfGrade === 'right' ? '#86efac' : '#fde047'); strokeWeight(2);
    rect(selfCheckRightRect.x, selfCheckRightRect.y, selfCheckRightRect.w, selfCheckRightRect.h, 10);
    drawOutlinedText(chineseSelfGrade === 'right' ? '☑ 寫對了' : '☐ 寫對了', selfCheckRightRect.x + halfW / 2, selfCheckRightRect.y + 18, 14, chineseInspectionStarted ? '#fff' : '#94a3b8');

    fill(chineseSelfGrade === 'wrong' ? '#b91c1c' : '#1e293b');
    stroke(chineseSelfGrade === 'wrong' ? '#fca5a5' : '#f43f5e'); strokeWeight(2);
    rect(selfCheckWrongRect.x, selfCheckWrongRect.y, selfCheckWrongRect.w, selfCheckWrongRect.h, 10);
    drawOutlinedText(chineseSelfGrade === 'wrong' ? '☑ 沒寫對' : '☐ 沒寫對', selfCheckWrongRect.x + halfW / 2, selfCheckWrongRect.y + 18, 14, chineseInspectionStarted ? '#fff' : '#94a3b8');

    clearPadRect = { x: px, y: py + ph + 92, w: pw, h: 34 };
    fill('#334155'); stroke('#94a3b8'); strokeWeight(2); rect(clearPadRect.x, clearPadRect.y, clearPadRect.w, clearPadRect.h, 10);
    drawOutlinedText('清除重寫', clearPadRect.x + clearPadRect.w / 2, clearPadRect.y + 17, 14, '#fff');

    if (revealChineseAnswer && currentQuestion.targetChar) {
      drawCheckDogBig(min(width - 115, bx + boxW + 14), by + 188, currentQuestion.targetChar);
    }
  }

  const hw = 240, hh = 46, hx = bx + boxW * 0.36 - hw / 2, hy = by + boxH - 64;
  hintBoxRect = { x: hx, y: hy, w: hw, h: hh };
  fill('#f59e0b'); stroke('#fef08a'); strokeWeight(3); rect(hx, hy, hw, hh, 14);
  drawOutlinedText('🐱 呼叫 Mochi 提示', hx + hw / 2, hy + hh / 2, 19, '#090d1a', '#fef08a', 2);
  if (catVisibleInModal && showHintText) drawLyingCatBig(min(width - 140, bx + boxW + 20), by + boxH - 36, showHintText);
}

function buildMeaningHint(question, subject) {
  const targetChar = String(question?.targetChar || '').trim();
  if (subject === 'ZH' && targetChar && DEFINITION_HINTS[targetChar]) {
    return DEFINITION_HINTS[targetChar];
  }
  const ansText = String(question?.options?.[question.answer] || '').trim().toLowerCase();
  if (ansText && DEFINITION_HINTS[ansText]) {
    return DEFINITION_HINTS[ansText];
  }
  const explain = String(question?.explain || '').trim();
  const explainLeaks =
    (ansText && ansText.length >= 2 && explain.toLowerCase().includes(ansText)) ||
    (subject === 'ZH' && targetChar && explain.includes(targetChar));
  if (explain && !explainLeaks) return explain;
  return subject === 'ZH'
    ? '留意這個字常出現在哪種語境或成語搭配，先推敲意思再下筆。'
    : '先理解句子的核心含義與詞性，再比對選項哪個最貼切。';
}

function sanitizeHint(hintText, question, subject) {
  const ansText = String(question?.options?.[question.answer] || '').trim();
  const targetChar = String(question?.targetChar || '').trim();
  const text = String(hintText || '').trim();
  const leaksAnswer =
    (ansText && ansText.length >= 2 && text.toLowerCase().includes(ansText.toLowerCase())) ||
    (subject === 'ZH' && targetChar && text.includes(targetChar));
  if (!text || leaksAnswer) return buildMeaningHint(question, subject);
  return text;
}

function triggerCatHint() {
  if (sceneState !== 'STAGE' || subState !== 'QUESTION' || !currentQuestion) return;
  catVisibleInModal = true; const used = npcHintsUsed[activeNpcIndex];
  if (used >= 2) { showHintText = '本關兩次提示都用完囉！'; AudioEngine.sfxClick(); return; }
  const q = balancedQuestioners[activeNpcIndex];
  const rawHint = used === 0
    ? buildMeaningHint(currentQuestion, q?.subject)
    : (currentQuestion.hints?.[1] || currentQuestion.hints?.[0] || buildMeaningHint(currentQuestion, q?.subject));
  showHintText = sanitizeHint(rawHint, currentQuestion, q?.subject);
  npcHintsUsed[activeNpcIndex]++; AudioEngine.sfxHint();
}

function applyAnswerResult(optIdx) {
  const reward = currentQuestion.__rewardScore || 150;
  const penalty = currentQuestion.__penaltyLives || 1;
  if (optIdx === currentQuestion.answer) {
    score += reward; npcStreak[activeNpcIndex]++; feedbackIsGood = true; AudioEngine.sfxCorrect();
    if (npcStreak[activeNpcIndex] >= 2) {
      npcCleared[activeNpcIndex] = true; usedQuestionIdx[activeNpcIndex] = [];
      ThreeStage.updateClearedState(npcCleared);
      feedbackText = currentQuestion.__hardChallenge
        ? `🔥 高難度挑戰成功！+${reward} 分並解除 ${QUESTIONERS[activeNpcIndex].name} 封印！`
        : `太厲害了！解除 ${QUESTIONERS[activeNpcIndex].name} 的封印（${npcCleared.filter(Boolean).length}/${REQUIRED_CLEAR_COUNT}）！`;
    } else {
      feedbackText = currentQuestion.__hardChallenge
        ? `🔥 高難度答對（+${reward} 分）！再抽一張牌完成第 2 題！`
        : '答對了（1/2）！再抽一張魔法牌完成第 2 題！';
    }
  } else {
    lives -= penalty; npcStreak[activeNpcIndex] = 0; usedQuestionIdx[activeNpcIndex] = [];
    feedbackIsGood = false; AudioEngine.sfxWrong();
    feedbackText = currentQuestion.__hardChallenge
      ? `💥 高難度挑戰失敗，扣 ${penalty} 血並重置連擊！`
      : `選項不正確，扣 ${penalty} 血並重置連擊。${currentQuestion.explain}`;
  }
  subState = 'FEEDBACK'; lockInteract(220);
}

function answerQuestion(optIdx) {
  if (!currentQuestion) return;
  const q = balancedQuestioners[activeNpcIndex];
  if (q.subject === 'ZH') {
    const guard = GameRuntime.evaluateStrokesGuard(writeStrokes, writePadRect?.w || 160, writePadRect?.h || 160);
    if (!guard.ok) {
      catVisibleInModal = true;
      showHintText = guard.reason;
      AudioEngine.sfxWrong();
      return;
    }
    if (!chineseInspectionStarted) {
      chineseInspectionStarted = true; revealChineseAnswer = true; catVisibleInModal = true;
      showHintText = '萌狗已經跑出來舉字囉！對照完請勾選「寫對了」或「沒寫對」再作答！';
      AudioEngine.sfxWrong(); return;
    }
    if (!chineseSelfGrade) {
      revealChineseAnswer = true; catVisibleInModal = true;
      showHintText = `請先勾選萌狗舉出的「${currentQuestion.targetChar || ''}」是寫對了還是沒寫對！`;
      AudioEngine.sfxWrong(); return;
    }
    if (chineseSelfGrade === 'wrong') {
      const penalty = currentQuestion.__penaltyLives || 1;
      lives -= penalty; npcStreak[activeNpcIndex] = 0; usedQuestionIdx[activeNpcIndex] = [];
      feedbackIsGood = false; AudioEngine.sfxWrong();
      feedbackText = `自我檢核為「沒寫對」，扣 ${penalty} 血並重置連擊。參考字「${currentQuestion.targetChar || ''}」：${currentQuestion.explain}`;
      subState = 'FEEDBACK'; lockInteract(220); return;
    }
  }
  applyAnswerResult(optIdx);
}

function drawFeedbackModal() {
  fill(15, 8, 38, 230); rect(0, 0, width, height);
  drawOutlinedText(feedbackIsGood ? '✨ 魔法考驗通過！' : '💥 魔力反噬！', width / 2, height * 0.34, 42, feedbackIsGood ? '#4ade80' : '#fb7185');
  drawOutlinedText(feedbackText, width / 2, height * 0.49, 25, '#fffbeb');
  drawOutlinedText('按 [空白鍵] 或點擊繼續', width / 2, height * 0.64, 22, '#fde047');
}

function advanceAfterFeedback() {
  if (lives <= 0) { finishGame(false); return; }
  if (npcCleared.filter(Boolean).length >= REQUIRED_CLEAR_COUNT) { finishGame(true); return; }
  if (activeNpcIndex !== -1 && feedbackIsGood && !npcCleared[activeNpcIndex]) {
    catVisibleInModal = false; showHintText = ''; resetChineseCheckState();
    prepareCardPick(); subState = 'CARD_PICK'; lockInteract(200); AudioEngine.sfxDraw();
  } else {
    if (activeNpcIndex !== -1) ThreeStage.stepOutOfCabin(activeNpcIndex);
    activeNpcIndex = -1; subState = 'ROAM'; lockInteract(200);
  }
}

function finishGame(isWin) {
  sceneState = 'ENDING'; syncP5PointerEvents();
  GameRuntime.cleanupTransientEffects({ keysHeld, vortex2D, threeStage: ThreeStage, onBlurChange: syncBlurClass });
  timers.vortexBlindSec = 0;
  document.getElementById('touch-controls').classList.remove('active');
  document.getElementById('ending-modal').classList.remove('hidden');
  ThreeStage.setEnding(isWin ? 'win' : 'lose'); AudioEngine.setBGM(isWin ? 'win' : 'lose');
  document.getElementById('ending-title').textContent = isWin ? '🎉 成功結局：達成 4 位教授封印！' : '🌫️ 失敗結局：文法霧霾籠罩學院';
  document.getElementById('ending-desc').textContent = isWin ? `${playerName} 已完成至少 4 位教授的考驗！` : `${playerName} 的魔力耗盡了，再試一次一定能過關！`;
  document.getElementById('ending-stats').innerHTML = `<div>冒險者：${playerName}</div><div>服裝：${selectedOutfit.name}</div><div>最終分數：${score}</div><div>解除封印：${npcCleared.filter(Boolean).length} / ${REQUIRED_CLEAR_COUNT}（共 10 位）</div>`;
}

function restartGame() {
  score = 0; lives = 4;
  npcCleared = QUESTIONERS.map(() => false); npcStreak = QUESTIONERS.map(() => 0); npcHintsUsed = QUESTIONERS.map(() => 0);
  usedQuestionIdx = {}; activeNpcIndex = -1; currentQuestion = null;
  catVisibleInModal = false; showHintText = ''; resetChineseCheckState();
  darkMageEncountered = false; interactLockUntil = 0;
  timers = GameRuntime.createTimers();
  prankBannerText = '';
  activeSurpriseMode = 'NONE'; resonanceCardSlot = -1;
  GameRuntime.cleanupTransientEffects({ keysHeld, vortex2D, threeStage: ThreeStage, onBlurChange: syncBlurClass });

  const finalizeBank = () => {
    refreshBalancedQuestionBank();
    setupPracticeUI();
  };
  if (!csvLoadedOnce && typeof window.loadQuestionsFromCSV === 'function') {
    window.loadQuestionsFromCSV('./data/questions.csv').then((ok) => {
      csvLoadedOnce = Boolean(ok);
      finalizeBank();
    });
  } else {
    finalizeBank();
  }

  ThreeStage.resetPlayerWorld();
  ensureCabinsNoOverlap();
  ThreeStage.updateClearedState(npcCleared);
  ThreeStage.setEnding(null);

  document.getElementById('ending-modal').classList.add('hidden');
  document.getElementById('touch-controls').classList.remove('active');
  document.getElementById('intro-modal').classList.remove('hidden');

  selectedOutfit = OUTFIT_POOL[0];
  document.querySelectorAll('.outfit-btn').forEach((b, idx) => b.classList.toggle('active', idx === 0));
  ThreeStage.setOutfit(selectedOutfit);
  drawAvatarPreview();

  sceneState = 'INTRO';
  subState = 'ROAM';
  syncP5PointerEvents();
  AudioEngine.setBGM('intro');
}

function mousePressed() {
  if (sceneState !== 'STAGE' || !canInteract() || subState === 'MAGE_WARNING') return;
  if (subState === 'DARK_MAGE' || subState === 'VORTEX_2D') {
    if (shootBtnRect && mouseX >= shootBtnRect.x && mouseX <= shootBtnRect.x + shootBtnRect.w && mouseY >= shootBtnRect.y && mouseY <= shootBtnRect.y + shootBtnRect.h) triggerShootMagic();
    return;
  }
  if (subState === 'CARD_PICK') {
    for (const c of cardRects) if (mouseX >= c.x && mouseX <= c.x + c.w && mouseY >= c.y && mouseY <= c.y + c.h) { pickCardAndDrawQuestion(c.idx, c.slot); return; }
  } else if (subState === 'QUESTION') {
    if (selfCheckBtnRect && mouseX >= selfCheckBtnRect.x && mouseX <= selfCheckBtnRect.x + selfCheckBtnRect.w && mouseY >= selfCheckBtnRect.y && mouseY <= selfCheckBtnRect.y + selfCheckBtnRect.h) {
      const guard = GameRuntime.evaluateStrokesGuard(writeStrokes, writePadRect?.w || 160, writePadRect?.h || 160);
      if (!guard.ok) {
        catVisibleInModal = true; showHintText = guard.reason; AudioEngine.sfxWrong(); return;
      }
      chineseInspectionStarted = true; revealChineseAnswer = true; AudioEngine.sfxClick(); return;
    }
    if (chineseInspectionStarted && selfCheckRightRect && mouseX >= selfCheckRightRect.x && mouseX <= selfCheckRightRect.x + selfCheckRightRect.w && mouseY >= selfCheckRightRect.y && mouseY <= selfCheckRightRect.y + selfCheckRightRect.h) {
      chineseSelfGrade = 'right'; revealChineseAnswer = true; AudioEngine.sfxClick(); return;
    }
    if (chineseInspectionStarted && selfCheckWrongRect && mouseX >= selfCheckWrongRect.x && mouseX <= selfCheckWrongRect.x + selfCheckWrongRect.w && mouseY >= selfCheckWrongRect.y && mouseY <= selfCheckWrongRect.y + selfCheckWrongRect.h) {
      chineseSelfGrade = 'wrong'; revealChineseAnswer = true; AudioEngine.sfxClick(); return;
    }
    if (clearPadRect && mouseX >= clearPadRect.x && mouseX <= clearPadRect.x + clearPadRect.w && mouseY >= clearPadRect.y && mouseY <= clearPadRect.y + clearPadRect.h) {
      resetChineseCheckState(); AudioEngine.sfxClick(); return;
    }
    if (writePadRect && mouseX >= writePadRect.x && mouseX <= writePadRect.x + writePadRect.w && mouseY >= writePadRect.y && mouseY <= writePadRect.y + writePadRect.h) {
      isDrawingHandwriting = true; currentStroke = [{ x: mouseX, y: mouseY }]; return;
    }
    if (hintBoxRect && mouseX >= hintBoxRect.x && mouseX <= hintBoxRect.x + hintBoxRect.w && mouseY >= hintBoxRect.y && mouseY <= hintBoxRect.y + hintBoxRect.h) {
      triggerCatHint(); return;
    }
    for (const o of optionRects) if (mouseX >= o.x && mouseX <= o.x + o.w && mouseY >= o.y && mouseY <= o.y + o.h) {
      answerQuestion(o.idx); return;
    }
  } else if (subState === 'FEEDBACK') advanceAfterFeedback();
  else if (subState === 'ROAM') handleInteractAction();
}

function mouseDragged() {
  if (sceneState !== 'STAGE' || subState !== 'QUESTION') return;
  if (isDrawingHandwriting && writePadRect) {
    currentStroke.push({ x: constrain(mouseX, writePadRect.x, writePadRect.x + writePadRect.w), y: constrain(mouseY, writePadRect.y, writePadRect.y + writePadRect.h) });
  }
}

function mouseReleased() {
  if (isDrawingHandwriting) { if (currentStroke.length > 1) writeStrokes.push(currentStroke); currentStroke = []; isDrawingHandwriting = false; }
}