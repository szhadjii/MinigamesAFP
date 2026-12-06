// Kvíz – a közös common.js (api, showUser, logout, showTop3) és a theme.js mellé.
// A bejelentkezés elvesztése (401) a bejelentkezési oldalra irányít (F-34).
redirectOn401 = true;

const GAME_ID = "quiz";

let quiz = null;          // a szerver állapota: question, index, question_count, correct_count
let busy = false;
let answered = false;     // az aktuális kérdésre már válaszoltunk
let pendingNext = null;   // a válasz után érkező következő kérdés

const newGameBtn = document.getElementById("new-game-btn");
const messageEl = document.getElementById("message");
const gameEl = document.getElementById("game");
const progressEl = document.getElementById("progress");
const questionEl = document.getElementById("question");
const optionsEl = document.getElementById("options");
const feedbackEl = document.getElementById("feedback");
const nextBtn = document.getElementById("next-btn");
const errorEl = document.getElementById("error");
const retryBtn = document.getElementById("retry-btn");
const resultEl = document.getElementById("result");
const resultTextEl = document.getElementById("result-text");
const top3El = document.getElementById("top3");

// Hibaüzenetek (6.2 táblázat) -----------------------------------------------

function errorText(status, data) {
  const serverText = data && typeof data.error === "string" ? data.error : "";

  switch (status) {
    case 0:
      return "A szerver nem érhető el.";
    case 400:
      if (serverText.includes("választás")) return "Érvénytelen választás.";
      return "Érvénytelen kérés.";
    case 401:
      return "Kérjük, jelentkezz be.";
    case 403:
      return "A fiók le van tiltva.";
    case 404:
      return "Nincs folyamatban lévő játék.";
    case 409:
      if (serverText.includes("már válaszoltál")) return "Erre a kérdésre már válaszoltál.";
      return "A játék véget ért. Indíts új játékot.";
    case 503:
      return "A tartalom generálása most nem sikerült. Próbáld újra.";
    default:
      return "Ismeretlen hiba történt. Próbáld újra.";
  }
}

function showError(text, canRetry) {
  errorEl.textContent = text;
  errorEl.hidden = false;
  retryBtn.hidden = !canRetry;
}

function clearError() {
  errorEl.textContent = "";
  errorEl.hidden = true;
  retryBtn.hidden = true;
}

// Megjelenítés ---------------------------------------------------------------

function renderProgress() {
  progressEl.textContent = (quiz.index + 1) + ". kérdés / " + quiz.question_count +
    " · Helyes válaszok: " + quiz.correct_count;
}

function renderQuestion() {
  if (quiz === null) {
    gameEl.hidden = true;
    return;
  }

  renderProgress();
  questionEl.textContent = quiz.question.text;
  optionsEl.innerHTML = "";
  quiz.question.options.forEach(function (text, i) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "option";
    button.textContent = text;
    button.dataset.index = i;
    optionsEl.appendChild(button);
  });

  feedbackEl.textContent = "";
  feedbackEl.className = "quiz-feedback";
  nextBtn.hidden = true;
  resultEl.hidden = true;
  answered = false;
  pendingNext = null;
  gameEl.hidden = false;
  messageEl.textContent = "Válaszolj a kérdésre!";
}

function setOptionsDisabled(disabled) {
  for (const button of optionsEl.children) button.disabled = disabled;
}

function showResult(data) {
  messageEl.textContent = "A játék véget ért.";
  resultTextEl.textContent = data.correct_count + " / " + quiz.question_count +
    " helyes válasz. Pont: " + data.points;
  resultEl.hidden = false;
}

function loadTop3() {
  return showTop3(GAME_ID, top3El);
}

// Szerverhívások ---------------------------------------------------------------

async function startGame() {
  if (busy) return;
  busy = true;
  clearError();
  resultEl.hidden = true;
  gameEl.hidden = true;
  newGameBtn.disabled = true;
  messageEl.textContent = "Kérdések betöltése… ⏳";   // betöltésjelző (F-22)

  const result = await api("/quiz/start", "POST");
  busy = false;
  newGameBtn.disabled = false;

  if (!result.ok) {
    messageEl.textContent = "";
    showError(errorText(result.status, result.data), true);   // újrapróbálás gomb
    return;
  }
  quiz = result.data;
  renderQuestion();
}

async function sendAnswer(index) {
  if (busy || quiz === null || answered) return;
  busy = true;
  setOptionsDisabled(true);

  const body = { choice: index, question_id: quiz.question.id };
  const result = await api("/quiz/answer", "POST", body);
  busy = false;

  if (!result.ok) {
    showError(errorText(result.status, result.data), false);
    if (result.status === 404 || result.status === 409) {
      await loadState();          // a kliens és a szerver állapota eltért: újraszinkronizálás
    } else {
      setOptionsDisabled(false);  // pl. szerverhiba: újra lehet próbálni
    }
    return;
  }

  clearError();
  answered = true;
  const data = result.data;
  quiz.correct_count = data.correct_count;
  renderProgress();

  optionsEl.children[data.correct_index].classList.add("correct");
  if (!data.correct) optionsEl.children[index].classList.add("wrong");
  feedbackEl.textContent = data.correct ? "Helyes!" : "Nem jó.";
  feedbackEl.className = "quiz-feedback " + (data.correct ? "ok" : "bad");

  if (data.status === "finished") {
    showResult(data);
    loadTop3();
  } else {
    pendingNext = { question: data.next_question, index: data.index };
    nextBtn.hidden = false;
    nextBtn.focus();
  }
}

function goNext() {
  if (pendingNext === null) return;
  quiz.question = pendingNext.question;
  quiz.index = pendingNext.index;
  renderQuestion();
}

async function loadState() {
  const result = await api("/quiz/current");
  if (result.ok) {
    quiz = result.data;
    renderQuestion();
  } else if (result.status === 404) {
    quiz = null;
    gameEl.hidden = true;
    messageEl.textContent = "Kattints az Új játék gombra a kezdéshez.";
  } else {
    showError(errorText(result.status, result.data), false);
  }
}

// Eseménykezelők ---------------------------------------------------------------

optionsEl.addEventListener("click", function (event) {
  const button = event.target.closest(".option");
  if (button === null || button.disabled) return;
  sendAnswer(Number(button.dataset.index));
});

nextBtn.addEventListener("click", goNext);
newGameBtn.addEventListener("click", startGame);
retryBtn.addEventListener("click", startGame);
document.getElementById("replay-btn").addEventListener("click", startGame);
document.getElementById("logout-btn").addEventListener("click", logout);

// Init -------------------------------------------------------------------------

async function init() {
  const me = await showUser();
  if (!me.ok) {
    if (me.status === 0) showError(errorText(0, null), false);
    return;
  }
  await loadState();   // folyamatban lévő játék folytatása oldalbetöltés után
  loadTop3();
}

init();
