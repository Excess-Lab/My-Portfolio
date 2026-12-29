/**
 * Interactive 3D Spin Contact Card.
 * Tuned for both desktop and mobile (iOS Safari / Android Chrome):
 * - Higher touch drag threshold so finger taps on links/email never get swallowed
 * - Smooth 360° intro spin + free momentum spin that never snaps backward
 * - Explicit Safari-safe Z separation & face visibility sync
 * - Keyboard flip (ArrowLeft / ArrowRight / F), cancellation, and reduced motion
 */

const MOUSE_DRAG_THRESHOLD_PX = 5;
const TOUCH_DRAG_THRESHOLD_PX = 11;
const DRAG_SENSITIVITY_Y = 0.95; // deg per px
const DRAG_SENSITIVITY_X = 0.1; // deg per px
const MAX_TILT_X = 11;
const HOVER_TILT_Y = 5;
const HOVER_TILT_X = 4;

function normalizeFaceAngle(deg) {
  const mod = ((deg % 360) + 360) % 360;
  return mod >= 90 && mod < 270 ? 'back' : 'front';
}

export function createContactCardController({
  stageEl,
  cardEl,
  frontEl,
  backEl,
  liveEl,
  onFlipChange,
}) {
  if (!stageEl || !cardEl || !frontEl || !backEl) {
    return {
      open() {},
      close() {},
      flip() {},
      destroy() {},
      getSide: () => 'front',
    };
  }

  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  let reducedMotion = reducedMotionQuery.matches;

  let committedSide = 'front';
  let rotY = 0;
  let rotX = 0;
  let velY = 0;
  let targetY = 0;
  let targetX = 0;
  let hovering = false;
  let isSettling = false;

  // Active pointer tracking
  let activePointerId = null;
  let activePointerType = 'mouse';
  let startedOnInteractive = false;
  let pointerStartX = 0;
  let pointerStartY = 0;
  let dragStartRotY = 0;
  let lastX = 0;
  let lastY = 0;
  let lastTime = 0;
  let isDragging = false;
  let suppressClickUntil = 0;

  let rafId = 0;
  let isOpen = false;

  const setFaceInert = (side) => {
    const isBack = side === 'back';
    frontEl.inert = isBack;
    frontEl.setAttribute('aria-hidden', isBack ? 'true' : 'false');
    backEl.inert = !isBack;
    backEl.setAttribute('aria-hidden', isBack ? 'false' : 'true');
    cardEl.dataset.side = side;
  };

  const announceSide = (side) => {
    if (!liveEl) return;
    liveEl.textContent =
      side === 'back'
        ? 'Back of contact card showing portrait of Makar Kabanov'
        : 'Front of contact card showing email and social links';
  };

  const applyVisuals = () => {
    if (reducedMotion) {
      cardEl.style.transform = '';
      cardEl.style.setProperty('--holo-x', '50%');
      cardEl.style.setProperty('--holo-y', '45%');
      cardEl.style.setProperty('--holo-angle', '128deg');
      cardEl.style.setProperty('--edge-glint', '0');
      return;
    }

    cardEl.style.transform = `rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg)`;

    const radY = (rotY * Math.PI) / 180;
    const radX = (rotX * Math.PI) / 180;
    const holoX = 50 + Math.sin(radY) * 42;
    const holoY = 48 - Math.sin(radX) * 38;
    const holoAngle = 115 + Math.sin(radY) * 55 + rotX * 1.6;
    const edgeFactor = Math.pow(Math.abs(Math.sin(radY)), 10);

    cardEl.style.setProperty('--holo-x', `${holoX.toFixed(1)}%`);
    cardEl.style.setProperty('--holo-y', `${holoY.toFixed(1)}%`);
    cardEl.style.setProperty('--holo-angle', `${holoAngle.toFixed(1)}deg`);
    cardEl.style.setProperty('--edge-glint', edgeFactor.toFixed(3));
  };

  const commitSide = (nextSide, { announce = true } = {}) => {
    if (committedSide === nextSide) return;
    committedSide = nextSide;
    setFaceInert(committedSide);
    if (announce) announceSide(committedSide);
    onFlipChange?.(committedSide);
  };

  const stopLoop = () => {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
  };

  const tick = () => {
    rafId = 0;
    if (!isOpen || reducedMotion) {
      applyVisuals();
      return;
    }

    if (isDragging) {
      const liveSide = normalizeFaceAngle(rotY);
      if (liveSide !== committedSide) {
        commitSide(liveSide, { announce: false });
      }
      applyVisuals();
      rafId = requestAnimationFrame(tick);
      return;
    }

    if (Math.abs(velY) > 0.6) {
      rotY += velY;
      velY *= 0.94;
      const dir = Math.sign(velY);
      const projected = rotY + velY * 8;
      targetY =
        dir > 0
          ? Math.ceil((projected - 55) / 180) * 180
          : Math.floor((projected + 55) / 180) * 180;
    } else {
      velY = 0;
      const diffY = targetY - rotY;
      rotY += diffY * 0.14;
      if (Math.abs(diffY) < 0.08) rotY = targetY;
    }

    const diffX = targetX - rotX;
    rotX += diffX * 0.15;
    if (Math.abs(diffX) < 0.05) rotX = targetX;

    const liveSide = normalizeFaceAngle(rotY);
    if (liveSide !== committedSide) {
      commitSide(liveSide, { announce: false });
    }

    applyVisuals();

    const settled =
      Math.abs(velY) === 0 &&
      Math.abs(targetY - rotY) < 0.08 &&
      Math.abs(targetX - rotX) < 0.05;

    if (!settled || hovering) {
      rafId = requestAnimationFrame(tick);
    } else {
      isSettling = false;
      rotY = committedSide === 'back' ? 180 : 0;
      targetY = rotY;
      applyVisuals();
    }
  };

  const ensureLoop = () => {
    if (!rafId && isOpen && !reducedMotion) {
      rafId = requestAnimationFrame(tick);
    }
  };

  const cancelDrag = ({ snapBack = true } = {}) => {
    if (activePointerId !== null) {
      try {
        if (stageEl.hasPointerCapture(activePointerId)) {
          stageEl.releasePointerCapture(activePointerId);
        }
      } catch (_) {}
    }
    activePointerId = null;
    startedOnInteractive = false;
    if (isDragging) {
      isDragging = false;
      stageEl.dataset.dragging = 'false';
      if (snapBack) {
        velY = 0;
        isSettling = true;
        targetY = Math.round(rotY / 180) * 180;
        targetX = 0;
        ensureLoop();
      }
    }
  };

  const flip = (direction = 1) => {
    cancelDrag({ snapBack: false });
    const nextSide = committedSide === 'front' ? 'back' : 'front';

    if (reducedMotion) {
      rotY = nextSide === 'back' ? 180 : 0;
      rotX = 0;
      targetY = rotY;
      targetX = 0;
      commitSide(nextSide, { announce: true });
      applyVisuals();
      return;
    }

    velY = 0;
    isSettling = true;
    const base = Math.round(rotY / 180) * 180;
    targetY = base + (direction >= 0 ? 180 : -180);
    targetX = 0;
    commitSide(nextSide, { announce: true });
    ensureLoop();
  };

  const onPointerDown = (e) => {
    if (!isOpen || reducedMotion) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;

    activePointerId = e.pointerId;
    activePointerType = e.pointerType || 'mouse';
    startedOnInteractive = Boolean(e.target?.closest?.('a, button'));
    pointerStartX = e.clientX;
    pointerStartY = e.clientY;
    dragStartRotY = rotY;
    lastX = e.clientX;
    lastY = e.clientY;
    lastTime = performance.now();
    velY = 0;
    isDragging = false;
  };

  const onPointerMove = (e) => {
    if (!isOpen || reducedMotion) return;

    if (activePointerId === null) {
      if (e.pointerType !== 'mouse' || isSettling || Math.abs(velY) > 0.1) return;
      const rect = stageEl.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
      hovering = true;
      const base = committedSide === 'back' ? 180 : 0;
      targetY = base + nx * HOVER_TILT_Y;
      targetX = -ny * HOVER_TILT_X;
      ensureLoop();
      return;
    }

    if (e.pointerId !== activePointerId) return;

    const totalDx = e.clientX - pointerStartX;
    const totalDy = e.clientY - pointerStartY;

    if (!isDragging) {
      const threshold =
        activePointerType === 'touch'
          ? startedOnInteractive
            ? TOUCH_DRAG_THRESHOLD_PX + 4
            : TOUCH_DRAG_THRESHOLD_PX
          : MOUSE_DRAG_THRESHOLD_PX;
      if (Math.hypot(totalDx, totalDy) < threshold) return;
      // On interactive links on touch, require mostly horizontal intent to spin
      if (activePointerType === 'touch' && startedOnInteractive && Math.abs(totalDx) < Math.abs(totalDy)) {
        return;
      }
      isDragging = true;
      hovering = false;
      isSettling = false;
      stageEl.dataset.dragging = 'true';
      try {
        stageEl.setPointerCapture(e.pointerId);
      } catch (_) {}
    }

    const now = performance.now();
    const dt = Math.max(8, now - lastTime);
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;

    rotY += dx * DRAG_SENSITIVITY_Y;
    rotX = Math.max(-MAX_TILT_X, Math.min(MAX_TILT_X, rotX - dy * DRAG_SENSITIVITY_X));
    const instVel = Math.max(-34, Math.min(34, dx * DRAG_SENSITIVITY_Y * (16 / dt)));
    velY = velY * 0.45 + instVel * 0.55;

    lastX = e.clientX;
    lastY = e.clientY;
    lastTime = now;

    ensureLoop();
  };

  const onPointerUp = (e) => {
    if (e.pointerId !== activePointerId) return;
    const wasDragging = isDragging;

    try {
      if (stageEl.hasPointerCapture(e.pointerId)) {
        stageEl.releasePointerCapture(e.pointerId);
      }
    } catch (_) {}

    activePointerId = null;
    startedOnInteractive = false;
    isDragging = false;
    stageEl.dataset.dragging = 'false';

    if (wasDragging) {
      suppressClickUntil = performance.now() + 140;
      isSettling = true;
      const totalDeltaY = rotY - dragStartRotY;
      const startSlot = Math.round(dragStartRotY / 180) * 180;

      if (Math.abs(velY) > 1.8) {
        const dir = Math.sign(velY);
        const projected = rotY + velY * 9;
        targetY =
          dir > 0
            ? Math.max(startSlot + 180, Math.ceil((projected - 55) / 180) * 180)
            : Math.min(startSlot - 180, Math.floor((projected + 55) / 180) * 180);
      } else if (Math.abs(totalDeltaY) >= 32) {
        targetY = startSlot + (totalDeltaY > 0 ? 180 : -180);
      } else {
        targetY = startSlot;
      }

      targetX = 0;
      const nextSide = normalizeFaceAngle(targetY);
      commitSide(nextSide, { announce: true });
      ensureLoop();
    }
  };

  const onPointerCancel = (e) => {
    if (e.pointerId !== activePointerId) return;
    cancelDrag({ snapBack: true });
  };

  const onPointerLeave = () => {
    if (isDragging) return;
    hovering = false;
    if (!isSettling && Math.abs(velY) === 0) {
      targetY = committedSide === 'back' ? 180 : 0;
      targetX = 0;
      ensureLoop();
    }
  };

  const onClickCapture = (e) => {
    if (performance.now() < suppressClickUntil) {
      e.preventDefault();
      e.stopPropagation();
    }
  };

  // Prevent iOS Safari rubber-band scrolling while dragging the card
  const onTouchMove = (e) => {
    if (isDragging && e.cancelable) {
      e.preventDefault();
    }
  };

  const onKeyDown = (e) => {
    if (!isOpen) return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      flip(1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      flip(-1);
    } else if (e.code === 'KeyF') {
      e.preventDefault();
      flip(1);
    }
  };

  const onWindowBlur = () => {
    cancelDrag({ snapBack: true });
  };

  const onReducedMotionChange = (e) => {
    reducedMotion = e.matches;
    cancelDrag({ snapBack: false });
    stopLoop();
    isSettling = false;
    rotY = committedSide === 'back' ? 180 : 0;
    rotX = 0;
    targetY = rotY;
    targetX = 0;
    velY = 0;
    applyVisuals();
  };

  stageEl.addEventListener('pointerdown', onPointerDown);
  stageEl.addEventListener('pointermove', onPointerMove);
  stageEl.addEventListener('pointerup', onPointerUp);
  stageEl.addEventListener('pointercancel', onPointerCancel);
  stageEl.addEventListener('lostpointercapture', onPointerCancel);
  stageEl.addEventListener('pointerleave', onPointerLeave);
  stageEl.addEventListener('touchmove', onTouchMove, { passive: false });
  stageEl.addEventListener('click', onClickCapture, true);
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('blur', onWindowBlur);
  reducedMotionQuery.addEventListener('change', onReducedMotionChange);

  setFaceInert('front');
  applyVisuals();

  return {
    open() {
      isOpen = true;
      cancelDrag({ snapBack: false });
      committedSide = 'front';
      setFaceInert('front');
      if (reducedMotion) {
        isSettling = false;
        rotY = 0;
        rotX = 0;
        targetY = 0;
        targetX = 0;
        velY = 0;
        applyVisuals();
      } else {
        isSettling = true;
        rotY = -360;
        rotX = 6;
        velY = 17;
        targetY = 0;
        targetX = 0;
        applyVisuals();
        ensureLoop();
      }
    },
    close() {
      isOpen = false;
      hovering = false;
      isSettling = false;
      cancelDrag({ snapBack: false });
      stopLoop();
      rotY = 0;
      rotX = 0;
      targetY = 0;
      targetX = 0;
      velY = 0;
      committedSide = 'front';
      setFaceInert('front');
      applyVisuals();
    },
    flip,
    getSide: () => committedSide,
    destroy() {
      stopLoop();
      stageEl.removeEventListener('pointerdown', onPointerDown);
      stageEl.removeEventListener('pointermove', onPointerMove);
      stageEl.removeEventListener('pointerup', onPointerUp);
      stageEl.removeEventListener('pointercancel', onPointerCancel);
      stageEl.removeEventListener('lostpointercapture', onPointerCancel);
      stageEl.removeEventListener('pointerleave', onPointerLeave);
      stageEl.removeEventListener('touchmove', onTouchMove);
      stageEl.removeEventListener('click', onClickCapture, true);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('blur', onWindowBlur);
      reducedMotionQuery.removeEventListener('change', onReducedMotionChange);
    },
  };
}
