// Számkitaláló felülete. A script.js után töltődik be, és a GAME_UI-ba regisztrálja magát.
GAME_UI.number_guess = (box, game, done) => {
  const area = h('div');
  box.append(area);

  const LEVELS = [['easy', 'Könnyű', '1–50'], ['medium', 'Közepes', '1–100'], ['hard', 'Nehéz', '1–1000']];
  const text = (r) => r === 'higher' ? 'a szám NAGYOBB' : r === 'lower' ? 'a szám KISEBB' : 'eltaláltad';

  // Szintválasztó (F-28)
  function menu(msg) {
    area.replaceChildren(
      h('p', { textContent: 'Gondoltam egy számra. Válassz nehézségi szintet!' }),
      h('div', { className: 'row' }, ...LEVELS.map(([key, name, range]) => b(name + ' (' + range + ')', () => newGame(key)))),
      h('div', { className: 'msg', textContent: msg || '' }));
  }

  async function newGame(difficulty) {
    try { render(await api('/number/start', 'POST', { difficulty })); }
    catch (e) { menu(e.message); }
  }

  // s: { range_min, range_max, guesses, history }
  function render(s, msg, ok) {
    const input = h('input', {
      type: 'number', min: s.range_min, max: s.range_max,
      placeholder: 'Tipp (' + s.range_min + '–' + s.range_max + ')', style: 'max-width:180px'
    });
    const info = h('div', { className: 'msg' + (ok ? ' ok' : ''), textContent: msg || '' });
    const go = b('Tippelek', () => guess(s, input, info));
    input.addEventListener('keydown', e => { if (e.key === 'Enter') go.click(); });
    area.replaceChildren(
      h('p', { textContent: 'Gondoltam egy számra ' + s.range_min + ' és ' + s.range_max + ' között.' }),
      h('div', { className: 'big', textContent: 'Tippek száma: ' + s.guesses }),
      h('div', { className: 'row' }, input, go),
      info,
      h('div', { className: 'muted' }, ...s.history.map(x => h('div', { textContent: x.guess + ' – ' + text(x.result) }))));
    input.focus();
  }

  async function guess(s, input, info) {
    const v = input.value.trim();
    const n = Number(v);
    if (v === '' || !Number.isInteger(n) || n < s.range_min || n > s.range_max) {
      info.className = 'msg';
      info.textContent = 'Adj meg egy egész számot ' + s.range_min + ' és ' + s.range_max + ' között!';
      return; // érvénytelen tipp nem számít bele
    }
    try {
      const r = await api('/number/guess', 'POST', { guess: n });
      if (r.status === 'finished') return finish(r);
      s.guesses = r.guesses;
      s.history = [...s.history, { guess: n, result: r.result }];
      render(s, r.result === 'higher' ? 'A szám NAGYOBB.' : 'A szám KISEBB.');
    } catch (e) { info.className = 'msg'; info.textContent = e.message; }
  }

  function finish(r) {
    area.replaceChildren(
      h('div', { className: 'big', textContent: '🎉 Eltaláltad! A szám: ' + r.secret }),
      h('p', { className: 'msg ok', textContent: r.guesses + ' tippből sikerült, +' + r.points + ' pont' }),
      b('Új játék', () => menu()));
    done();
  }

  // Ha van félbehagyott játék, folytatjuk, különben a szintválasztót mutatjuk.
  api('/number/current').then(s => render(s)).catch(() => menu());
};
