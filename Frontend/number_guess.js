// Számkitaláló – a közös common.js (api, showUser, logout, showTop3) és a theme.js mellé.
// A bejelentkezés elvesztése (401) a bejelentkezési oldalra irányít (F-34).
redirectOn401 = true;

// A scores táblában használt játékazonosító = a backend GAME állandója (Games/number_guess.py).
// FIGYELEM: az index.js-ben a Számkitaláló azonosítója "number"; a kettőnek egyeznie kell.
const GAME_ID = "number_guess";

const LEVEL_NAMES = { easy: "könnyű", medium: "közepes", hard: "nehéz" };

let game = null;   // range_min, range_max, difficulty, guesses, history, status (+ secret, points)
let busy = false;

const difficultySelect = document.getElementById("difficulty");
const newGameBtn = document.getElementById("new-game-btn");
const messageEl = document.getElementById("message");
const gameEl = document.getElementById("game");
const rangeEl = document.getElementById("range");
const countEl = document.getElementById("count");
const formEl = document.getElementById("guess-form");
const inputEl = document.getElementById("guess-input");
const guessBtn = document.getElementById("guess-btn");
const feedbackEl = document.getElementById("feedback");
const historyEl = document.getElementById("history");
const errorEl = document.getElementById("error");
const resultEl = document.getElementById("result");
const resultTextEl = document.getElementById("result-text");
const levelEl = document.getElementById("top3-level");
const top3El = document.getElementById("top3");

// Hibaüzenetek (6.2 táblázat) -----------------------------------------------

function errorText(status, data) {
  switch (status) {
    case 0:
      return "A szerver nem érhető el.";
    case 400:
      return "Érvénytelen kérés.";
    case 401:
      return "Kérjük, jelentkezz be.";
    case 403:
      return "A fiók le van tiltva.";
    case 404:
      return "Nincs folyamatban lévő játék.";
    case 409:
      return "A játék véget ért. Indíts új játékot.";
    case 503:
      return "Jelenleg nincs elérhető tartalom ehhez a játékhoz.";
    default:
      return "Ismeretlen hiba történt. Próbáld újra.";
  }
}

function showError(text) {
  errorEl.textContent = text;
  errorEl.hidden = false;
}

function clearError() {
  errorEl.textContent = "";
  errorEl.hidden = true;
}

// Megjelenítés ---------------------------------------------------------------

function hintText(result) {
  if (result === "higher") return "A gondolt szám NAGYOBB.";
  if (result === "lower") return "A gondolt szám KISEBB.";
  return "Eltaláltad!";
}

function render() {
  if (game === null) {
    gameEl.hidden = true;
    resultEl.hidden = true;
    messageEl.textContent = "Válassz nehézségi szintet, és kattints az Új játék gombra.";
    return;
  }

  const finished = game.status === "finished";

  rangeEl.textContent = "Gondoltam egy számra " + game.range_min + " és " + game.range_max + " között.";
  countEl.textContent = "Tippek száma: " + game.guesses;
  inputEl.min = game.range_min;
  inputEl.max = game.range_max;
  inputEl.disabled = finished;
  guessBtn.disabled = finished;

  historyEl.innerHTML = "";
  for (const entry of game.history) {
    const item = document.createElement("li");
    item.textContent = entry.guess + " – " + (entry.result === "correct" ? "eltaláltad" :
      entry.result === "higher" ? "a szám NAGYOBB" : "a szám KISEBB");
    historyEl.appendChild(item);
  }
  gameEl.hidden = false;

  if (finished) {
    messageEl.textContent = "A játék véget ért.";
    resultTextEl.textContent = "Eltaláltad! A szám: " + game.secret + ". Tippek száma: " +
      game.guesses + ". Pont: " + game.points;
    resultEl.hidden = false;
  } else {
    messageEl.textContent = "Találd ki a gondolt számot!";
    resultEl.hidden = true;
    inputEl.focus();
  }
}

function loadTop3() {
  const difficulty = difficultySelect.value;
  levelEl.textContent = LEVEL_NAMES[difficulty];
  return showTop3(GAME_ID, top3El, difficulty);   // a lista szintenként külön készül (F-08)
}

// Szerverhívások ---------------------------------------------------------------

async function startGame() {
  if (busy) return;
  busy = true;
  const result = await api("/number/start", "POST", { difficulty: difficultySelect.value });
  busy = false;

  if (!result.ok) {
    showError(errorText(result.status, result.data));
    return;   // a jelenlegi játék változatlan marad
  }
  game = result.data;
  game.status = "in_progress";
  game.history = game.history || [];
  game.guesses = game.guesses || 0;
  clearError();
  feedbackEl.textContent = "";
  inputEl.value = "";
  render();
}

async function makeGuess() {
  if (busy || game === null || game.status === "finished") return;

  // Nem egész vagy tartományon kívüli tipp: nem megy a szerverre, nem számít bele.
  const raw = inputEl.value.trim();
  const value = Number(raw);
  if (raw === "" || !Number.isInteger(value) || value < game.range_min || value > game.range_max) {
    showError("Adj meg egy egész számot " + game.range_min + " és " + game.range_max + " között!");
    return;
  }

  busy = true;
  const result = await api("/number/guess", "POST", { guess: value });
  busy = false;

  if (!result.ok) {
    showError(errorText(result.status, result.data));
    if (result.status === 404 || result.status === 409) await loadState();
    return;
  }

  clearError();
  const data = result.data;
  game.guesses = data.guesses;
  game.history.push({ guess: value, result: data.result });
  feedbackEl.textContent = hintText(data.result);
  inputEl.value = "";

  if (data.status === "finished") {
    game.status = "finished";
    game.secret = data.secret !== undefined ? data.secret : value;
    game.points = data.points;
    render();
    loadTop3();
  } else {
    render();
  }
}

async function loadState() {
  const result = await api("/number/current");
  if (result.ok) {
    game = result.data;
    game.status = "in_progress";
    if (game.difficulty) difficultySelect.value = game.difficulty;
    feedbackEl.textContent = "";
  } else if (result.status === 404) {
    game = null;
  } else {
    showError(errorText(result.status, result.data));
    return;
  }
  render();
}

// Eseménykezelők ---------------------------------------------------------------

formEl.addEventListener("submit", function (event) {
  event.preventDefault();
  makeGuess();
});

newGameBtn.addEventListener("click", startGame);
document.getElementById("replay-btn").addEventListener("click", startGame);
difficultySelect.addEventListener("change", loadTop3);
document.getElementById("logout-btn").addEventListener("click", logout);

// Init -------------------------------------------------------------------------

async function init() {
  const me = await showUser();
  if (!me.ok) {
    if (me.status === 0) showError(errorText(0, null));
    return;
  }
  await loadState();   // folyamatban lévő játék folytatása oldalbetöltés után
  loadTop3();
}

init();
