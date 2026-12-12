// Snake – a közös common.js (showUser, logout) és a theme.js mellé.
// A játék teljesen a böngészőben fut: a szerver nem vesz részt benne, pontszámot sem ment.

redirectOn401 = true;

const canvas = document.getElementById("snake-canvas");
const ctx = canvas.getContext("2d");
const startBtn = document.getElementById("start-btn");
const scoreEl = document.getElementById("score");
const messageEl = document.getElementById("message");
const errorEl = document.getElementById("error");
const gameEl = document.getElementById("game");

const GRID_SIZE = 20;
const TILE_COUNT = canvas.width / GRID_SIZE;
const TICK_MS = 100;
const POINTS_PER_FOOD = 10;

const DIRECTIONS = {
  arrowup: { dx: 0, dy: -1 },    w: { dx: 0, dy: -1 },
  arrowdown: { dx: 0, dy: 1 },   s: { dx: 0, dy: 1 },
  arrowleft: { dx: -1, dy: 0 },  a: { dx: -1, dy: 0 },
  arrowright: { dx: 1, dy: 0 },  d: { dx: 1, dy: 0 },
};

let snake = [];
let food = {};
let dx = 0;
let dy = 0;
let inputQueue = [];   // a lenyomott, de még le nem lépett irányok (legfeljebb 2)
let score = 0;
let gameLoop = null;
let gameRunning = false;


function showError(text) {
  errorEl.textContent = text;
  errorEl.hidden = false;
}

// A canvasra a JS rajzol, ezért a színeket a snake.css változóiból olvassuk ki
// (így a sötét/világos mód a canvason is érvényesül).
function color(name) {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}


function startGame() {
  snake = [{ x: 10, y: 10 }];
  dx = 1;
  dy = 0;
  inputQueue = [];
  score = 0;
  scoreEl.textContent = score;
  messageEl.textContent = "Játék folyamatban...";
  gameRunning = true;
  gameEl.hidden = false;
  startBtn.blur();   // hogy a szóköz/Enter ne indítsa újra véletlenül a játékot

  placeFood();
  if (gameLoop) clearInterval(gameLoop);
  gameLoop = setInterval(updateGame, TICK_MS);
  draw();
}

function updateGame() {
  if (!gameRunning) return;

  // lépésenként legfeljebb egy irányváltást hajtunk végre
  if (inputQueue.length > 0) {
    const next = inputQueue.shift();
    dx = next.dx;
    dy = next.dy;
  }

  const head = { x: snake[0].x + dx, y: snake[0].y + dy };

  if (head.x < 0 || head.x >= TILE_COUNT || head.y < 0 || head.y >= TILE_COUNT) {
    gameOver();
    return;
  }

  for (const segment of snake) {
    if (segment.x === head.x && segment.y === head.y) {
      gameOver();
      return;
    }
  }

  snake.unshift(head);

  if (head.x === food.x && head.y === food.y) {
    score += POINTS_PER_FOOD;
    scoreEl.textContent = score;
    if (!placeFood()) {
      gameOver(true);
      return;
    }
  } else {
    snake.pop();
  }

  draw();
}

function draw() {
  ctx.fillStyle = color("--snake-board");
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = color("--snake-food");
  ctx.beginPath();
  ctx.arc(food.x * GRID_SIZE + GRID_SIZE / 2, food.y * GRID_SIZE + GRID_SIZE / 2, GRID_SIZE / 2 - 2, 0, Math.PI * 2);
  ctx.fill();

  snake.forEach((segment, index) => {
    ctx.fillStyle = index === 0 ? color("--snake-head") : color("--snake-body");
    ctx.fillRect(segment.x * GRID_SIZE + 2, segment.y * GRID_SIZE + 2, GRID_SIZE - 4, GRID_SIZE - 4);
  });
}

// Az étel egy szabad mezőre kerül. Ha nincs szabad mező (betelt a pálya), false.
function placeFood() {
  const free = [];
  for (let x = 0; x < TILE_COUNT; x++) {
    for (let y = 0; y < TILE_COUNT; y++) {
      if (!snake.some((segment) => segment.x === x && segment.y === y)) {
        free.push({ x: x, y: y });
      }
    }
  }
  if (free.length === 0) return false;
  food = free[Math.floor(Math.random() * free.length)];
  return true;
}

function gameOver(boardFull) {
  gameRunning = false;
  clearInterval(gameLoop);
  draw();
  messageEl.textContent = (boardFull ? "Betöltötted a pályát! " : "Vége a játéknak! ") + "Pontszám: " + score;
}


document.addEventListener("keydown", (event) => {
  if (!gameRunning || !event.key) return;
  if (event.ctrlKey || event.altKey || event.metaKey) return;

  const direction = DIRECTIONS[event.key.toLowerCase()];
  if (!direction) return;
  event.preventDefault();   // a nyilak ne görgessék az oldalt

  // az új irányt a legutóbb sorba állított (vagy a jelenlegi) irányhoz képest ellenőrizzük:
  // visszafordulni (ellentétes irányba) vagy ugyanabba az irányba "fordulni" nem lehet
  const last = inputQueue.length > 0 ? inputQueue[inputQueue.length - 1] : { dx: dx, dy: dy };
  const isReverse = direction.dx === -last.dx && direction.dy === -last.dy;
  const isSame = direction.dx === last.dx && direction.dy === last.dy;
  if (!isReverse && !isSame && inputQueue.length < 2) {
    inputQueue.push(direction);
  }
});

// Ha közben átvált a téma, a megállt játék színei is frissüljenek.
new MutationObserver(() => {
  if (gameEl.hidden || snake.length === 0) return;
  draw();
}).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

startBtn.addEventListener("click", startGame);
document.getElementById("logout-btn").addEventListener("click", logout);

async function init() {
  const me = await showUser();
  if (!me.ok && me.status === 0) {
    showError("A szerver nem érhető el.");
  }
}

init();
