let sessionId = null;
const hungarianAlphabet = "AÁBCDEÉFGHIÍJKLMNOÓÖŐPQRSTUÚÜŰVWXYZ";
const API_BASE = "/api/hangman";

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

            const msgEl = document.getElementById('message');
            msgEl.textContent = data.message;
            msgEl.style.color = data.message.includes('Helyes') ? '#69E3CC' : '#F04747';

            if (data.finished) {
                let points = 0;
                if (data.mistakes === 0) points = 100;
                else if (data.mistakes === 1) points = 80;
                else if (data.mistakes === 2) points = 60;
                else if (data.mistakes === 3) points = 40;
                else if (data.mistakes === 4) points = 20;
                else if (data.mistakes === 5) points = 10;

                if (data.won) {
                    msgEl.innerHTML = `🎉 Nyertél!<br>Pontszám: <strong>${points} pont</strong> (${data.mistakes} hiba)`;
                    msgEl.style.color = '#43B581';
                } else {
                    const targetWordText = data.target_word ? `<br>A helyes szó: <strong>${data.target_word}</strong>` : '';
                    msgEl.innerHTML = `💀 Vesztettél!${targetWordText}<br>Pontszám: <strong>${points} pont</strong> (${data.mistakes} hiba)`;
                    msgEl.style.color = '#F04747';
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

        const msgEl = document.getElementById('message');
        msgEl.textContent = data.message;
        msgEl.style.color = '#69E3CC';

        if (data.finished) {
            let points = 0;
            if (data.mistakes === 0) points = 100;
            else if (data.mistakes === 1) points = 80;
            else if (data.mistakes === 2) points = 60;
            else if (data.mistakes === 3) points = 40;
            else if (data.mistakes === 4) points = 20;
            else if (data.mistakes === 5) points = 10;

            if (data.won) {
                msgEl.innerHTML = `🎉 Nyertél!<br>Pontszám: <strong>${points} pont</strong> (${data.mistakes} hiba)`;
                msgEl.style.color = '#43B581';
            } else {
                const targetWordText = data.target_word ? `<br>A helyes szó: <strong>${data.target_word}</strong>` : '';
                msgEl.innerHTML = `💀 Vesztettél!${targetWordText}<br>Pontszám: <strong>${points} pont</strong> (${data.mistakes} hiba)`;
                msgEl.style.color = '#F04747';
            }

            document.querySelectorAll('.key').forEach(b => b.disabled = true);
            document.getElementById('start-btn').style.display = 'inline-block';
            document.getElementById('start-btn').textContent = 'Új játék';
            document.getElementById('hint-btn').style.display = 'none';
        } else {
            hintBtn.textContent = 'Segítség használva';
        }
    } catch (e) {
        hintBtn.disabled = false;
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

    if (key.length === 1 && key >= 'A' && key <= 'Z') {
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