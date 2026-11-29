"""Kvíz (Games/quiz.py) – F-22, F-23, F-24.

A 10 kérdést indításkor, egyetlen hívással az LLM generálja (content_generator),
és a játékmenet állapotában (game_sessions.state) él a játék végéig. A helyes
válasz csak a válasz beérkezése után jut el a klienshez.
"""
import random

from flask import Blueprint, jsonify, request, g

import content_generator
import content_pool
import game_sessions
from auth import login_required
from models import GameSession, db

bp = Blueprint('quiz', __name__, url_prefix='/quiz')

GAME = "quiz"
OPTION_COUNT = 4
QUESTION_COUNT=10

NO_GAME = "Nincs folyamatban lévő játék."
BAD_CHOICE = "Érvénytelen választás."
ALREADY_ANSWERED = "Erre a kérdésre már válaszoltál."
GENERATION_FAILED = "A tartalom generálása most nem sikerült. Próbáld újra."


def error(message, status):
    return jsonify({"error": message}), status


def public_question(state):
    """A kliensnek küldhető kérdés: a helyes válasz NEM kerül bele."""
    i = state["index"]
    q = state["questions"][i]
    return {"id": i, "text": q["text"], "options": q["options"]}


def public_state(state):
    return {"question_count": len(state["questions"]),
            "question": public_question(state),
            "index": state["index"],
            "correct_count": state["correct"],
            "status": "in_progress"}


@bp.route('/start', methods=['POST'])
@login_required
def start():
    # Előbb generálunk: sikertelen generálásnál az előző aktív játék érintetlen marad.
    try:
        generated = content_pool.pick_quiz_questions(count=QUESTION_COUNT)
    except ValueError:
        return error(GENERATION_FAILED, 503)

    if len(generated) < QUESTION_COUNT:
        return error(GENERATION_FAILED, 503)

    questions = []
    for item in generated:
        correct_text = item["options"][item["correct_index"]]
        options = list(item["options"])
        random.shuffle(options)  # a helyes válasz helye ne legyen kiszámítható
        questions.append({"text": item["question"], "options": options,
                          "answer": options.index(correct_text)})

    GameSession.abandon_active(g.user.id, GAME)
    db.session.commit()

    state = {"questions": questions, "index": 0, "correct": 0}
    game_sessions.start(g.user.id, GAME, state)
    return jsonify(public_state(state)), 201


@bp.route('/current', methods=['GET'])
@login_required
def current():
    session = game_sessions.get_active(g.user.id, GAME)
    if session is None:
        return error(NO_GAME, 404)
    return jsonify(public_state(session.state))


@bp.route('/answer', methods=['POST'])
@login_required
def answer():
    session = game_sessions.get_active(g.user.id, GAME)
    if session is None:
        return error(NO_GAME, 404)

    data = request.get_json(silent=True) or {}
    choice = data.get("choice")
    if (not isinstance(choice, int) or isinstance(choice, bool)
            or not 0 <= choice < OPTION_COUNT):
        return error(BAD_CHOICE, 400)

    state = dict(session.state)
    question = state["questions"][state["index"]]

    # A kliens megadhatja, melyik kérdésre válaszol: ha az már lezárult
    # (pl. dupla kattintás), elutasítjuk, és az állapot nem változik.
    question_id = data.get("question_id")
    if question_id is not None and question_id != state["index"]:
        return error(ALREADY_ANSWERED, 409)

    is_correct = choice == question["answer"]
    state["correct"] += int(is_correct)
    state["index"] += 1

    total = len(state["questions"])
    result = {"correct": is_correct, "correct_index": question["answer"],
              "correct_count": state["correct"]}

    if state["index"] >= total:
        points = state["correct"]  # a pont a helyes válaszok száma (0–10)
        game_sessions.finish(session, state, points=points,
                             details={"correct": state["correct"], "total": total})
        result.update(status="finished", points=points)
    else:
        game_sessions.save_state(session, state)
        result.update(status="in_progress", index=state["index"],
                      next_question=public_question(state))
    return jsonify(result)
