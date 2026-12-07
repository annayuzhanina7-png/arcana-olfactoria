const CORRECT_PIN = "1987";
let currentMode = "single";
let currentCards = [];
let pulledCardId = null;

// Проверка пин-кода
function checkPin() {
  const input = document.getElementById("pin-input");
  const error = document.getElementById("lock-error");
  if (input.value.trim() === CORRECT_PIN) {
    document.getElementById("lock-screen").classList.add("hidden");
    sessionStorage.setItem("arcana_unlocked", "1");
    if (typeof confetti === "function") {
      confetti({ particleCount: 65, spread: 70, origin: { y: 0.6 }, colors: ['#d4af37', '#f3e5ab', '#ffffff'] });
    }
  } else {
    error.textContent = "Неверный год. Попробуйте снова.";
    input.value = "";
    input.focus();
  }
}

// Навигация между экранами
function goHome() {
  document.getElementById("spread-view").classList.add("hidden");
  document.getElementById("gallery-view").classList.add("hidden");
  document.getElementById("home-portal").classList.remove("hidden");
}

function openSpread(mode) {
  currentMode = mode;
  document.getElementById("home-portal").classList.add("hidden");
  document.getElementById("gallery-view").classList.add("hidden");
  document.getElementById("spread-view").classList.remove("hidden");
  document.getElementById("spread-title").textContent =
    mode === "single" ? "Аромат дня (1 карта)" : "Три грани пути (3 карты)";
  reshuffle();
}

function openGallery() {
  document.getElementById("home-portal").classList.add("hidden");
  document.getElementById("spread-view").classList.add("hidden");
  document.getElementById("gallery-view").classList.remove("hidden");
  pulledCardId = null;
  renderGallery();
}

// Перемешивание колоды
function shuffleArray(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function reshuffle() {
  const count = currentMode === "single" ? 1 : 3;
  const labels = currentMode === "single" ? ["Ваш аромат-талисман"] : ["Прошлое", "Настоящее", "Будущее"];
  currentCards = shuffleArray(ARCANA_DECK).slice(0, count);

  const container = document.getElementById("cards-container");
  const readingBox = document.getElementById("reading-box");
  container.innerHTML = "";
  readingBox.innerHTML = "";

  currentCards.forEach((card, index) => {
    const slot = document.createElement("div");
    slot.className = "tarot-slot";
    slot.innerHTML = `
      <div class="slot-label">${labels[index]}</div>
      <div class="tarot-card" id="card-${index}" onclick="flipCard(${index}, '${labels[index]}')">
        <div class="tarot-inner">
          <div class="card-face card-back">
            <img src="back.JPG" alt="Рубашка" onerror="this.onerror=null; this.src='back.WEBP';">
          </div>
          <div class="card-face card-front">
            <img src="${card.id}.JPG" alt="${card.name}" onerror="this.onerror=null; this.src='${card.id}.WEBP';">
            <div class="card-front-overlay">
              <strong>${card.roman}. ${card.name}</strong>
              <small>${card.en}</small>
            </div>
          </div>
        </div>
      </div>
    `;
    container.appendChild(slot);
  });
}

function flipCard(index, positionLabel) {
  const cardEl = document.getElementById("card-" + index);
  if (!cardEl || cardEl.classList.contains("flipped")) return;

  cardEl.classList.add("flipped");
  const card = currentCards[index];
  const item = document.createElement("div");
  item.className = "reading-item";
  item.innerHTML = `
    <h3>${positionLabel}: ${card.roman}. ${card.name} (${card.en})</h3>
    <div class="reading-brand">Аромат: ${card.perfume}</div>
    <div class="reading-notes">Ноты: ${card.notes}</div>
    <div class="reading-desc">${card.text}</div>
  `;
  document.getElementById("reading-box").appendChild(item);
}

// Галерея всех 22 карт с эффектом выезда и открытием расшифровки при повторном нажатии
function renderGallery() {
  const grid = document.getElementById("gallery-grid");
  grid.innerHTML = ARCANA_DECK.map(card => `
    <div class="gallery-tile" id="tile-${card.id}" onclick="handleTileClick(${card.id})">
      <img src="${card.id}.JPG" alt="${card.name}" onerror="this.onerror=null; this.src='${card.id}.WEBP';">
      <span class="tile-badge">Открыть расшифровку</span>
      <div class="tile-caption">${card.roman}. ${card.name} • ${card.en}</div>
    </div>
  `).join("");
}

function handleTileClick(id) {
  if (pulledCardId === id) {
    openCardModal(id);
    return;
  }
  document.querySelectorAll(".gallery-tile").forEach(el => el.classList.remove("pulled"));
  const tile = document.getElementById("tile-" + id);
  if (tile) {
    tile.classList.add("pulled");
    pulledCardId = id;
  }
}

function openCardModal(id) {
  const card = ARCANA_DECK.find(c => c.id === id);
  if (!card) return;
  document.getElementById("modal-body").innerHTML = `
    <div class="roman-badge">${card.roman}</div>
    <img class="modal-img" src="${card.id}.JPG" alt="${card.name}" onerror="this.onerror=null; this.src='${card.id}.WEBP';">
    <h3 style="font-family:'Cinzel',serif; color:var(--gold); font-size:20px; margin-bottom:4px;">${card.name}</h3>
    <div style="font-family:'Cinzel',serif; color:var(--gold-bright); font-size:13px; letter-spacing:2px; margin-bottom:10px;">${card.en}</div>
    <div class="reading-brand">${card.perfume}</div>
    <div class="reading-notes">${card.notes}</div>
    <p class="reading-desc" style="text-align:left; margin-top:10px;">${card.text}</p>
  `;
  document.getElementById("card-modal").classList.remove("hidden");
}

function closeModal(event) {
  if (!event || event.target.id === "card-modal") {
    document.getElementById("card-modal").classList.add("hidden");
  }
}

window.addEventListener("DOMContentLoaded", () => {
  if (sessionStorage.getItem("arcana_unlocked") === "1") {
    document.getElementById("lock-screen").classList.add("hidden");
  }
});
