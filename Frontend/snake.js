const canvas = document.getElementById('snakeCanvas');
const ctx = canvas.getContext('2d');
const scoreEl = document.getElementById('score');
const messageEl = document.getElementById('message');

const gridSize = 20;
const tileCount = canvas.width / gridSize;

let snake = [];
let food = {};
let dx = 0;
let dy = 0;
let score = 0;
let gameLoop = null;
let gameRunning = false;

function startGame() {
    snake = [{ x: 10, y: 10 }];
    dx = 1;
    dy = 0;
    score = 0;
    scoreEl.textContent = score;
    messageEl.textContent = 'Játék folyamatban...';
    gameRunning = true;
    document.getElementById('start-btn').style.display = 'none';
    document.getElementById('game-content').style.display = 'block';

    placeFood();
    if (gameLoop) clearInterval(gameLoop);
    gameLoop = setInterval(updateGame, 100);
}

function updateGame() {
    if (!gameRunning) return;

    const head = { x: snake[0].x + dx, y: snake[0].y + dy };

    if (head.x < 0 || head.x >= tileCount || head.y < 0 || head.y >= tileCount) {
        gameOver();
        return;
    }

    for (let i = 0; i < snake.length; i++) {
        if (snake[i].x === head.x && snake[i].y === head.y) {
            gameOver();
            return;
        }
    }

    snake.unshift(head);

    if (head.x === food.x && head.y === food.y) {
        score += 10;
        scoreEl.textContent = score;
        placeFood();
    } else {
        snake.pop();
    }

    draw();
}

function draw() {
    ctx.fillStyle = '#1a1a2e';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = '#f04747';
    ctx.beginPath();
    ctx.arc(food.x * gridSize + gridSize / 2, food.y * gridSize + gridSize / 2, gridSize / 2 - 2, 0, Math.PI * 2);
    ctx.fill();

    snake.forEach((segment, index) => {
        ctx.fillStyle = index === 0 ? '#69E3CC' : '#43B581';
        ctx.fillRect(segment.x * gridSize + 2, segment.y * gridSize + 2, gridSize - 4, gridSize - 4);
    });
}

function placeFood() {
    food = {
        x: Math.floor(Math.random() * tileCount),
        y: Math.floor(Math.random() * tileCount)
    };
    for (const segment of snake) {
        if (segment.x === food.x && segment.y === food.y) {
            placeFood();
            return;
        }
    }
}

function gameOver() {
    gameRunning = false;
    clearInterval(gameLoop);
    messageEl.textContent = `Vége a játéknak! Pontszám: ${score}`;
    document.getElementById('start-btn').style.display = 'inline-block';
    document.getElementById('start-btn').textContent = 'Újra';
}

document.addEventListener('keydown', function(event) {
    if (!gameRunning) return;

    const key = event.key.toLowerCase();
    if ((key === 'arrowup' || key === 'w') && dy === 0) { dx = 0; dy = -1; }
    else if ((key === 'arrowdown' || key === 's') && dy === 0) { dx = 0; dy = 1; }
    else if ((key === 'arrowleft' || key === 'a') && dx === 0) { dx = -1; dy = 0; }
    else if ((key === 'arrowright' || key === 'd') && dx === 0) { dx = 1; dy = 0; }
    
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(key)) {
        event.preventDefault();
    }
});