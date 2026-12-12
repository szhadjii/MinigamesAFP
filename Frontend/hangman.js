// Akasztófa – a közös common.js (api, showUser, logout, showTop3) és a theme.js mellé.

redirectOn401 = true;

const GAME_ID = "hangman";
const API_BASE = "/api/hangman";
const ALPHABET = "AÁBCDEÉFGHIÍJKLMNOÓÖŐPQRSTUÚÜŰVWXYZ";
const BODY_PARTS = ["head", "body", "left-arm", "right-arm", "left-leg", "right-leg"];
const POINTS_BY_MISTAKES = [100, 80, 60, 40, 20, 10, 0];

const difficultySelect = document.getElementById("difficulty");
const startBtn = document.getElementById("start-btn");
const hintBtn = document.getElementById("hint-btn");
const messageEl = document.getElementById("message");
const errorEl = document.getElementById("error");
const gameEl = document.getElementById("game");
const gameOverImg = document.getElementById("gameover-img");
const hintEl = document.getElementById("hint");
const wordEl = document.getElementById("word-display");
const mistakesEl = document.getElementById("mistakes");
const keyboardEl = document.getElementById("keyboard");
const resultEl = document.getElementById("result");
const resultTextEl = document.getElementById("result-text");
const resultDetailEl = document.getElementById("result-detail");
const againBtn = document.getElementById("again-btn");
const top3El = document.getElementById("top3");

let sessionId = null;
let finished = true;   // amíg nincs folyamatban játék, a tippelés le van tiltva
let busy = false;


function errorText(status, data) {
  if (status === 0) return "A szerver nem érhető el.";
  if (data && typeof data.error === "string" && data.error !== "") return data.error;
  return "Ismeretlen hiba történt. Próbáld újra.";
}

function showError(text) {
  errorEl.textContent = text;
  errorEl.hidden = false;
}

function clearError() {
  errorEl.textContent = "";
  errorEl.hidden = true;
}

function setMessage(text, kind) {
  messageEl.textContent = text;
  messageEl.className = kind || "";   // "ok" vagy "bad" (hangman.css), különben alap szín
}


function calculatePoints(mistakes) {
  return POINTS_BY_MISTAKES[Math.min(mistakes, POINTS_BY_MISTAKES.length - 1)];
}

function showWord(display) {
  wordEl.textContent = display.split("").join(" ");
}

function showMistakes(count, max) {
  mistakesEl.textContent = "Hibák: " + count + " / " + max;
  BODY_PARTS.forEach((part, index) => {
    // a hidden attribútum SVG elemen is elrejt (a style.css [hidden] szabálya miatt)
    document.getElementById("part-" + part).toggleAttribute("hidden", count <= index);
  });
}

function resetDrawing() {
  BODY_PARTS.forEach((part) => {
    document.getElementById("part-" + part).setAttribute("hidden", "");
  });
}

function buildKeyboard() {
  keyboardEl.innerHTML = "";
  for (const letter of ALPHABET) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "key";
    button.textContent = letter;
    button.addEventListener("click", () => guess(letter, button));
    keyboardEl.appendChild(button);
  }
}

function disableKeyboard() {
  keyboardEl.querySelectorAll(".key").forEach((key) => { key.disabled = true; });
}


function finishRound(data) {
  finished = true;
  disableKeyboard();
  hintBtn.hidden = true;

  const points = calculatePoints(data.mistakes);
  resultTextEl.textContent = data.won ? "Nyertél!" : "Vesztettél!";
  resultDetailEl.textContent = "";

  if (!data.won && data.target_word) {
    const word = document.createElement("div");
    word.textContent = "A helyes szó: ";
    const bold = document.createElement("b");
    bold.textContent = data.target_word;
    word.appendChild(bold);
    resultDetailEl.appendChild(word);
  }
  const score = document.createElement("div");
  score.textContent = "Pontszám: " + points + " pont (" + data.mistakes + " hiba)";
  resultDetailEl.appendChild(score);

  gameOverImg.hidden = data.won;
  resultEl.hidden = false;
  setMessage("", "");
  showTop3(GAME_ID, top3El);
}

// A szerver a tipp eredményét szövegben adja vissza ("Helyes ...", "...már tippelted..."),
// ezért ezt a szöveget vizsgáljuk. (Törékeny: ha a backend egyszer külön jelzést ad, azt érdemes használni.)
function applyAnswer(data) {
  showWord(data.display);
  showMistakes(data.mistakes, data.maxMistakes);
  if (data.finished) {
    finishRound(data);
  }
}


async function startGame() {
  if (busy) return;
  busy = true;
  clearError();
  // a régi kör azonnal megszűnik, a szó generálása másodpercekig is tarthat
  finished = true;
  disableKeyboard();
  hintBtn.hidden = true;
  resetDrawing();
  resultEl.hidden = true;
  gameOverImg.hidden = true;
  setMessage("Szó generálása...", "");
  startBtn.disabled = true;
  againBtn.disabled = true;

  const result = await api(API_BASE + "/start?difficulty=" + difficultySelect.value, "POST");

  busy = false;
  startBtn.disabled = false;
  againBtn.disabled = false;

  if (!result.ok) {
    gameEl.hidden = true;
    setMessage("", "");
    showError(errorText(result.status, result.data));
    return;
  }

  const data = result.data;
  sessionId = data.sessionId;
  finished = false;

  hintEl.textContent = "Tipp: " + data.hint;
  showWord(Array(data.wordLength).fill("_").join(""));
  showMistakes(0, data.maxMistakes);
  buildKeyboard();
  gameEl.hidden = false;
  hintBtn.hidden = false;
  hintBtn.disabled = false;
  hintBtn.textContent = "Segítség";
  setMessage("Válassz egy betűt!", "");
}

async function guess(letter, button) {
  if (finished || sessionId === null) return;
  clearError();
  button.disabled = true;

  const url = API_BASE + "/guess?sessionId=" + sessionId + "&letter=" + encodeURIComponent(letter);
  const result = await api(url, "POST");

  if (!result.ok) {
    button.disabled = false;   // újra lehet próbálni
    showError(errorText(result.status, result.data));
    return;
  }

  const data = result.data;
  if (data.message.includes("Helyes")) {
    button.classList.add("correct");
    setMessage(data.message, "ok");
  }
  else if (data.message.includes("már tippelted")) {
    setMessage(data.message, "bad");
  }
  else {
    button.classList.add("wrong");
    setMessage(data.message, "bad");
  }
  applyAnswer(data);
}

async function useHint() {
  if (finished || sessionId === null) return;
  clearError();
  hintBtn.disabled = true;

  const result = await api(API_BASE + "/hint?sessionId=" + sessionId, "POST");

  if (!result.ok) {
    hintBtn.disabled = false;
    showError(errorText(result.status, result.data));
    return;
  }

  const data = result.data;
  setMessage(data.message, "ok");
  applyAnswer(data);
  if (!data.finished) {
    hintBtn.textContent = "Segítség használva";
  }
}


// Fizikai billentyűzet: a betű megnyomása ugyanaz, mintha a gombra kattintanánk.
document.addEventListener("keydown", (event) => {
  if (finished || gameEl.hidden) return;
  if (event.ctrlKey || event.altKey || event.metaKey) return;   // pl. Ctrl+R ne tippeljen
  const tag = event.target.tagName;
  if (tag === "SELECT" || tag === "INPUT" || tag === "TEXTAREA") return;

  const letter = event.key.toUpperCase();
  if (event.key.length !== 1 || !ALPHABET.includes(letter)) return;

  const button = [...keyboardEl.querySelectorAll(".key")].find((key) => key.textContent === letter);
  if (button && !button.disabled) {
    button.click();
    event.preventDefault();
  }
});

startBtn.addEventListener("click", startGame);
againBtn.addEventListener("click", startGame);
hintBtn.addEventListener("click", useHint);
document.getElementById("logout-btn").addEventListener("click", logout);

async function init() {
  const me = await showUser();
  if (!me.ok && me.status === 0) {
    showError("A szerver nem érhető el.");
    return;
  }
  showTop3(GAME_ID, top3El);
}

init();
