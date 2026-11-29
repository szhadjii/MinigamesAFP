// Kvíz játék felülete. A script.js után töltődik be, és a GAME_UI-ba regisztrálja magát.
GAME_UI.quiz = (box, game, done) => {
  const area = h('div');
  box.append(area);

  let total = 10; // a szerver küldi: question_count

  const startBtn = (label) => b(label, newGame);

  async function newGame() {
    // A kérdéseket indításkor az LLM generálja, ez néhány másodpercig tarthat (F-22).
    area.replaceChildren(h('p', { className: 'muted', textContent: 'Kérdések generálása… ⏳' }));
    try { show(await api('/quiz/start', 'POST')); }
    catch (e) { area.replaceChildren(h('div', { className: 'msg', textContent: e.message }), startBtn('Újrapróbálás')); }
  }

  // s: { question: {id, text, options}, index, question_count, correct_count }
  function show(s) {
    total = s.question_count || total;
    const q = s.question;
    const info = h('div', { className: 'msg', textContent: '' });
    const answers = h('div');
    q.options.forEach((text, i) => {
      answers.append(h('button', {
        className: 'ans sec', textContent: text,
        onclick: () => choose(q.id, i, answers, info)
      }));
    });
    area.replaceChildren(
      h('p', { className: 'muted', textContent: (s.index + 1) + '. kérdés / ' + total + ' · Helyes válaszok: ' + s.correct_count }),
      h('div', { className: 'big', textContent: q.text }),
      answers, info);
  }

  async function choose(questionId, i, answers, info) {
    const buttons = [...answers.children];
    buttons.forEach(x => x.disabled = true);
    try {
      const r = await api('/quiz/answer', 'POST', { choice: i, question_id: questionId });
      buttons[r.correct_index].className = 'ans ok';
      if (!r.correct) buttons[i].className = 'ans bad';
      info.className = 'msg' + (r.correct ? ' ok' : '');
      info.textContent = r.correct ? 'Helyes!' : 'Nem jó.';
      setTimeout(() => {
        if (!area.isConnected) return;
        if (r.status === 'finished') {
          area.replaceChildren(
            h('div', { className: 'big', textContent: 'Játék vége!' }),
            h('p', { className: 'msg ok', textContent: r.correct_count + '/' + total + ' helyes válasz, +' + r.points + ' pont' }),
            startBtn('Új játék'));
          done();
        } else show({ question: r.next_question, index: r.index, question_count: total, correct_count: r.correct_count });
      }, 1200);
    } catch (e) {
      info.className = 'msg';
      info.textContent = e.message;
      buttons.forEach(x => x.disabled = false);
    }
  }

  // Ha van félbehagyott játék, folytatjuk, különben újat indítunk.
  api('/quiz/current').then(show).catch(newGame);
};
