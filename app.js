let allWords = [];
let filteredWords = [];
let currentIndex = 0;
let currentArticle = "";
let currentInputs = [];
let cleanWord = "";

/* ============================= */
/* Load Words */
/* ============================= */

async function loadWords() {
  try {
    const res = await fetch("word.json");
    allWords = await res.json();
  } catch (err) {
    console.error("Failed to load words:", err);
    allWords = [];
  }
}

/* ============================= */
/* Page Navigation */
/* ============================= */

function showPage(pageId) {
  const pages = ["homePage", "categoryPage", "trainerPage"];
  pages.forEach(id => {
    const el = document.getElementById(id);
    if (el) el.style.display = id === pageId ? "block" : "none";
  });
}

function openCategory(article) {
  currentArticle = article;
  filteredWords = allWords.filter(w => w.article === article);
  currentIndex = parseInt(localStorage.getItem(`progress_${article}`) || "0", 10);
  if (currentIndex >= filteredWords.length) currentIndex = 0;

  const titleEl = document.getElementById("categoryTitle");
  if (titleEl) titleEl.textContent = `واژگان ${article}`;

  const contentEl = document.getElementById("categoryContent");
  if (contentEl) contentEl.innerHTML = "";

  showPage("categoryPage");
}

function goHome() {
  showPage("homePage");
}

function backToCategory() {
  showPage("categoryPage");
}

/* ============================= */
/* Word List */
/* ============================= */

function showWordList(article = currentArticle) {
  currentArticle = article;
  filteredWords = allWords.filter(w => w.article === article);

  const titleEl = document.getElementById("categoryTitle");
  if (titleEl)
    titleEl.textContent = `واژگان ${article} (${filteredWords.length})`;

  const contentEl = document.getElementById("categoryContent");
  if (!contentEl) return;

  contentEl.innerHTML = filteredWords
    .map(w => `
      <div class="word-item">
        <div class="de">
          <span>${w.article} ${w.word}</span>
          <span class="speaker-icon" onclick="playAudio('${w.word}')">🔊</span>
        </div>
        <div class="fa">${w.fa || ""}</div>
      </div>
    `)
    .join("");

  showPage("categoryPage");
}

/* ============================= */
/* Trainer */
/* ============================= */

function showTrainer(article = currentArticle) {
  currentArticle = article;
  filteredWords = allWords.filter(w => w.article === article);
  currentIndex = parseInt(localStorage.getItem(`progress_${article}`) || "0", 10);
  if (currentIndex >= filteredWords.length) currentIndex = 0;

  showPage("trainerPage");
  loadWord();
}

/* ============================= */
/* Load Single Word */
/* ============================= */

function loadWord() {
  const wordObj = filteredWords[currentIndex];
  if (!wordObj) return;

  cleanWord = (wordObj.word || "")
    .trim()
    .replace(/\s+/g, "")
    .normalize("NFC");

  const meaningTitle = document.getElementById("meaningTitle");
  const progressInfo = document.getElementById("progressInfo");
  const flashCard = document.getElementById("flashCard");
  const encouragement = document.getElementById("encouragement");
  const inputArea = document.getElementById("inputArea");
  const letterButtons = document.getElementById("letterButtons");
  const nextBtn = document.getElementById("nextBtn");

  if (meaningTitle)
    meaningTitle.textContent = `${wordObj.article} ${wordObj.fa || ""}`;

  if (progressInfo)
    progressInfo.textContent =
      `${currentIndex + 1} / ${filteredWords.length}`;

  if (flashCard)
    flashCard.textContent = wordObj.word || "";

  if (encouragement) encouragement.textContent = "";
  if (nextBtn) nextBtn.disabled = true;

  if (inputArea) inputArea.innerHTML = "";
  if (letterButtons) letterButtons.innerHTML = "";

  currentInputs = [];

  /* ساخت اینپوت‌ها */
  cleanWord.split("").forEach((ch, index) => {
    const inp = document.createElement("input");
    inp.className = "input-letter";
    inp.maxLength = 1;
    inp.disabled = true;
    inp.dataset.index = index;

    inputArea.appendChild(inp);
    currentInputs.push(inp);
  });

  /* ساخت دکمه‌های حروف */
  cleanWord.split("").forEach(ch => {
    const btn = document.createElement("button");
    btn.className = "letter-btn";
    btn.textContent = ch.toUpperCase();

    btn.addEventListener("click", () => {
      handleLetterClick(ch);
    });

    letterButtons.appendChild(btn);
  });

  highlightFirstEmpty();
}

/* ============================= */
/* Handle Letter Click */
/* ============================= */

function handleLetterClick(letter) {
  for (let i = 0; i < currentInputs.length; i++) {
    if (!currentInputs[i].value) {
      currentInputs[i].value = letter;

      const expected = cleanWord[i].toLowerCase();

      if (letter.toLowerCase() === expected) {
        currentInputs[i].classList.add("correct");
        currentInputs[i].classList.remove("wrong");
      } else {
        currentInputs[i].classList.add("wrong");
        currentInputs[i].classList.remove("correct");
      }

      checkCompletion();
      highlightFirstEmpty();
      break;
    }
  }
}

/* ============================= */
/* Highlight First Empty */
/* ============================= */

function highlightFirstEmpty() {
  currentInputs.forEach(inp =>
    inp.classList.remove("active-input")
  );

  for (let i = 0; i < currentInputs.length; i++) {
    if (!currentInputs[i].value) {
      currentInputs[i].classList.add("active-input");
      return;
    }
  }
}

/* ============================= */
/* Check Completion */
/* ============================= */

function checkCompletion() {
  const filled = currentInputs.every(inp => inp.value);

  if (!filled) return;

  const userWord = currentInputs.map(inp => inp.value).join("");

  const encouragement = document.getElementById("encouragement");
  const nextBtn = document.getElementById("nextBtn");

  if (userWord.toLowerCase() === cleanWord.toLowerCase()) {
    if (encouragement) encouragement.textContent = "✅ آفرین! درست بود!";
    if (nextBtn) nextBtn.disabled = false;
  } else {
    if (encouragement) encouragement.textContent = "❌ دوباره تلاش کن!";
  }
}

/* ============================= */
/* Check Button */
/* ============================= */

function checkAnswer() {
  checkCompletion();
}

/* ============================= */
/* Next Word */
/* ============================= */

function nextWord() {
  if (!filteredWords.length) return;

  currentIndex = (currentIndex + 1) % filteredWords.length;

  localStorage.setItem(
    `progress_${currentArticle}`,
    String(currentIndex)
  );

  loadWord();
}

/* ============================= */
/* Init */
/* ============================= */

document.addEventListener("DOMContentLoaded", async () => {
  await loadWords();
  if (document.getElementById("homePage")) {
    showPage("homePage");
  }
});

/* ============================= */
/* Play German Audio */
/* ============================= */
let currentUtterance = null;

function playAudio(text) {
  if (!text) return;

  if (!("speechSynthesis" in window)) {
    alert("مرورگر شما از پخش صدا پشتیبانی نمی‌کند.");
    return;
  }

  speechSynthesis.cancel();

  currentUtterance = new SpeechSynthesisUtterance(text);
  currentUtterance.lang = "de-DE";
  currentUtterance.rate = 0.95;
  currentUtterance.pitch = 1;

  const voices = speechSynthesis.getVoices();
  const germanVoice = voices.find(v => v.lang && v.lang.startsWith("de"));
  if (germanVoice) {
    currentUtterance.voice = germanVoice;
  }

  speechSynthesis.speak(currentUtterance);
}
