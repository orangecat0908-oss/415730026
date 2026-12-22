const GameRuntime = (() => {
  const activePracticePads = new Set();
  let globalPointerUpBound = false;

  function ensureGlobalPointerUp() {
    if (globalPointerUpBound || typeof window === 'undefined') return;
    globalPointerUpBound = true;
    window.addEventListener('pointerup', () => {
      activePracticePads.forEach((pad) => {
        if (typeof pad.onPointerUp === 'function') pad.onPointerUp();
      });
    });
  }

  function registerPracticePad(handler) {
    ensureGlobalPointerUp();
    activePracticePads.add(handler);
    return () => activePracticePads.delete(handler);
  }

  function clearPracticePads() {
    activePracticePads.clear();
  }

  function createTimers() {
    return {
      mageWarmupSec: 25,
      mageWarningSec: 0,
      mageAttackCooldownSec: 1.75,
      playerInvulnSec: 0,
      prankCooldownSec: 31.6,
      vortexCooldownSec: 51.6,
      prankBannerSec: 0,
      vortexSec: 0,
      vortexBlindSec: 0,
      vortexOrbCooldownSec: 0.43
    };
  }

  function evaluateStrokesGuard(strokes, width = 160, height = 160) {
    if (!Array.isArray(strokes) || strokes.length === 0) {
      return { ok: false, reason: '尚未偵測到筆畫，請先在手寫板寫出國字。' };
    }

    let totalLen = 0;
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;

    for (const st of strokes) {
      if (!Array.isArray(st) || st.length < 2) continue;
      for (let i = 0; i < st.length; i++) {
        const pt = st[i];
        if (pt.x < minX) minX = pt.x;
        if (pt.x > maxX) maxX = pt.x;
        if (pt.y < minY) minY = pt.y;
        if (pt.y > maxY) maxY = pt.y;
        if (i > 0) totalLen += Math.hypot(pt.x - st[i - 1].x, pt.y - st[i - 1].y);
      }
    }

    const spanW = Number.isFinite(maxX - minX) ? maxX - minX : 0;
    const spanH = Number.isFinite(maxY - minY) ? maxY - minY : 0;
    const minSpan = Math.min(width, height) * 0.22;

    if (totalLen < Math.min(width, height) * 0.45 || (spanW < minSpan && spanH < minSpan)) {
      return { ok: false, reason: '筆畫太短或過於集中，請補齊完整字形再檢核。' };
    }

    return { ok: true, strokeCount: strokes.length, totalLen };
  }

  function cleanupTransientEffects({ keysHeld, vortex2D, threeStage, onBlurChange }) {
    if (keysHeld) {
      Object.keys(keysHeld).forEach((k) => {
        keysHeld[k] = false;
      });
    }
    if (vortex2D) {
      vortex2D.orbs = [];
      vortex2D.shots = [];
      vortex2D.particles = [];
      vortex2D.knockbackX = 0;
      vortex2D.knockbackY = 0;
      vortex2D.cleared = false;
      vortex2D.clearTimerSec = 0;
    }
    if (threeStage) {
      if (typeof threeStage.clearFogShots === 'function') threeStage.clearFogShots();
      if (typeof threeStage.clearDarkMage === 'function') threeStage.clearDarkMage();
    }
    if (typeof document !== 'undefined') {
      document.body.classList.remove('vortex-blur');
    }
    if (typeof onBlurChange === 'function') onBlurChange();
  }

  return {
    createTimers,
    evaluateStrokesGuard,
    cleanupTransientEffects,
    registerPracticePad,
    clearPracticePads
  };
})();

if (typeof window !== 'undefined') {
  window.GameRuntime = GameRuntime;
}