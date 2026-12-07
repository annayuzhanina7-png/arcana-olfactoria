pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cloudflare.com';

let pdfDoc1 = null;
let pdfDoc2 = null;
const pageCache = {};
let currentMode = 'single';
let drawnCards = [];
let revealedIndices = new Set();

function checkPin() {
  const val = document.getElementById('pin-input').value.trim();
  const err = document.getElementById('lock-error');
  if (val === '1987') {
    document.getElementById('lock-screen').style.display = 'none';
    document.getElementById('app-content').style.display = 'flex';
    reshuffle();
    initPdfs();
  } else {
    err.textContent = 'Неверный год. Попробуйте ещё раз.';
  }
}

async function initPdfs() {
  try {
    pdfDoc1 = await pdfjsLib.getDocument('part1.pdf').promise;
    pdfDoc2 = await pdfjsLib.getDocument('part2.pdf').promise;
    renderCurrentCards();
  } catch (e) {
    console.error('Ошибка загрузки PDF:', e);
  }
}

async function getCardImage(cardId) {
  if (pageCache[cardId]) return pageCache[cardId];
  let doc = null;
  let pageNum = 1;

  if (cardId === 'back') { doc = pdfDoc2; pageNum = 11; }
  else if (cardId <= 11) { doc = pdfDoc1; pageNum = cardId + 1; }
  else { doc = pdfDoc2; pageNum = cardId - 11; }

  if (!doc) return null;
  const page = await doc.getPage(pageNum);
  const viewport = page.getViewport({ scale: 1.5 });
  const canvas = document.createElement('canvas');
  canvas.width = viewport.width;
  canvas.height = viewport.height;

  const ctx = canvas.getContext('2d');
  await page.render({ canvasContext: ctx, viewport }).promise;

  // Автоматически вписываем THE FOOL на золотую ленту 0-й карты
  if (cardId === 0) {
    ctx.save();
    ctx.font = `bold ${Math.round(canvas.width * 0.056)}px "Cinzel", Georgia, serif`;
    ctx.fillStyle = '#1f160a';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('THE FOOL', canvas.width * 0.5, canvas.height * 0.878);
    ctx.restore();
  }

  const dataUrl = canvas.toDataURL('image/jpeg', 0.92);
  pageCache[cardId] = dataUrl;
  return dataUrl;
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
  document.querySelectorAll('.tab-btn').forEach((btn, idx) => {
    btn.classList.toggle('active',
      (mode === 'single' && idx === 0) ||
      (mode === 'three' && idx === 1) ||
      (mode === 'gallery' && idx === 2)
    );
  });

  const spreadView = document.getElementById('spread-view');
  const galleryView = document.getElementById('gallery-view');

  if (mode === 'gallery') {
    spreadView.style.display = 'none';
    galleryView.classList.add('visible');
    renderGallery();
  } else {
    spreadView.style.display = 'flex';
    galleryView.classList.remove('visible');
    reshuffle();
  }
}

function reshuffle() {
  revealedIndices.clear();
  const readingBox = document.getElementById('reading-box');
  readingBox.classList.remove('visible');
  readingBox.innerHTML = '';

  const count = currentMode === 'single' ? 1 : 3;
  drawnCards = drawRandom(count);

  const labels = currentMode === 'single'
    ? ['Ваш аромат-талисман']
    : ['1. Прошлое (Корни)', '2. Настоящее (Сердце)', '3. Будущее (Шлейф)'];

  const container = document.getElementById('cards-container');
  container.innerHTML = drawnCards.map((card, idx) => `
    <div class="card-slot">
      <div class="slot-label">${labels[idx]}</div>
      <div class="tarot-card" id="card-${idx}" onclick="flipCard(${idx})">
        <div class="tarot-card-inner">
          <div class="card-face card-back">
            <img id="back-img-${idx}" style="display:none" alt="Рубашка">
            <div class="back-ornament"><div class="compass-star">✦</div></div>
          </div>
          <div class="card-face card-front">
            <img class="art-img" id="front-img-${idx}" style="display:none" alt="${card.en}">
            <div class="fallback-art">
              <div class="arcana-num">${card.roman}</div>
              <div class="perfume-badge">${card.perfume}</div>
              <div class="arcana-title-ribbon">${card.en}</div>
            </div>
          </div>
        </div>
      </div>
      <div class="tap-caption" id="hint-${idx}">Нажмите на карту, чтобы открыть</div>
    </div>
  `).join('');

  renderCurrentCards();
}

async function renderCurrentCards() {
  if (!pdfDoc1 || !pdfDoc2) return;
  const backUrl = await getCardImage('back');
  drawnCards.forEach(async (card, idx) => {
    if (backUrl) {
      const bImg = document.getElementById(`back-img-${idx}`);
      if (bImg) { bImg.src = backUrl; bImg.style.display = 'block'; }
    }
    const frontUrl = await getCardImage(card.id);
    if (frontUrl) {
      const fImg = document.getElementById(`front-img-${idx}`);
      if (fImg) { fImg.src = frontUrl; fImg.style.display = 'block'; }
    }
  });
}

function flipCard(idx) {
  if (revealedIndices.has(idx)) return;
  revealedIndices.add(idx);
  document.getElementById(`card-${idx}`).classList.add('flipped');
  const hint = document.getElementById(`hint-${idx}`);
  if (hint) hint.style.visibility = 'hidden';
  updateReading();
}

function updateReading() {
  const readingBox = document.getElementById('reading-box');
  if (revealedIndices.size === 0) return;

  const labels = currentMode === 'single'
    ? ['Аромат дня']
    : ['Прошлое (Корни)', 'Настоящее (Сердце)', 'Будущее (Шлейф)'];

  const sorted = Array.from(revealedIndices).sort((a, b) => a - b);

  readingBox.innerHTML = sorted.map(idx => {
    const c = drawnCards[idx];
    return `
      <div class="reading-item">
        <div class="reading-header">${currentMode === 'three' ? labels[idx] + ' • ' : ''}${c.roman}. ${c.en} (${c.ru})</div>
        <div class="reading-perfume">${c.perfume}</div>
        <div class="reading-row"><strong>Ноты:</strong> ${c.notes}</div>
        <div class="reading-row"><strong>Символика:</strong> ${c.symbol}</div>
        <div class="message-quote">«${c.message}»</div>
      </div>
    `;
  }).join('');

  readingBox.classList.add('visible');
}

async function renderGallery() {
  const gallery = document.getElementById('gallery-view');
  gallery.innerHTML = ARCANA.map(c => `
    <div class="gallery-card">
      <img class="gallery-thumb" id="gal-img-${c.id}" style="display:none" alt="${c.en}">
      <div class="gallery-card-top">
        <span>${c.roman}. ${c.en}</span>
        <span>${c.ru}</span>
      </div>
      <div class="gallery-perfume">${c.perfume}</div>
      <div class="gallery-notes"><strong>Ноты:</strong> ${c.notes}</div>
      <div class="gallery-msg">«${c.message}»</div>
    </div>
  `).join('');

  if (!pdfDoc1 || !pdfDoc2) return;
  for (const c of ARCANA) {
    const url = await getCardImage(c.id);
    const img = document.getElementById(`gal-img-${c.id}`);
    if (url && img) { img.src = url; img.style.display = 'block'; }
  }
}

if (!document.getElementById('lock-screen')) {
  reshuffle();
  initPdfs();
}
