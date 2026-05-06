function setupFlashCard(word, meaning) {
  const card = document.getElementById("flashCard");
  if (!card) return;

  card.innerHTML = `
    <div class="front">${meaning || ""}</div>
    <div class="back">${word || ""}</div>
  `;

  card.onclick = () => {
    card.classList.toggle("flip");
  };
}
