let sceneState = 'INTRO', subState = 'ROAM';
let playerName = 'Lexi', selectedOutfit = OUTFITS[0], score = 0, lives = 4;
let npcCleared = QUESTIONERS.map(() => false);
let npcStreak = QUESTIONERS.map(() => 0);
let npcHintsUsed = QUESTIONERS.map(() => 0);
let activeNpcIndex = -1, currentQuestion = null, usedQuestionIdx = {};
let cardRects = [], cardOrder = [0, 1, 2], optionRects = [], hintBoxRect = null, clearPadRect = null, selfCheckRect = null, shootBtnRect = null;
let catVisibleInModal = false, showHintText = '', feedbackText = '', feedbackIsGood = true;
let writeStrokes = [], currentStroke = [], writePadRect = null, isDrawingHandwriting = false;
let selfCheckedChinese = false;
let joyVec = { x: 0, y: 0 };
const keysHeld = {};

let darkMageEncountered = false;
let mageWarmupFrames = 1500;
let mageWarningFrames = 0;
let mageHP = 5, mageMaxHP = 5, mageAttackCooldown = 145, playerInvulnFrames = 0;
let lastShotAt = 0, interactLockUntil = 0;

// 獨立冷卻：洗牌／星塵驚喜 與 紫霧追擊攻擊
let prankCooldownFrames = 2100;
let fogCooldownFrames = 3300;
let prankBannerFrames = 0;
let prankBannerText = '';
let shuffleCardsNext = false;
let cardsShuffledThisRound = false;
let fogFrames = 0;
let fogOrbCooldown = 0;

function injectIntroMageWarning() {
  const modal = document.getElementById('intro-modal');
  if (!modal || document.getElementById('intro-mage-warning')) return;
  const badge = document.createElement('div');
  badge.id = 'intro-mage-warning';
  badge.style.cssText = [
    'margin:14px 0 18px',
    'padding:16px 18px',
    'border-radius:16px',
    'background:linear-gradient(135deg,#4c1d95,#1e1b4b)',
    'border:3px solid #f43f5e',
    'color:#fde047',
    'font-size:1.18rem',
    'font-weight:800',
    'line-height:1.5',
    'text-align:center',
    'box-shadow:0 0 24px rgba(244,63,94,0.35)'
  ].join(';');
  badge.innerHTML = '🚨 壞魔法師預告 🚨<br>探索一段時間後會黑屏倒數突襲！準備連按 [空白鍵] 射擊擊退（超大園區共 6 位教授，任 4 位過關即達成任務）';
  const startBtn = document.getElementById('start-game-btn');
  if (startBtn && startBtn.parentNode) startBtn.parentNode.insertBefore(badge, startBtn);
  else modal.appendChild(badge);
}

function setup() {
  const cnv = createCanvas(windowWidth, windowHeight);
  cnv.parent('p5-layer');
  textAlign(CENTER, CENTER);
  ThreeStage.init();
  ThreeStage.resetPlayerWorld();
  ThreeStage.setOutfit(selectedOutfit);
  injectIntroMageWarning();
  setupIntroUI();
  setupPracticeUI();
  setupTouchControls();
  setupKeyboard();
  drawAvatarPreview();
}

function windowResized() { resizeCanvas(windowWidth, windowHeight); }
function lockInteract(ms = 220) { interactLockUntil = performance.now() + ms; }
function canInteract() { return performance.now() >= interactLockUntil; }

function triggerShootMagic() {
  const now = performance.now();
  if (now - lastShotAt < 110) return;
  lastShotAt = now;
  AudioEngine.sfxHint();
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
      if (subState === 'DARK_MAGE') triggerShootMagic();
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
    ctx.fillStyle = '#92400e'; ctx.strokeStyle = '#090d1a'; ctx.lineWidth = 3;
    ctx.fillRect(86, 142, 68, 72); ctx.strokeRect(86, 142, 68, 72);
  }
  ctx.fillStyle = selectedOutfit.color; ctx.strokeStyle = '#090d1a'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(52, 236); ctx.lineTo(188, 236); ctx.lineTo(120, 118); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ffe4c4'; ctx.beginPath(); ctx.arc(120, 118, 38, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#090d1a'; ctx.beginPath(); ctx.arc(106, 115, 5, 0, Math.PI * 2); ctx.arc(134, 115, 5, 0, Math.PI * 2); ctx.fill();
  if (selectedOutfit.glasses) {
    ctx.strokeStyle = '#090d1a'; ctx.lineWidth = 3;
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
  OUTFITS.forEach((outfit, idx) => {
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
    AudioEngine.setBGM('stage');
    if (document.activeElement) document.activeElement.blur();
    window.focus();
  });
  restartBtn.addEventListener('click', () => { AudioEngine.sfxClick(); restartGame(); });
  audioBtn.addEventListener('click', () => { const m = AudioEngine.toggleMute(); audioBtn.textContent = m ? '🔇 靜音中' : '🔊 音效開'; });
  window.addEventListener('pointerdown', () => { AudioEngine.unlock(); if (sceneState === 'INTRO') AudioEngine.setBGM('intro'); }, { once: true });
}

function setupPracticeUI() {
  const openBtn = document.getElementById('open-practice-btn'), closeBtn = document.getElementById('close-practice-btn');
  const listEl = document.getElementById('practice-list');
  listEl.innerHTML = '';
  openBtn.addEventListener('click', () => { AudioEngine.sfxClick(); document.getElementById('practice-modal').classList.remove('hidden'); });
  closeBtn.addEventListener('click', () => { AudioEngine.sfxClick(); document.getElementById('practice-modal').classList.add('hidden'); });

  QUESTIONERS.forEach((q) => {
    q.questions.forEach((item, idx) => {
      const box = document.createElement('div'); box.className = 'practice-item';
      const title = document.createElement('h3'); title.textContent = `[${q.name}・第 ${idx + 1} 題] ${item.prompt}`; box.appendChild(title);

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
        window.addEventListener('pointerup', () => { drawing = false; });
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
      box.appendChild(optsWrap); box.appendChild(explain); listEl.appendChild(box);
    });
  });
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
    if (subState === 'DARK_MAGE') triggerShootMagic();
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
  if (playerInvulnFrames > 0) playerInvulnFrames--;
  if (prankBannerFrames > 0) prankBannerFrames--;
  if (subState === 'ROAM') {
    updateMovement();
    maybeTriggerPrank();
    maybeTriggerFogAttack();
    maybeTriggerDarkMage();
    updateFogHazard();
  } else {
    ThreeStage.clearFogShots();
  }
  drawHUD(); drawMiniMap(); drawPrankBanner();

  if (subState === 'ROAM') drawNearbyPrompt();
  else if (subState === 'MAGE_WARNING') drawMageWarning();
  else if (subState === 'DARK_MAGE') drawDarkMageBattle();
  else if (subState === 'CARD_PICK') drawCardPickModal();
  else if (subState === 'QUESTION') drawQuestionModal();
  else if (subState === 'FEEDBACK') drawFeedbackModal();

  if (fogFrames > 0 && subState === 'ROAM') {
    const pulse = 0.65 + 0.35 * sin(frameCount * 0.18);
    noStroke();
    fill(88, 28, 135, 115 * pulse);
    rect(0, 0, width, 44);
    rect(0, height - 44, width, 44);
    rect(0, 0, 44, height);
    rect(width - 44, 0, 44, height);
    fill(59, 7, 100, 65);
    rect(0, 0, width, height);
    const secLeft = Math.ceil(fogFrames / 60);
    drawOutlinedText(`🌫️ 紫霧追擊中！快用方向鍵／搖桿閃避紫球（剩 ${secLeft} 秒，被碰扣血＋洗牌）`, width / 2, 134, 21, '#f5d0fe');
  }
}

function updateFogHazard() {
  if (fogFrames <= 0) { ThreeStage.clearFogShots(); return; }
  fogFrames--;
  if (fogOrbCooldown > 0) fogOrbCooldown--;
  else { fogOrbCooldown = 78; ThreeStage.spawnFogOrb(); }

  ThreeStage.stepFogOrbs(() => {
    if (playerInvulnFrames > 0) return;
    lives--; playerInvulnFrames = 75; shuffleCardsNext = true;
    prankBannerFrames = 180; prankBannerText = '💥 被紫霧球擊中！扣 1 血且下一輪魔法牌洗牌！';
    AudioEngine.sfxWrong();
    if (lives <= 0) finishGame(false);
  });
}

function maybeTriggerPrank() {
  if (fogFrames > 0) return;
  if (prankCooldownFrames > 0) { prankCooldownFrames--; return; }
  if (fogCooldownFrames > 0) fogCooldownFrames--;

  const moving = Math.hypot(joyVec.x, joyVec.y) > 0.15 || keysHeld['ArrowUp'] || keysHeld['ArrowDown'] || keysHeld['ArrowLeft'] || keysHeld['ArrowRight'];
  if (moving && Math.random() < 0.004) {
    prankCooldownFrames = 2600;
    fogCooldownFrames = Math.max(fogCooldownFrames, 1900);
    prankBannerFrames = 240;
    if (Math.random() < 0.5) {
      score += 50;
      prankBannerText = '✨ 書卷精靈補給：+50 分（本輪未洗牌）';
      AudioEngine.sfxCorrect();
    } else {
      shuffleCardsNext = true;
      prankBannerText = '🎐 調皮書靈洗牌：下一輪挑牌前會打亂符印順序';
      AudioEngine.sfxHint();
    }
  }
}

function maybeTriggerFogAttack() {
  if (fogFrames > 0 || prankBannerFrames > 150) return;
  if (fogCooldownFrames > 0) { fogCooldownFrames--; return; }
  if (prankCooldownFrames > 1500) return;

  const moving = Math.hypot(joyVec.x, joyVec.y) > 0.15 || keysHeld['ArrowUp'] || keysHeld['ArrowDown'] || keysHeld['ArrowLeft'] || keysHeld['ArrowRight'];
  if (moving && Math.random() < 0.0045) {
    fogFrames = 360;
    fogCooldownFrames = 4200;
    prankCooldownFrames = Math.max(prankCooldownFrames, 2000);
    fogOrbCooldown = 20;
    prankBannerFrames = 260;
    prankBannerText = '🌫️ 紫霧攻擊開始！用方向鍵／搖桿【遠離紫球】並撐過倒數！';
    AudioEngine.sfxWrong();
  }
}

function drawPrankBanner() {
  if (prankBannerFrames <= 0 || !prankBannerText) return;
  const bw = min(width - 48, 680), bx = (width - bw) / 2, by = 78;
  fill(30, 27, 75, 235); stroke('#67e8f9'); strokeWeight(2.5); rect(bx, by, bw, 44, 12);
  drawOutlinedText(prankBannerText, width / 2, by + 22, 18, '#fef08a');
}

function maybeTriggerDarkMage() {
  if (darkMageEncountered) return;
  if (mageWarmupFrames > 0) { mageWarmupFrames--; return; }
  if (ThreeStage.getNearestQuestioner(9.0) !== -1) return;
  const moving = Math.hypot(joyVec.x, joyVec.y) > 0.15 || keysHeld['ArrowUp'] || keysHeld['ArrowDown'] || keysHeld['ArrowLeft'] || keysHeld['ArrowRight'];
  if (moving && Math.random() < 0.014) { darkMageEncountered = true; mageWarningFrames = 120; subState = 'MAGE_WARNING'; AudioEngine.sfxWrong(); }
}

function drawMageWarning() {
  const progress = 1 - mageWarningFrames / 120;
  fill(5, 3, 14, Math.min(242, Math.floor(145 + progress * 97))); rect(0, 0, width, height);
  drawOutlinedText('⚠️ 黑暗氣息逼近…', width / 2, height * 0.38, 48, '#f43f5e');
  drawOutlinedText('壞魔法師即將現身！準備好連按 [空白鍵] 射擊！', width / 2, height * 0.51, 28, '#fde047');
  drawOutlinedText(`倒數 ${Math.max(1, Math.ceil(mageWarningFrames / 60))} 秒`, width / 2, height * 0.62, 26, '#e2e8f0');
  mageWarningFrames--;
  if (mageWarningFrames <= 0) { mageHP = mageMaxHP; mageAttackCooldown = 145; playerInvulnFrames = 65; subState = 'DARK_MAGE'; ThreeStage.spawnDarkMage(); }
}

function drawDarkMageBattle() {
  if (mageAttackCooldown > 0) mageAttackCooldown--; else { mageAttackCooldown = 145; ThreeStage.spawnEnemyMagic(); }
  ThreeStage.stepCombat(
    () => {
      if (subState !== 'DARK_MAGE') return;
      mageHP--; score += 40; AudioEngine.sfxCorrect();
      if (mageHP <= 0) { ThreeStage.clearDarkMage(); keysHeld['Space'] = false; lockInteract(260); score += 200; feedbackIsGood = true; feedbackText = '太棒了！你連射魔法擊退壞魔法師（+400 分，本局已不再出現）！'; subState = 'FEEDBACK'; }
    },
    () => {
      if (subState !== 'DARK_MAGE' || playerInvulnFrames > 0) return;
      lives--; playerInvulnFrames = 75; AudioEngine.sfxWrong();
      if (lives <= 0) { ThreeStage.clearDarkMage(); keysHeld['Space'] = false; finishGame(false); }
    }
  );
  if (subState !== 'DARK_MAGE') return;
  const bw = min(width - 40, 720), bx = (width - bw) / 2, by = 132;
  fill(49, 16, 107, 240); stroke('#f43f5e'); strokeWeight(3); rect(bx, by, bw, 98, 18);
  drawOutlinedText(`😈 壞魔法師出現（本局唯一一次）！連按 [空白鍵] 射擊（HP ${mageHP}/${mageMaxHP}）`, width / 2, by + 32, 20, '#fde047');
  const barW = bw - 60, barX = bx + 30, barY = by + 60;
  fill('#1e1b4b'); rect(barX, barY, barW, 20, 10); fill('#f43f5e'); rect(barX, barY, barW * Math.max(0, mageHP / mageMaxHP), 20, 10);
  shootBtnRect = { x: width / 2 - 135, y: height - 154, w: 270, h: 64 };
  fill('#7c3aed'); stroke('#fde047'); strokeWeight(3); rect(shootBtnRect.x, shootBtnRect.y, shootBtnRect.w, shootBtnRect.h, 16);
  drawOutlinedText('⚡ 發射魔法 [空白鍵]', width / 2, shootBtnRect.y + 32, 22, '#fff');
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

function drawHUD() {
  const clearedCount = npcCleared.filter(Boolean).length, w = min(width - 210, 620);
  fill(30, 14, 72, 225); stroke('#fde047'); strokeWeight(2.5); rect(14, 14, w, 54, 16);
  textAlign(LEFT, CENTER);
  drawOutlinedText(`${playerName}｜分數 ${score}｜${'❤️'.repeat(max(0, lives))}｜封印 ${clearedCount}/${REQUIRED_CLEAR_COUNT}（共6位）`, 28, 41, 19, '#fde047');
  textAlign(CENTER, CENTER);
}

function drawMiniMap() {
  const snap = ThreeStage.getWorldSnapshot(), size = 148, mx = width - size - 16, my = 72, span = snap.bounds * 2;
  fill(15, 23, 42, 220); stroke('#fde047'); strokeWeight(2.5); rect(mx, my, size, size, 14);
  QUESTIONERS.forEach((q, i) => {
    const nx = mx + ((q.worldPos.x + snap.bounds) / span) * (size - 24) + 12;
    const ny = my + ((q.worldPos.z + snap.bounds) / span) * (size - 24) + 12;
    fill(npcCleared[i] ? '#4ade80' : q.color); noStroke(); circle(nx, ny, 10);
  });
  const px = mx + ((snap.player.x + snap.bounds) / span) * (size - 24) + 12;
  const py = my + ((snap.player.z + snap.bounds) / span) * (size - 24) + 12;
  fill(selectedOutfit.color); stroke('#ffffff'); strokeWeight(2); circle(px, py, 12);
}

function drawNearbyPrompt() {
  const idx = ThreeStage.getNearestQuestioner(6.4), bw = min(width - 44, 840), bx = (width - bw) / 2, by = height - 162;
  fill(49, 16, 107, 245); stroke('#fde047'); strokeWeight(4); rect(bx, by, bw, 76, 18);
  if (idx === -1) { drawOutlinedText('超大書卷園區出發！6 位教授中任 4 位過關即可達成任務', width / 2, by + 38, 21, '#fef08a'); return; }
  const q = QUESTIONERS[idx];
  drawOutlinedText(npcCleared[idx] ? `✨ ${q.name}（${q.zone}）已解鎖！` : `🏠 按 [空白鍵] 或點擊此處挑戰 ${q.name}（${q.role}）`, width / 2, by + 38, 24, '#fffbeb');
}

function prepareCardPick() {
  cardOrder = [0, 1, 2];
  cardsShuffledThisRound = false;
  if (shuffleCardsNext) {
    for (let i = cardOrder.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [cardOrder[i], cardOrder[j]] = [cardOrder[j], cardOrder[i]];
    }
    shuffleCardsNext = false;
    cardsShuffledThisRound = true;
  }
}

function handleInteractAction() {
  if (sceneState !== 'STAGE') return;
  if (subState === 'ROAM') {
    const idx = ThreeStage.getNearestQuestioner(6.4);
    if (idx !== -1 && !npcCleared[idx]) {
      activeNpcIndex = idx; catVisibleInModal = false; showHintText = ''; writeStrokes = []; currentStroke = []; selfCheckedChinese = false;
      prepareCardPick(); subState = 'CARD_PICK'; lockInteract(200); AudioEngine.sfxDraw();
    }
  } else if (subState === 'FEEDBACK') advanceAfterFeedback();
}

function drawCardPickModal() {
  fill(15, 8, 38, 225); rect(0, 0, width, height);
  const q = QUESTIONERS[activeNpcIndex];
  drawOutlinedText(`${q.name}（${q.zone}）— 挑一張魔法牌抽題！`, width / 2, height * 0.18, 30, '#fde047');
  drawOutlinedText(
    cardsShuffledThisRound
      ? `🎐 書靈已洗牌！目前連擊：${npcStreak[activeNpcIndex]} / 2`
      : `目前連擊：${npcStreak[activeNpcIndex]} / 2`,
    width / 2, height * 0.25, 21, '#67e8f9'
  );
  cardRects = [];
  const cw = min(185, width * 0.28), ch = cw * 1.42, gap = 26, startX = (width - (cw * 3 + gap * 2)) / 2, y = height * 0.54 - ch / 2;
  for (let i = 0; i < 3; i++) {
    const cardId = cardOrder[i], x = startX + i * (cw + gap); cardRects.push({ x, y, w: cw, h: ch, idx: cardId });
    const hover = mouseX >= x && mouseX <= x + cw && mouseY >= y && mouseY <= y + ch;
    fill(hover ? '#7c3aed' : '#31106b'); stroke(cardsShuffledThisRound ? '#67e8f9' : '#fde047'); strokeWeight(4); rect(x, y + (hover ? -12 : 0), cw, ch, 20);
    drawOutlinedText(cardsShuffledThisRound ? '🎐' : '✦', x + cw / 2, y + (hover ? -12 : 0) + ch * 0.45, 56, '#fde047');
    drawOutlinedText(`符印 #${cardId + 1}`, x + cw / 2, y + (hover ? -12 : 0) + ch - 34, 22, '#ffffff');
  }
}

function pickCardAndDrawQuestion(cardIdx) {
  AudioEngine.sfxDraw();
  const qSet = QUESTIONERS[activeNpcIndex].questions, used = usedQuestionIdx[activeNpcIndex] || [];
  let qIdx = (cardIdx + npcStreak[activeNpcIndex]) % qSet.length;
  if (used.includes(qIdx)) { const next = qSet.findIndex((_, i) => !used.includes(i)); qIdx = next !== -1 ? next : 0; }
  usedQuestionIdx[activeNpcIndex] = [...used, qIdx];
  currentQuestion = qSet[qIdx]; catVisibleInModal = false; showHintText = ''; writeStrokes = []; currentStroke = []; selfCheckedChinese = false;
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

function drawQuestionModal() {
  fill(15, 8, 38, 228); rect(0, 0, width, height);
  const q = QUESTIONERS[activeNpcIndex], isChinese = q.subject === 'ZH';
  const boxW = isChinese ? min(width * 0.94, 920) : min(width * 0.92, 760), boxH = min(height * 0.84, 580);
  const bx = (width - boxW) / 2, by = (height - boxH) / 2;

  fill('#1e1b4b'); stroke('#fde047'); strokeWeight(4); rect(bx, by, boxW, boxH, 24);
  drawOutlinedText(`連擊：${npcStreak[activeNpcIndex]} / 2 ｜ Mochi 提示剩餘：${2 - npcHintsUsed[activeNpcIndex]} 次`, bx + boxW * 0.36, by + 36, 20, '#fde047');
  drawOutlinedText(currentQuestion.prompt, bx + boxW * 0.36, by + 92, min(22, boxW * 0.028), '#ffffff');

  const leftW = isChinese ? boxW * 0.62 : boxW - 64;
  optionRects = [];
  currentQuestion.options.forEach((opt, i) => {
    const oy = by + 142 + i * 64;
    optionRects.push({ x: bx + 28, y: oy, w: leftW - 24, h: 52, idx: i });
    const hover = mouseX >= bx + 28 && mouseX <= bx + 28 + leftW - 24 && mouseY >= oy && mouseY <= oy + 52;
    fill(hover ? '#ec4899' : '#312e81'); stroke(hover ? '#fde047' : '#a5b4fc'); strokeWeight(3); rect(bx + 28, oy, leftW - 24, 52, 14);
    drawOutlinedText(`${i + 1}. ${opt}`, bx + 28 + (leftW - 24) / 2, oy + 26, 20, '#fffbeb');
  });

  writePadRect = null; clearPadRect = null; selfCheckRect = null;
  if (isChinese) {
    const px = bx + leftW + 14, py = by + 128, pw = boxW - leftW - 42, ph = 215;
    writePadRect = { x: px, y: py, w: pw, h: ph };
    fill('#fefce8'); stroke(writeStrokes.length > 0 || selfCheckedChinese ? '#4ade80' : '#f59e0b'); strokeWeight(3); rect(px, py, pw, ph, 16);

    const ready = writeStrokes.length > 0 || selfCheckedChinese;
    drawOutlinedText(ready ? '✍️ 已完成手寫／自我檢核，可選答案' : '✍️ 手寫作答儀式（自由寫或點下方檢核）', px + pw / 2, py - 18, 15, ready ? '#4ade80' : '#fde047');

    push(); stroke('#0f172a'); strokeWeight(8); strokeCap(ROUND); strokeJoin(ROUND); noFill();
    for (const st of writeStrokes) { beginShape(); for (const pt of st) vertex(pt.x, pt.y); endShape(); }
    if (currentStroke.length) { beginShape(); for (const pt of currentStroke) vertex(pt.x, pt.y); endShape(); }
    pop();

    selfCheckRect = { x: px, y: py + ph + 10, w: pw, h: 38 };
    fill(selfCheckedChinese ? '#166534' : '#312e81'); stroke('#fde047'); strokeWeight(2); rect(selfCheckRect.x, selfCheckRect.y, selfCheckRect.w, selfCheckRect.h, 10);
    drawOutlinedText(selfCheckedChinese ? '☑ 已自我檢核字形' : '☐ 我已寫完／自我檢核', selfCheckRect.x + selfCheckRect.w / 2, selfCheckRect.y + 19, 15, '#fef08a');

    clearPadRect = { x: px, y: py + ph + 54, w: pw, h: 36 };
    fill('#334155'); stroke('#94a3b8'); strokeWeight(2); rect(clearPadRect.x, clearPadRect.y, clearPadRect.w, clearPadRect.h, 10);
    drawOutlinedText('清除重寫', clearPadRect.x + clearPadRect.w / 2, clearPadRect.y + 18, 15, '#fff');
  }

  const hw = 240, hh = 46, hx = bx + boxW * 0.36 - hw / 2, hy = by + boxH - 64;
  hintBoxRect = { x: hx, y: hy, w: hw, h: hh };
  fill('#f59e0b'); stroke('#fef08a'); strokeWeight(3); rect(hx, hy, hw, hh, 14);
  drawOutlinedText('🐱 呼叫 Mochi 提示', hx + hw / 2, hy + hh / 2, 19, '#090d1a', '#fef08a', 2);
  if (catVisibleInModal && showHintText) drawLyingCatBig(min(width - 140, bx + boxW + 20), by + boxH - 36, showHintText);
}

function triggerCatHint() {
  if (sceneState !== 'STAGE' || subState !== 'QUESTION' || !currentQuestion) return;
  catVisibleInModal = true; const used = npcHintsUsed[activeNpcIndex];
  if (used >= 2) { showHintText = '本關兩次提示都用完囉！'; AudioEngine.sfxClick(); return; }
  showHintText = currentQuestion.hints[used] || currentQuestion.explain; npcHintsUsed[activeNpcIndex]++; AudioEngine.sfxHint();
}

function answerQuestion(optIdx) {
  if (!currentQuestion) return;
  const q = QUESTIONERS[activeNpcIndex];
  if (q.subject === 'ZH' && writeStrokes.length === 0 && !selfCheckedChinese) {
    catVisibleInModal = true;
    showHintText = '先在右方手寫板寫一下，或點「我已寫完／自我檢核」再作答！';
    AudioEngine.sfxWrong();
    return;
  }

  if (optIdx === currentQuestion.answer) {
    score += 150; npcStreak[activeNpcIndex]++; feedbackIsGood = true; AudioEngine.sfxCorrect();
    if (npcStreak[activeNpcIndex] >= 2) {
      npcCleared[activeNpcIndex] = true; usedQuestionIdx[activeNpcIndex] = [];
      ThreeStage.updateClearedState(npcCleared);
      feedbackText = `太厲害了！解除 ${QUESTIONERS[activeNpcIndex].name} 的封印（${npcCleared.filter(Boolean).length}/${REQUIRED_CLEAR_COUNT}）！`;
    } else {
      feedbackText = '答對了（1/2）！再抽一張魔法牌完成第 2 題！';
    }
  } else {
    lives -= 1; npcStreak[activeNpcIndex] = 0; usedQuestionIdx[activeNpcIndex] = [];
    feedbackIsGood = false; AudioEngine.sfxWrong();
    feedbackText = `選項不正確，扣 1 血並重置連擊。${currentQuestion.explain}`;
  }
  subState = 'FEEDBACK'; lockInteract(220);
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
    catVisibleInModal = false; showHintText = ''; writeStrokes = []; currentStroke = []; selfCheckedChinese = false;
    prepareCardPick(); subState = 'CARD_PICK'; lockInteract(200); AudioEngine.sfxDraw();
  } else {
    if (activeNpcIndex !== -1) ThreeStage.stepOutOfCabin(activeNpcIndex);
    activeNpcIndex = -1; subState = 'ROAM'; lockInteract(200);
  }
}

function finishGame(isWin) {
  sceneState = 'ENDING';
  document.getElementById('touch-controls').classList.remove('active');
  document.getElementById('ending-modal').classList.remove('hidden');
  ThreeStage.setEnding(isWin ? 'win' : 'lose'); AudioEngine.setBGM(isWin ? 'win' : 'lose');
  document.getElementById('ending-title').textContent = isWin ? '🎉 成功結局：達成 4 位教授封印！' : '🌫️ 失敗結局：文法霧霾籠罩學院';
  document.getElementById('ending-desc').textContent = isWin ? `${playerName} 已完成至少 4 位教授的考驗！` : `${playerName} 的魔力耗盡了，再試一次一定能過關！`;
  document.getElementById('ending-stats').innerHTML = `<div>冒險者：${playerName}</div><div>服裝：${selectedOutfit.name}</div><div>最終分數：${score}</div><div>解除封印：${npcCleared.filter(Boolean).length} / ${REQUIRED_CLEAR_COUNT}（共 6 位）</div>`;
}

function restartGame() {
  score = 0; lives = 4;
  npcCleared = QUESTIONERS.map(() => false); npcStreak = QUESTIONERS.map(() => 0); npcHintsUsed = QUESTIONERS.map(() => 0);
  usedQuestionIdx = {}; activeNpcIndex = -1; currentQuestion = null;
  catVisibleInModal = false; showHintText = ''; writeStrokes = []; currentStroke = []; selfCheckedChinese = false;
  darkMageEncountered = false; mageWarmupFrames = 1500; mageWarningFrames = 0; playerInvulnFrames = 0; interactLockUntil = 0;
  prankCooldownFrames = 2100; fogCooldownFrames = 3300; prankBannerFrames = 0; prankBannerText = '';
  shuffleCardsNext = false; cardsShuffledThisRound = false; fogFrames = 0; fogOrbCooldown = 0;
  ThreeStage.resetPlayerWorld(); ThreeStage.updateClearedState(npcCleared); ThreeStage.setEnding(null);
  document.getElementById('ending-modal').classList.add('hidden');
  document.getElementById('touch-controls').classList.add('active');
  sceneState = 'STAGE'; subState = 'ROAM'; AudioEngine.setBGM('stage'); window.focus();
}

function mousePressed() {
  if (sceneState !== 'STAGE' || !canInteract() || subState === 'MAGE_WARNING') return;
  if (subState === 'DARK_MAGE') {
    if (shootBtnRect && mouseX >= shootBtnRect.x && mouseX <= shootBtnRect.x + shootBtnRect.w && mouseY >= shootBtnRect.y && mouseY <= shootBtnRect.y + shootBtnRect.h) triggerShootMagic();
    return;
  }
  if (subState === 'CARD_PICK') {
    for (const c of cardRects) if (mouseX >= c.x && mouseX <= c.x + c.w && mouseY >= c.y && mouseY <= c.y + c.h) { pickCardAndDrawQuestion(c.idx); return; }
  } else if (subState === 'QUESTION') {
    if (selfCheckRect && mouseX >= selfCheckRect.x && mouseX <= selfCheckRect.x + selfCheckRect.w && mouseY >= selfCheckRect.y && mouseY <= selfCheckRect.y + selfCheckRect.h) {
      selfCheckedChinese = !selfCheckedChinese; AudioEngine.sfxClick(); return;
    }
    if (clearPadRect && mouseX >= clearPadRect.x && mouseX <= clearPadRect.x + clearPadRect.w && mouseY >= clearPadRect.y && mouseY <= clearPadRect.y + clearPadRect.h) {
      writeStrokes = []; currentStroke = []; selfCheckedChinese = false; AudioEngine.sfxClick(); return;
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