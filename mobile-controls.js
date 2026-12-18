/**
 * Capa de controles táctiles ergonómicos para movil/index.html.
 * Se acopla al objeto window.__nightShiftGame sin duplicar la lógica del juego.
 */
function attachMobileControls() {
  const game = window.__nightShiftGame;
  if (!game) {
    requestAnimationFrame(attachMobileControls);
    return;
  }

  const canvas = document.getElementById('game-canvas');
  const lookLeft = document.getElementById('m-look-left');
  const lookCenter = document.getElementById('m-look-center');
  const lookRight = document.getElementById('m-look-right');
  const ventLeft = document.getElementById('m-vent-left');
  const flashHall = document.getElementById('m-flash-hall');
  const ventRight = document.getElementById('m-vent-right');
  const camLight = document.getElementById('m-cam-light');
  const windBox = document.getElementById('m-wind-box');
  const kongDecoy = document.getElementById('m-kong-decoy');

  const bindHold = (el, controlName) => {
    const start = (e) => {
      e.preventDefault();
      e.stopPropagation();
      el.classList.add('pressed');
      game.input.setVirtualControl(controlName, true);
    };
    const end = (e) => {
      if (e) {
        e.preventDefault();
        e.stopPropagation();
      }
      el.classList.remove('pressed');
      game.input.setVirtualControl(controlName, false);
    };
    el.addEventListener('pointerdown', start);
    el.addEventListener('pointerup', end);
    el.addEventListener('pointercancel', end);
    el.addEventListener('pointerleave', end);
  };

  const bindPanHold = (el, dir) => {
    const start = (e) => {
      e.preventDefault();
      e.stopPropagation();
      el.classList.add('pressed');
      game.input.setVirtualControl('panAxis', dir);
    };
    const end = (e) => {
      if (e) {
        e.preventDefault();
        e.stopPropagation();
      }
      el.classList.remove('pressed');
      game.input.setVirtualControl('panAxis', 0);
    };
    el.addEventListener('pointerdown', start);
    el.addEventListener('pointerup', end);
    el.addEventListener('pointercancel', end);
    el.addEventListener('pointerleave', end);
  };

  bindPanHold(lookLeft, -1);
  bindPanHold(lookRight, 1);
  lookCenter.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    e.stopPropagation();
    game.pan = 0;
  });

  bindHold(ventLeft, 'leftVentLight');
  bindHold(flashHall, 'hallwayFlash');
  bindHold(ventRight, 'rightVentLight');
  bindHold(camLight, 'camLight');
  bindHold(windBox, 'windMusicBox');
  if (kongDecoy) {
    kongDecoy.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      e.stopPropagation();
      kongDecoy.classList.add('pressed');
      game.triggerKongDecoy();
      setTimeout(() => kongDecoy.classList.remove('pressed'), 160);
    });
  }

  // Arrastre táctil directo sobre el canvas con zona segura para evitar toques accidentales
  let dragActive = false;
  let dragMoved = false;
  let startTouchX = 0;
  let lastTouchX = 0;

  canvas.addEventListener('touchstart', (e) => {
    if (e.touches.length !== 1) return;
    if (game.stateMachine.current !== 'Playing' && game.stateMachine.current !== 'MaskOn') return;
    const t = e.touches[0];
    const h = window.innerHeight || 720;
    if (t.clientY < 105 || t.clientY > h - 108) return;
    dragActive = true;
    dragMoved = false;
    startTouchX = t.clientX;
    lastTouchX = t.clientX;
  }, { passive: true });

  canvas.addEventListener('touchmove', (e) => {
    if (!dragActive || e.touches.length !== 1) return;
    const x = e.touches[0].clientX;
    if (!dragMoved) {
      if (Math.abs(x - startTouchX) < 7) return;
      dragMoved = true;
      lastTouchX = x;
      return;
    }
    const dx = x - lastTouchX;
    lastTouchX = x;
    game.pan = Math.max(-1, Math.min(1, game.pan - dx * 0.0045));
  }, { passive: true });

  const stopDrag = () => {
    dragActive = false;
    dragMoved = false;
  };
  canvas.addEventListener('touchend', stopDrag, { passive: true });
  canvas.addEventListener('touchcancel', stopDrag, { passive: true });

  // Mostrar/ocultar botones táctiles según modo (Oficina vs Cámaras vs CAM_04)
  const syncMobileButtons = () => {
    const mode = game.stateMachine.current;
    const inCam = mode === 'CameraView';
    const inCam04 = inCam && game.activeCamId === 'CAM_04';

    lookLeft.classList.toggle('hidden', inCam);
    lookCenter.classList.toggle('hidden', inCam);
    lookRight.classList.toggle('hidden', inCam);
    ventLeft.classList.toggle('hidden', inCam);
    flashHall.classList.toggle('hidden', inCam);
    ventRight.classList.toggle('hidden', inCam);

    camLight.classList.toggle('hidden', !inCam);
    windBox.classList.toggle('hidden', !inCam04);
    requestAnimationFrame(syncMobileButtons);
  };
  requestAnimationFrame(syncMobileButtons);
}

window.addEventListener('DOMContentLoaded', attachMobileControls);
