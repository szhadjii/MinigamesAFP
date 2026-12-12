// Aknakereső – a közös common.js (api, showUser, logout, showTop3) és a theme.js mellé.
// A bejelentkezés elvesztése (401) a bejelentkezési oldalra irányít (F-34).
redirectOn401 = true;

// A scores táblában használt játékazonosító = a backend GAME állandója (Games/minesweeper.py).
const GAME_ID = "minesweeper";

const LEVEL_NAMES = { easy: "könnyű", medium: "közepes", hard: "nehéz" };

// Cellakódok (lásd Games/minesweeper.py)
const HIDDEN = -1, FLAG = -2, MINE = -3, EXPLODED = -4, WRONG_FLAG = -5;

let game = null;        // a szerver állapota: rows, cols, mines_left, board, elapsed, status, ...
let busy = false;
let flagMode = false;
let timerId = null;
let timerBase = 0;      // a játék kezdete a böngésző óráján (ms)

const difficultySelect = document.getElementById("difficulty");
const newGameBtn = document.getElementById("new-game-btn");
const messageEl = document.getElementById("message");
const gameEl = document.getElementById("game");
const infoEl = document.getElementById("mine-info");
const flagModeBtn = document.getElementById("flag-mode-btn");
const boardEl = document.getElementById("board");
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

// Időmérés ---------------------------------------------------------------------

function seconds() {
  if (game === null) return 0;
  if (game.status === "finished" || !game.started) return game.elapsed;
  return Math.max(0, Math.floor((Date.now() - timerBase) / 1000));
}

function renderInfo() {
  if (game === null) return;
  infoEl.textContent = "Aknák hátra: " + game.mines_left + " · Idő: " + seconds() + " mp";
}

function stopTimer() {
  if (timerId !== null) {
    clearInterval(timerId);
    timerId = null;
  }
}

function syncTimer() {
  stopTimer();
  if (game !== null && game.status === "in_progress" && game.started) {
    timerBase = Date.now() - game.elapsed * 1000;
    timerId = setInterval(renderInfo, 1000);
  }
}

// Megjelenítés ---------------------------------------------------------------

function cellView(value) {
  if (value >= 1) return { text: String(value), cls: "open n" + value };
  if (value === 0) return { text: "", cls: "open" };
  if (value === FLAG) return { text: "🚩", cls: "flag" };
  if (value === MINE) return { text: "💣", cls: "mine" };
  if (value === EXPLODED) return { text: "💥", cls: "exploded" };
  if (value === WRONG_FLAG) return { text: "✖", cls: "wrong-flag" };
  return { text: "", cls: "hidden" };
}

function render() {
  if (game === null) {
    stopTimer();
    gameEl.hidden = true;
    resultEl.hidden = true;
    messageEl.textContent = "Válassz nehézségi szintet, és kattints az Új játék gombra.";
    return;
  }

  const finished = game.status === "finished";

  boardEl.style.gridTemplateColumns = "repeat(" + game.cols + ", var(--cell-size))";
  boardEl.innerHTML = "";
  for (let r = 0; r < game.rows; r++) {
    for (let c = 0; c < game.cols; c++) {
      const value = game.board[r][c];
      const view = cellView(value);
      const cell = document.createElement("button");
      cell.type = "button";
      cell.className = "mine-cell " + view.cls;
      cell.textContent = view.text;
      cell.dataset.row = r;
      cell.dataset.col = c;
      cell.disabled = finished || value >= 0;   // felfedett mezőre és játék végén nem lehet kattintani
      cell.setAttribute("aria-label", "Sor " + (r + 1) + ", oszlop " + (c + 1));
      boardEl.appendChild(cell);
    }
  }
  gameEl.hidden = false;
  renderInfo();

  if (finished) {
    messageEl.textContent = "A játék véget ért.";
    resultTextEl.textContent = game.won
      ? "Gratulálok, kitisztítottad a mezőt! Idő: " + game.elapsed + " mp. Pont: " + game.points
      : "Aknára léptél. Idő: " + game.elapsed + " mp. Pont: " + game.points;
    resultEl.hidden = false;
  } else {
    messageEl.textContent = game.started ? "Tisztítsd meg a mezőt az aknák nélkül!" :
      "Kattints egy mezőre a kezdéshez. Az első kattintás biztonságos.";
    resultEl.hidden = true;
  }
}

function applyState(data) {
  game = data;
  syncTimer();
  render();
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
  const result = await api("/minesweeper/start", "POST", { difficulty: difficultySelect.value });
  busy = false;

  if (!result.ok) {
    showError(errorText(result.status, result.data));
    return;   // a jelenlegi játék változatlan marad
  }
  clearError();
  applyState(result.data);
}

async function sendMove(path, row, col) {
  if (busy || game === null || game.status === "finished") return;
  busy = true;
  const result = await api(path, "POST", { row: row, col: col });
  busy = false;

  if (!result.ok) {
    showError(errorText(result.status, result.data));
    if (result.status === 404 || result.status === 409) await loadState();   // újraszinkronizálás
    return;
  }

  clearError();
  const wasFinished = game.status === "finished";
  applyState(result.data);
  if (!wasFinished && game.status === "finished") loadTop3();
}

async function loadState() {
  const result = await api("/minesweeper/current");
  if (result.ok) {
    if (result.data.difficulty) difficultySelect.value = result.data.difficulty;
    applyState(result.data);
  } else if (result.status === 404) {
    game = null;
    stopTimer();
    render();
  } else {
    showError(errorText(result.status, result.data));
  }
}

function setFlagMode(on) {
  flagMode = on;
  flagModeBtn.setAttribute("aria-pressed", on ? "true" : "false");
  flagModeBtn.textContent = "Zászló mód: " + (on ? "be" : "ki");
}

// Eseménykezelők ---------------------------------------------------------------

function cellOf(event) {
  const cell = event.target.closest(".mine-cell");
  return cell === null || cell.disabled ? null : cell;
}

boardEl.addEventListener("click", function (event) {
  const cell = cellOf(event);
  if (cell === null) return;
  sendMove(flagMode ? "/minesweeper/flag" : "/minesweeper/reveal", Number(cell.dataset.row), Number(cell.dataset.col));
});

boardEl.addEventListener("contextmenu", function (event) {
  event.preventDefault();   // jobb kattintás: zászló ki-be
  const cell = cellOf(event);
  if (cell === null) return;
  sendMove("/minesweeper/flag", Number(cell.dataset.row), Number(cell.dataset.col));
});

flagModeBtn.addEventListener("click", function () {
  setFlagMode(!flagMode);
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
