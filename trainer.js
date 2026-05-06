function loadWord() {
  if (!filteredWords.length) return;

  const w = filteredWords[currentIndex];

  // پاک‌سازی کلمه
  const rawWord = w.word || "";
  window.cleanWord = rawWord
    .trim()
    .replace(/\s+/g, "")
    .normalize("NFC");

  document.getElementById("meaningTitle").innerText = w.fa || "";
  document.getElementById("progressInfo").innerText =
    `${currentIndex + 1} / ${filteredWords.length}`;

  // ===============================
  // کارت + آیکون بلندگو (اضافه شده)
  // ===============================
  setupFlashCard(`
    <span class="flash-word">${cleanWord}</span>
    <span class="speaker-icon" onclick="playAudio('${cleanWord}')">🔊</span>
  `, w.fa);

  const inputArea = document.getElementById("inputArea");
  const letterButtons = document.getElementById("letterButtons");
  const encouragementEl = document.getElementById("encouragement");
  const nextBtn = document.getElementById("nextBtn");

  if (inputArea) inputArea.innerHTML = "";
  if (letterButtons) letterButtons.innerHTML = "";
  if (encouragementEl) encouragementEl.innerText = "";
  if (nextBtn) nextBtn.disabled = true;

  // حروف کلمه
  const letters = cleanWord.split("");
  const inputs = [];

  // ساخت اینپوت‌ها (غیرفعال)
  letters.forEach((ch, i) => {
    const inp = document.createElement("input");
    inp.maxLength = 1;
    inp.className = "input-letter";
    inp.dataset.index = i;
    inp.disabled = true;

    inputArea.appendChild(inp);
    inputs.push(inp);
  });

  // ⭐⭐ Shuffle دکمه‌ها (Fisher–Yates) ⭐⭐
  for (let i = letters.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [letters[i], letters[j]] = [letters[j], letters[i]];
  }

  // ساخت دکمه‌های حروف
  letters.forEach((ch) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "letter-btn";
    btn.innerText = ch.toUpperCase();

    btn.addEventListener("click", () => {
      handleLetterClick(ch);
    });

    letterButtons.appendChild(btn);
  });

  window.currentInputs = inputs;
  highlightFirstEmpty();
}

// ----------------------------------------------------------------------

function handleLetterClick(ch) {
  if (!window.currentInputs || !window.currentInputs.length) return;

  for (let i = 0; i < currentInputs.length; i++) {
    const inp = currentInputs[i];

    if (!inp.value) {
      inp.value = ch;

      const expected = (cleanWord[i] || "").toLowerCase();
      const actual = ch.toLowerCase();

      if (actual === expected) {
        inp.classList.remove("wrong");
        inp.classList.add("correct");
      } else {
        inp.classList.remove("correct");
        inp.classList.add("wrong");
      }

      checkCompletion();
      highlightFirstEmpty();
      break;
    }
  }
}

// ----------------------------------------------------------------------

function highlightFirstEmpty() {
  if (!window.currentInputs) return;

  currentInputs.forEach(inp => {
    inp.classList.remove("active-input");
  });

  for (let i = 0; i < currentInputs.length; i++) {
    if (!currentInputs[i].value) {
      currentInputs[i].classList.add("active-input");
      return;
    }
  }
}

// ----------------------------------------------------------------------

function checkCompletion() {
  if (!window.currentInputs || !currentInputs.length) return;

  let allFilled = true;
  let allCorrect = true;

  for (let i = 0; i < cleanWord.length; i++) {
    const input = currentInputs[i];
    const expected = cleanWord[i].toLowerCase();
    const actual = (input.value || "").toLowerCase();

    if (!actual) {
      allFilled = false;
      allCorrect = false;
      continue;
    }

    if (actual !== expected) {
      allCorrect = false;
    }
  }

  const nextBtn = document.getElementById("nextBtn");
  const encouragementEl = document.getElementById("encouragement");

  if (allFilled && allCorrect) {
    nextBtn.disabled = false;
    encouragementEl.innerText = "آفرین! درست نوشتی ✨";
  } else {
    nextBtn.disabled = true;
    encouragementEl.innerText = "";
  }
}

// ----------------------------------------------------------------------

function checkAnswer() {
  if (!window.currentInputs || !currentInputs.length) return;

  let allCorrect = true;
  let allFilled = true;

  for (let i = 0; i < cleanWord.length; i++) {
    const input = currentInputs[i];
    const expected = cleanWord[i].toLowerCase();
    const actual = (input.value || "").toLowerCase();

    if (!actual) {
      allFilled = false;
      allCorrect = false;
      input.classList.add("wrong");
      continue;
    }

    if (actual === expected) {
      input.classList.add("correct");
      input.classList.remove("wrong");
    } else {
      input.classList.add("wrong");
      input.classList.remove("correct");
      allCorrect = false;
    }
  }

  const encouragementEl = document.getElementById("encouragement");
  const nextBtn = document.getElementById("nextBtn");

  if (allFilled && allCorrect) {
    encouragementEl.innerText = "عالی! آماده‌ی کلمه بعدی هستی ✅";
    nextBtn.disabled = false;
  } else {
    encouragementEl.innerText = "چند حرف اشتباهه، دوباره تلاش کن 🙂";
    nextBtn.disabled = true;
  }
}
