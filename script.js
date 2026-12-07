let currentMode = 'single';
let drawnCards = [];
let revealed = new Set();
let foolDataUrl = null;
let sharedAudioCtx = null;

function getAudioContext() {
  if (!sharedAudioCtx) {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (AudioCtx) sharedAudioCtx = new AudioCtx();
  }
  if (sharedAudioCtx && sharedAudioCtx.state === 'suspended') {
    sharedAudioCtx.resume().catch(() => {});
  }
  return sharedAudioCtx;
}

// Звук перетасовки колоды (веерный шелест карт)
function playShuffleSound() {
  const ctx = getAudioContext();
  if (!ctx) return;

  for (let i = 0; i < 9; i++) {
    const startTime = ctx.currentTime + i * 0.045;
    const bufferSize = Math.floor(ctx.sampleRate * 0.04);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);

    for (let j = 0; j < bufferSize; j++) {
      data[j] = (Math.random() * 2 - 1) * Math.exp(-j / (bufferSize * 0.35));
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1800 + Math.random() * 600;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.18, startTime);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.04);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    noise.start(startTime);
  }
}

// Мягкий звук переворота одной карты
function playFlipSound() {
  const ctx = getAudioContext();
  if (!ctx) return;

  const startTime = ctx.currentTime;
  const bufferSize = Math.floor(ctx.sampleRate * 0.06);
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);

  for (let j = 0; j < bufferSize; j++) {
    data[j] = (Math.random() * 2 - 1) * Math.exp(-j / (bufferSize * 0.3));
  }

  const noise = ctx.createBufferSource();
  noise.buffer = buffer;

  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = 1350;

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.15, startTime);
  gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.06);

  noise.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);

  noise.start(startTime);
}

function checkPin() {
  const val = document.getElementById('pin-input').value.trim();
  const err = document.getElementById('lock-error');
  if (val === '1987') {
    document.getElementById('lock-screen').style.display = 'none';
    document.getElementById('app-content').style.display = 'flex';
    reshuffle();
  } else {
    err.textContent = 'Неверный год. Попробуйте ещё раз.';
  }
}

// Умная загрузка картинки: проверяет и .jpg, и .JPG
function loadSmartImage(imgEl, baseName, addFoolTitle) {
  if (addFoolTitle && foolDataUrl) {
    imgEl.src = foolDataUrl;
    imgEl.style.display = 'block';
    return;
  }

  const tryExt = (exts) => {
    if (!exts.length) {
      imgEl.style.display = 'none';
      return;
    }
    const src = `${baseName}.${exts[0]}`;
    const tester = new Image();
    tester.onload = () => {
      if (addFoolTitle) {
        const canvas = document.createElement('canvas');
        canvas.width = tester.width;
        canvas.height = tester.height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(tester, 0, 0);
        ctx.font = `bold ${Math.round(canvas.width * 0.056)}px Georgia, serif`;
        ctx.fillStyle = '#1f160a';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('THE FOOL', canvas.width * 0.5, canvas.height * 0.878);
        foolDataUrl = canvas.toDataURL('image/jpeg', 0.92);
        imgEl.src = foolDataUrl;
      } else {
        imgEl.src = src;
      }
      imgEl.style.display = 'block';
    };
    tester.onerror = () => tryExt(exts.slice(1));
    tester.src = src;
  };

  tryExt(['jpg', 'JPG', 'webp', 'WEBP', 'png']);
}

function drawRandom(count) {
  const copy = [...ARCANA];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, count);
}

function setMode(mode) {
  currentMode = mode;
  document.getElementById('tab-single').classList.toggle('active', mode === 'single');
  document.getElementById('tab-three').classList.toggle('active', mode === 'three');
  document.getElementById('tab-gallery').classList.toggle('active', mode === 'gallery');

  const spread = document.getElementById('spread-section');
  const gallery = document.getElementById('gallery-section');

  if (mode === 'gallery') {
    spread.style.display = 'none';
    gallery.classList.add('visible');
    renderGallery();
  } else {
    spread.style.display = 'flex';
    gallery.classList.remove('visible');
    reshuffle();
  }
}

function reshuffle() {
  playShuffleSound();
  revealed.clear();
  const box = document.getElementById('reading-box');
  box.classList.remove('visible');
  box.innerHTML = '';

  const count = currentMode === 'single' ? 1 : 3;
  drawnCards = drawRandom(count);

  const labels = currentMode === 'single'
    ? ['Ваш аромат-талисман']
    : ['1. Прошлое (Корни)', '2. Настоящее (Сердце)', '3. Будущее (Шлейф)'];

  const container = document.getElementById('cards-container');
  container.innerHTML = drawnCards.map((card, idx) => `
    <div class="card-unit">
      <div class="unit-label">${labels[idx]}</div>
      <div class="tarot-card" id="card-${idx}" onclick="flipCard(${idx})">
        <div class="tarot-inner">
          <div class="card-side card-back">
            <img id="back-${idx}" style="display:none" alt="Рубашка">
            <div class="back-pattern">✦</div>
          </div>
          <div class="card-side card-front">
            <img id="front-${idx}" style="display:none" alt="${card.en}">
            <div class="front-fallback">
              <div class="fb-roman">${card.roman}</div>
              <div class="fb-perfume">${card.perfume}</div>
              <div class="fb-ribbon">${card.en}</div>
            </div>
          </div>
        </div>
      </div>
      <div class="tap-tip" id="tip-${idx}">Нажмите на карту</div>
    </div>
  `).join('');

  drawnCards.forEach((card, idx) => {
    loadSmartImage(document.getElementById(`back-${idx}`), 'back', false);
    loadSmartImage(document.getElementById(`front-${idx}`), `${card.id}`, card.id === 0);
  });
}

function flipCard(idx) {
  if (revealed.has(idx)) return;
  playFlipSound();
  revealed.add(idx);
  document.getElementById(`card-${idx}`).classList.add('flipped');
  const tip = document.getElementById(`tip-${idx}`);
  if (tip) tip.style.visibility = 'hidden';
  renderReading();
}

function renderReading() {
  const box = document.getElementById('reading-box');
  if (!revealed.size) return;

  const labels = currentMode === 'single'
    ? ['Аромат дня']
    : ['Прошлое (Корни)', 'Настоящее (Сердце)', 'Будущее (Шлейф)'];

  const sorted = Array.from(revealed).sort((a, b) => a - b);
  box.innerHTML = sorted.map(idx => {
    const c = drawnCards[idx];
    return `
      <div class="read-block">
        <div class="read-title">${currentMode === 'three' ? labels[idx] + ' • ' : ''}${c.roman}. ${c.en} (${c.ru})</div>
        <div class="read-perfume">${c.perfume}</div>
        <div class="read-text"><strong>Ноты:</strong> ${c.notes}</div>
        <div class="read-text"><strong>Символика:</strong> ${c.symbol}</div>
        <div class="read-quote">«${c.message}»</div>
      </div>
    `;
  }).join('');

  box.classList.add('visible');
}

function renderGallery() {
  const gallery = document.getElementById('gallery-section');
  gallery.innerHTML = ARCANA.map(c => `
    <div class="gal-item">
      <img class="gal-img" id="gal-${c.id}" style="display:none" loading="lazy" alt="${c.en}">
      <div class="gal-head">
        <span>${c.roman}. ${c.en}</span>
        <span>${c.ru}</span>
      </div>
      <div class="gal-perfume">${c.perfume}</div>
      <div class="gal-notes"><strong>Ноты:</strong> ${c.notes}</div>
      <div class="gal-msg">«${c.message}»</div>
    </div>
  `).join('');

  ARCANA.forEach(c => {
    loadSmartImage(document.getElementById(`gal-${c.id}`), `${c.id}`, c.id === 0);
  });
}
