let sessionId = null;
const hungarianAlphabet = "AÁBCDEÉFGHIÍJKLMNOÓÖŐPQRSTUÚÜŰVWXYZ";
const API_BASE = "/api/hangman";

function calculatePoints(mistakes) {
    if (mistakes === 0) return 100;
    if (mistakes === 1) return 80;
    if (mistakes === 2) return 60;
    if (mistakes === 3) return 40;
    if (mistakes === 4) return 20;
    if (mistakes === 5) return 10;
    return 0;
}

function initHangmanDrawing() {
    const gameContent = document.getElementById('game-content');
    if (!gameContent) return;

    if (!document.getElementById('hangman-drawing')) {
        const drawingHtml = `
            <div class="hangman-drawing" id="hangman-drawing" style="
                position: relative;
                width: 220px;
                height: 280px;
                margin: 20px auto;
            ">
                <div style="position: absolute; bottom: 0; left: 0; width: 100px; height: 8px; background: #8B5A2B; border-radius: 4px;"></div>
                <div style="position: absolute; bottom: 8px; left: 44px; width: 12px; height: 230px; background: #8B5A2B; border-radius: 4px;"></div>
                <div style="position: absolute; top: 0; left: 44px; width: 100px; height: 12px; background: #8B5A2B; border-radius: 4px;"></div>
                <div style="position: absolute; top: 12px; left: 136px; width: 4px; height: 30px; background: #d4af37;"></div>
                <div class="part" id="part-head" style="
                    position: absolute; top: 42px; left: 121px;
                    width: 34px; height: 34px;
                    border: 4px solid #f04747;
                    border-radius: 50%;
                    background: transparent;
                    display: none;
                "></div>
                <div class="part" id="part-body" style="
                    position: absolute; top: 76px; left: 136px;
                    width: 4px; height: 70px;
                    background: #f04747;
                    display: none;
                "></div>
                <div class="part" id="part-left-arm" style="
                    position: absolute; top: 86px; left: 106px;
                    width: 32px; height: 4px;
                    background: #f04747;
                    transform: rotate(-30deg);
                    transform-origin: right center;
                    display: none;
                "></div>
                <div class="part" id="part-right-arm" style="
                    position: absolute; top: 86px; left: 138px;
                    width: 32px; height: 4px;
                    background: #f04747;
                    transform: rotate(30deg);
                    transform-origin: left center;
                    display: none;
                "></div>
                <div class="part" id="part-left-leg" style="
                    position: absolute; top: 142px; left: 106px;
                    width: 32px; height: 4px;
                    background: #f04747;
                    transform: rotate(30deg);
                    transform-origin: right center;
                    display: none;
                "></div>
                <div class="part" id="part-right-leg" style="
                    position: absolute; top: 142px; left: 138px;
                    width: 32px; height: 4px;
                    background: #f04747;
                    transform: rotate(-30deg);
                    transform-origin: left center;
                    display: none;
                "></div>
            </div>
        `;
        gameContent.insertAdjacentHTML('afterbegin', drawingHtml);
    }
}

function updateHangmanDrawing(mistakes) {
    const bodyParts = ['head', 'body', 'left-arm', 'right-arm', 'left-leg', 'right-leg'];
    bodyParts.forEach((part, index) => {
        const el = document.getElementById(`part-${part}`);
        if (el) {
            el.style.display = (mistakes > index) ? 'block' : 'none';
        }
    });
}

function showGameOverImage() {
    const drawing = document.getElementById('hangman-drawing');
    if (drawing && !document.getElementById('gameover-img')) {
        const img = document.createElement('img');
        img.id = 'gameover-img';
        img.src = 'gameover.png';
        img.alt = 'Game Over';
        // Módosítva: left: 65% (jobbra), top: 40px (lent)
        img.style.cssText = 'position: absolute; top: 40px; left: 65%; transform: translateX(-50%); width: 150px; height: auto; z-index: 10; animation: popIn 0.5s ease-out;';
        drawing.appendChild(img);
    }
}

async function startGame() {
    const gameContent = document.getElementById('game-content');
    gameContent.style.display = 'block';
    gameContent.focus();

    document.getElementById('start-btn').style.display = 'none';
    document.getElementById('message').textContent = 'Szó generálása...';
    document.getElementById('message').style.color = '#69E3CC';

    const hintBtn = document.getElementById('hint-btn');
    hintBtn.style.display = 'inline-block';
    hintBtn.disabled = false;
    hintBtn.textContent = '💡 Segítség';

    initHangmanDrawing();
    document.querySelectorAll('.part').forEach(p => p.style.display = 'none');

    const oldImg = document.getElementById('gameover-img');
    if (oldImg) oldImg.remove();

    const difficulty = document.getElementById('difficulty').value;

    try {
        const res = await fetch(`${API_BASE}/start?difficulty=${difficulty}`, { method: 'POST' });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Hiba a játék indításakor.');

        sessionId = data.sessionId;
        document.getElementById('hint').textContent = `💡 Tipp: ${data.hint}`;
        document.getElementById('mistakes').textContent = `Hibák: 0 / ${data.maxMistakes}`;
        document.getElementById('word-display').textContent = "_ ".repeat(data.wordLength).trim();
        document.getElementById('keyboard').innerHTML = '';

        renderKeyboard();
        document.getElementById('message').textContent = 'Válassz egy betűt!';
        document.getElementById('message').style.color = '#69E3CC';
    } catch (e) {
        document.getElementById('message').textContent = e.message;
        document.getElementById('message').style.color = '#F04747';
        document.getElementById('start-btn').style.display = 'inline-block';
        hintBtn.style.display = 'none';
    }
}

function renderKeyboard() {
    const kb = document.getElementById('keyboard');
    for (const ch of hungarianAlphabet) {
        const btn = document.createElement('button');
        btn.className = 'key';
        btn.textContent = ch;
        btn.onclick = () => guess(ch, btn);
        kb.appendChild(btn);
    }
}

async function guess(letter, btn) {
    if (!sessionId) return;
    btn.disabled = true;

    try {
        const res = await fetch(`${API_BASE}/guess?sessionId=${sessionId}&letter=${encodeURIComponent(letter)}`, {
            method: 'POST'
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error);

        if (data.message.includes('Helyes')) {
            btn.classList.add('correct');
        } else if (data.message.includes('már tippelted')) {
            btn.classList.add('disabled-key');
        } else {
            btn.classList.add('wrong');
        }

        if (data.display) {
            document.getElementById('word-display').textContent = data.display.split('').join(' ').trim();
            document.getElementById('mistakes').textContent = `Hibák: ${data.mistakes} / ${data.maxMistakes}`;
            updateHangmanDrawing(data.mistakes);

            const msgEl = document.getElementById('message');
            msgEl.textContent = data.message;
            msgEl.style.color = data.message.includes('Helyes') ? '#69E3CC' : '#F04747';

            if (data.finished) {
                const points = calculatePoints(data.mistakes);

                if (data.won) {
                    msgEl.innerHTML = `🎉 Nyertél!<br>Pontszám: <strong>${points} pont</strong> (${data.mistakes} hiba)`;
                    msgEl.style.color = '#43B581';
                } else {
                    const targetWordText = data.target_word ? `<br>A helyes szó: <strong>${data.target_word}</strong>` : '';
                    msgEl.innerHTML = `💀 Vesztettél!${targetWordText}<br>Pontszám: <strong>${points} pont</strong> (${data.mistakes} hiba)`;
                    msgEl.style.color = '#F04747';
                    showGameOverImage();
                }

                document.querySelectorAll('.key').forEach(b => b.disabled = true);
                document.getElementById('start-btn').style.display = 'inline-block';
                document.getElementById('start-btn').textContent = 'Új játék';
                document.getElementById('hint-btn').style.display = 'none';
            }
        }
    } catch (e) {
        document.getElementById('message').textContent = 'Hiba történt a tippelés során.';
        document.getElementById('message').style.color = '#F04747';
    }
}

async function useHint() {
    if (!sessionId) return;

    const hintBtn = document.getElementById('hint-btn');
    hintBtn.disabled = true;

    try {
        const res = await fetch(`${API_BASE}/hint?sessionId=${sessionId}`, { method: 'POST' });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error);

        document.getElementById('word-display').textContent = data.display.split('').join(' ').trim();
        document.getElementById('mistakes').textContent = `Hibák: ${data.mistakes} / ${data.maxMistakes}`;
        updateHangmanDrawing(data.mistakes);

        const msgEl = document.getElementById('message');
        msgEl.textContent = data.message;
        msgEl.style.color = '#69E3CC';

        if (data.finished) {
            const points = calculatePoints(data.mistakes);

            if (data.won) {
                msgEl.innerHTML = `🎉 Nyertél!<br>Pontszám: <strong>${points} pont</strong> (${data.mistakes} hiba)`;
                msgEl.style.color = '#43B581';
            } else {
                const targetWordText = data.target_word ? `<br>A helyes szó: <strong>${data.target_word}</strong>` : '';
                msgEl.innerHTML = `💀 Vesztettél!${targetWordText}<br>Pontszám: <strong>${points} pont</strong> (${data.mistakes} hiba)`;
                msgEl.style.color = '#F04747';
                showGameOverImage();
            }

            document.querySelectorAll('.key').forEach(b => b.disabled = true);
            document.getElementById('start-btn').style.display = 'inline-block';
            document.getElementById('start-btn').textContent = 'Új játék';
            document.getElementById('hint-btn').style.display = 'none';
        } else {
            hintBtn.textContent = 'Segítség használva';
        }
    } catch (e) {
        document.getElementById('message').textContent = e.message;
        document.getElementById('message').style.color = '#F04747';
    }
}

document.addEventListener('keydown', function(event) {
    const gameContent = document.getElementById('game-content');
    if (!gameContent || gameContent.style.display === 'none') {
        return; 
    }

    const key = event.key.toUpperCase();

    if (key.length === 1 && hungarianAlphabet.includes(key)) {
        const buttons = document.querySelectorAll('#keyboard button');
        let targetButton = null;

        buttons.forEach(btn => {
            if (btn.textContent.trim().toUpperCase() === key) {
                targetButton = btn;
            }
        });

        if (targetButton && !targetButton.disabled) {
            targetButton.click();
            event.preventDefault(); 
        }
    }
});

document.addEventListener('DOMContentLoaded', () => {
    const gameContent = document.getElementById('game-content');
    if (gameContent) {
        gameContent.setAttribute('tabindex', '0');
    }
});