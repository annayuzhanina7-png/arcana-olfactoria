(() => {
  const SECRET_PIN = '1987'; // Секретный год

  // 1. Вставляем лёгкие стили входа
  const style = document.createElement('style');
  style.textContent = `
    #entry-gate {
      position: fixed; inset: 0; z-index: 9999;
      display: flex; flex-direction: column; align-items: center; justify-content: center;
      padding: 18px;
      background: radial-gradient(circle at 50% 48%, #1d1510 0%, #070504 85%);
      color: #f5ebd6; font-family: Georgia, serif;
      will-change: transform, opacity;
      transition: opacity 0.9s ease, transform 1s cubic-bezier(0.22, 1, 0.36, 1);
    }
    #entry-gate.unlocked-dive { opacity: 0; transform: scale(1.12); pointer-events: none; }
    .gate-header { text-align: center; margin-bottom: 20px; z-index: 3; }
    .gate-title { font-size: clamp(1.25rem, 3vw, 1.85rem); letter-spacing: 0.26em; color: #f3d58d; font-weight: 600; }
    .gate-sub { font-size: 0.85rem; letter-spacing: 0.2em; text-transform: uppercase; color: #c89d54; margin-top: 5px; }
    .sanctum-stage {
      position: relative; display: flex; align-items: center; justify-content: center;
      gap: clamp(12px, 3vw, 30px); perspective: 1100px; max-width: 920px; width: 100%;
    }
    .golden-arch {
      position: absolute; width: min(400px, 82vw); height: 370px;
      border-radius: 200px 200px 14px 14px; border: 1.5px solid rgba(243, 213, 141, 0);
      background: radial-gradient(ellipse at 50% 45%, rgba(255, 224, 150, 0.34) 0%, transparent 70%);
      opacity: 0; transform: scale(0.92); pointer-events: none; z-index: 1;
      transition: opacity 0.8s ease, transform 0.85s ease, border-color 0.8s ease;
    }
    #entry-gate.unlocking .golden-arch { opacity: 1; border-color: rgba(243, 213, 141, 0.9); transform: scale(1.03); }
    .guardian-card {
      position: relative; width: clamp(132px, 20vw, 195px); aspect-ratio: 2 / 3.2;
      transform-style: preserve-3d; will-change: transform;
      transition: transform 1s cubic-bezier(0.25, 1, 0.35, 1); z-index: 2; user-select: none;
    }
    .guardian-inner {
      position: relative; width: 100%; height: 100%; transform-style: preserve-3d;
      transition: transform 0.36s ease; border-radius: 12px; box-shadow: 0 10px 25px rgba(0, 0, 0, 0.75);
    }
    .guard-face {
      position: absolute; inset: 0; border-radius: 12px; backface-visibility: hidden; overflow: hidden;
      border: 1px solid rgba(200, 157, 84, 0.6); background: #140f0c;
      display: flex; align-items: center; justify-content: center;
    }
    .guard-face img { width: 100%; height: 100%; object-fit: cover; display: block; pointer-events: none; }
    .guard-face::after {
      content: ""; position: absolute; inset: 5px; border: 1px solid rgba(243, 213, 141, 0.8);
      border-radius: 8px; pointer-events: none; animation: edgePulse 3.6s ease-in-out infinite alternate;
    }
    @keyframes edgePulse { 0% { opacity: 0.25; } 100% { opacity: 0.9; } }
    .guard-back {
      transform: rotateY(180deg); background: radial-gradient(circle, #2a1e14 0%, #0f0b08 100%);
      color: #f3d58d; font-size: 1.5rem;
    }
    #entry-gate.unlocking .guardian-card.left { transform: translateX(-28px) rotateY(-65deg); }
    #entry-gate.unlocking .guardian-card.right { transform: translateX(28px) rotateY(65deg); }
    @keyframes harpTremble {
      0%, 100% { transform: translateX(0); }
      20% { transform: translateX(-4px); } 40% { transform: translateX(4px); }
      60% { transform: translateX(-2.5px); } 80% { transform: translateX(2.5px); }
    }
    .guardian-card.tremble { animation: harpTremble 0.48s ease-in-out; }
    .guardian-card.flip-back .guardian-inner { transform: rotateY(180deg); }
    .lock-column { position: relative; z-index: 4; display: flex; flex-direction: column; align-items: center; }
    .vintage-lock {
      position: relative; padding: 18px 24px; border-radius: 999px;
      background: radial-gradient(ellipse at 50% 30%, #362514 0%, #140d07 100%);
      border: 2px solid #c89d54;
      box-shadow: 0 10px 26px rgba(0, 0, 0, 0.8), inset 0 1px 1px rgba(255, 236, 179, 0.4);
      transition: transform 0.65s ease, opacity 0.65s ease;
    }
    .vintage-lock::before {
      content: ""; position: absolute; inset: -8px; border-radius: 999px;
      border: 1px dashed rgba(243, 213, 141, 0.45); pointer-events: none;
    }
    .engraving-ornament {
      position: absolute; top: 5px; left: 50%; transform: translateX(-50%);
      font-size: 0.6rem; letter-spacing: 0.3em; color: rgba(243, 213, 141, 0.6); white-space: nowrap;
    }
    .amber-wave {
      position: absolute; inset: -3px; border-radius: 999px; pointer-events: none;
      opacity: 0; border: 2px solid #ffb340;
    }
    .vintage-lock.error-wave .amber-wave { animation: amberFlash 0.7s ease-out forwards; }
    @keyframes amberFlash { 0% { opacity: 0.95; transform: scale(0.98); } 100% { opacity: 0; transform: scale(1.06); } }
    #entry-gate.unlocking .vintage-lock { opacity: 0; transform: scale(1.15); }
    .pin-cells { display: flex; align-items: center; gap: 8px; position: relative; z-index: 2; }
    .pin-divider { width: 1px; height: 30px; background: rgba(200, 157, 84, 0.55); margin: 0 2px; }
    .pin-cell {
      width: 42px; height: 52px; border-radius: 9px; border: 1px solid rgba(200, 157, 84, 0.65);
      background: #0d0906; color: #f3d58d; font-family: Georgia, serif; font-size: 1.65rem;
      font-weight: 600; text-align: center; caret-color: transparent; outline: none; cursor: pointer;
    }
    .pin-cell:focus, .pin-cell.filled { border-color: #f3d58d; text-shadow: 0 0 10px rgba(243, 213, 141, 0.8); }
    .lock-caption { margin-top: 18px; font-style: italic; font-size: clamp(0.95rem, 2vw, 1.15rem); color: #f3d58d; text-align: center; }
    .error-calligraphy {
      min-height: 24px; margin-top: 8px; font-style: italic; font-size: 1.05rem;
      color: #f3b562; opacity: 0; transition: opacity 0.35s ease; text-align: center;
    }
    .error-calligraphy.visible { opacity: 1; }
    .sparks-layer { position: absolute; inset: 0; pointer-events: none; }
    .spark {
      position: absolute; width: 4px; height: 4px; border-radius: 50%;
      background: #fff3c4; animation: sparkFly 0.9s ease-out forwards;
    }
    @keyframes sparkFly { 0% { opacity: 1; transform: translate(0, 0) scale(1); } 100% { opacity: 0; transform: translate(var(--dx), var(--dy)) scale(0.1); } }
    @media (max-width: 640px) {
      .sanctum-stage { flex-wrap: wrap; gap: 14px; }
      .guardian-card { width: 116px; order: 1; }
      .lock-column { order: 2; width: 100%; }
    }
  `;
  document.head.appendChild(style);
  // 2. Скрываем старый lock-screen и монтируем новый ларец
  const oldLock = document.getElementById('lock-screen');
  if (oldLock) oldLock.style.display = 'none';

  const gate = document.createElement('section');
  gate.id = 'entry-gate';
  gate.setAttribute('aria-label', 'Вход в Arcana Olfactoria');
  gate.innerHTML = `
    <div class="gate-header">
      <div class="gate-title">ARCANA OLFACTORIA</div>
      <div class="gate-sub">Ольфакторный ларец • 22 Архетипа</div>
    </div>
    <div class="sanctum-stage">
      <div class="golden-arch" aria-hidden="true"></div>
      <div class="guardian-card left" id="cardLeft">
        <div class="guardian-inner">
          <div class="guard-face"><img src="queen1.WEBP" alt="Дама Пик I" decoding="async" onerror="this.style.display='none'"></div>
          <div class="guard-face guard-back">✦</div>
        </div>
      </div>
      <div class="lock-column">
        <div class="vintage-lock" id="vintageLock">
          <div class="engraving-ornament">✦ I • II • III • IV ✦</div>
          <div class="amber-wave" aria-hidden="true"></div>
          <div class="pin-cells">
            <input class="pin-cell" type="text" inputmode="numeric" pattern="[0-9]*" maxlength="1" aria-label="Цифра 1" autocomplete="off" />
            <input class="pin-cell" type="text" inputmode="numeric" pattern="[0-9]*" maxlength="1" aria-label="Цифра 2" autocomplete="off" />
            <div class="pin-divider" aria-hidden="true"></div>
            <input class="pin-cell" type="text" inputmode="numeric" pattern="[0-9]*" maxlength="1" aria-label="Цифра 3" autocomplete="off" />
            <input class="pin-cell" type="text" inputmode="numeric" pattern="[0-9]*" maxlength="1" aria-label="Цифра 4" autocomplete="off" />
          </div>
          <div class="sparks-layer" id="sparksLayer"></div>
        </div>
        <p class="lock-caption">Лишь знающий год приобретения главного драгоценного флагмана владеет тайным шифром …</p>
        <div class="error-calligraphy" id="errorMsg" role="alert">Шифр не сошёлся. Попробуйте ещё раз.</div>
      </div>
      <div class="guardian-card right" id="cardRight">
        <div class="guardian-inner">
          <div class="guard-face"><img src="queen2.WEBP" alt="Дама Пик II" decoding="async" onerror="this.style.display='none'"></div>
          <div class="guard-face guard-back">✦</div>
        </div>
      </div>
    </div>
  `;
  document.body.prepend(gate);

  // 3. Звуки и логика проверки шифра
  const lockEl = document.getElementById('vintageLock');
  const cardLeft = document.getElementById('cardLeft');
  const cardRight = document.getElementById('cardRight');
  const errorMsg = document.getElementById('errorMsg');
  const sparksLayer = document.getElementById('sparksLayer');
  const cells = Array.from(gate.querySelectorAll('.pin-cell'));
  let isBusy = false;
  let localCtx = null;

  function playTone(freq, type, dur, vol, delay = 0, endFreq = null) {
    try {
      if (!localCtx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (AC) localCtx = new AC();
      }
      if (!localCtx) return;
      if (localCtx.state === 'suspended') localCtx.resume();
      const t = localCtx.currentTime + delay;
      const osc = localCtx.createOscillator();
      const g = localCtx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, t);
      if (endFreq) osc.frequency.exponentialRampToValueAtTime(endFreq, t + dur);
      g.gain.setValueAtTime(vol, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + dur);
      osc.connect(g);
      g.connect(localCtx.destination);
      osc.start(t);
      osc.stop(t + dur + 0.01);
    } catch (e) {}
  }

  const playGear = () => playTone(520, 'triangle', 0.045, 0.13, 0, 140);
  const playHarpError = () => {
    [587.3, 622.2, 880, 932.3].forEach((f, i) => playTone(f, 'sine', 0.95, 0.075, i * 0.035));
    playTone(112, 'sine', 0.18, 0.22, 0.2, 42);
  };
  const playChime = () => [440, 554.4, 659.3, 880].forEach((f, i) => playTone(f, 'sine', 1.2, 0.085, i * 0.055));

  function spawnSparks() {
    const frag = document.createDocumentFragment();
    for (let i = 0; i < 18; i++) {
      const s = document.createElement('span');
      s.className = 'spark';
      const a = (Math.PI * 2 * i) / 18;
      const d = 55 + Math.random() * 75;
      s.style.left = `${25 + Math.random() * 50}%`;
      s.style.top = `${30 + Math.random() * 40}%`;
      s.style.setProperty('--dx', `${Math.cos(a) * d}px`);
      s.style.setProperty('--dy', `${Math.sin(a) * d}px`);
      frag.appendChild(s);
    }
    sparksLayer.replaceChildren(frag);
  }

  function unlockApp() {
    isBusy = true;
    errorMsg.classList.remove('visible');
    cells.forEach(c => c.blur());
    playChime();
    spawnSparks();
    gate.classList.add('unlocking');

    setTimeout(() => {
      gate.classList.add('unlocked-dive');
      const app = document.getElementById('app-content');
      if (app) app.style.display = 'flex';
      if (typeof window.reshuffle === 'function') window.reshuffle();
    }, 720);

    setTimeout(() => gate.remove(), 1620);
  }

  function triggerError() {
    isBusy = true;
    playHarpError();
    cardLeft.classList.remove('tremble');
    cardRight.classList.remove('tremble');
    lockEl.classList.remove('error-wave');
    void lockEl.offsetWidth;
    cardLeft.classList.add('tremble');
    cardRight.classList.add('tremble');
    lockEl.classList.add('error-wave');

    const target = Math.random() < 0.5 ? cardLeft : cardRight;
    setTimeout(() => {
      target.classList.add('flip-back');
      setTimeout(() => target.classList.remove('flip-back'), 380);
    }, 160);

    errorMsg.classList.add('visible');
    setTimeout(() => {
      cells.forEach(c => { c.value = ''; c.classList.remove('filled'); });
      isBusy = false;
      cells[0].focus();
    }, 820);
  }

  cells.forEach((cell, idx) => {
    cell.addEventListener('pointerdown', playGear);
    cell.addEventListener('input', (e) => {
      if (isBusy) { cell.value = ''; return; }
      const d = e.target.value.replace(/\D/g, '').slice(-1);
      cell.value = d;
      if (d) {
        playGear();
        cell.classList.add('filled');
        errorMsg.classList.remove('visible');
        if (idx < 3) cells[idx + 1].focus();
        else {
          const code = cells.map(c => c.value).join('');
          code === SECRET_PIN ? unlockApp() : triggerError();
        }
      } else {
        cell.classList.remove('filled');
      }
    });
    cell.addEventListener('keydown', (e) => {
      if (isBusy) return;
      if (e.key === 'Backspace') {
        playGear();
        if (cell.value) { cell.value = ''; cell.classList.remove('filled'); }
        else if (idx > 0) { cells[idx - 1].focus(); cells[idx - 1].value = ''; cells[idx - 1].classList.remove('filled'); }
      }
    });
  });

  setTimeout(() => cells[0]?.focus(), 100);
})();

