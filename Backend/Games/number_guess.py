"""Számkitaláló (Games/number_guess.py) – F-28, F-29, F-30.

A játékos nehézségi szintet választ, a szerver gondol egy számot a szint
tartományából. Tippkorlát nincs: a játék a szám eltalálásával ér véget, és
minél kevesebb tippből sikerül, annál több a pont.
"""
import random

from flask import Blueprint, jsonify, request, g

import game_sessions
from auth import login_required
from models import GameSession, db

bp = Blueprint('number_guess', __name__, url_prefix='/number')

GAME = "number_guess"
DEFAULT_DIFFICULTY = "medium"

# Szintenként: tartomány, alappont és tippenkénti levonás.
# pont = max(1, alappont − (tippek száma − 1) × levonás)
DIFFICULTIES = {
    "easy":   {"min": 1, "max": 50,   "base": 60,  "step": 5},
    "medium": {"min": 1, "max": 100,  "base": 100, "step": 8},
    "hard":   {"min": 1, "max": 1000, "base": 200, "step": 12},
}

NO_GAME = "Nincs folyamatban lévő játék."
BAD_REQUEST = "Érvénytelen kérés."


def error(message, status):
    return jsonify({"error": message}), status


def calc_points(difficulty, guesses):
    cfg = DIFFICULTIES[difficulty]
    return max(1, cfg["base"] - (guesses - 1) * cfg["step"])


def public_state(state):
    """A gondolt szám nem kerül ki a kliensnek."""
    return {"range_min": state["min"], "range_max": state["max"],
            "difficulty": state["difficulty"], "guesses": state["guesses"],
            "history": state["history"], "status": "in_progress"}


@bp.route('/start', methods=['POST'])
@login_required
def start():
    difficulty = (request.get_json(silent=True) or {}).get("difficulty", DEFAULT_DIFFICULTY)
    if not isinstance(difficulty, str) or difficulty not in DIFFICULTIES:
        return error(BAD_REQUEST, 400)  # a jelenlegi játék változatlan marad

    cfg = DIFFICULTIES[difficulty]
    GameSession.abandon_active(g.user.id, GAME)
    db.session.commit()

    state = {"secret": random.randint(cfg["min"], cfg["max"]), "difficulty": difficulty,
             "min": cfg["min"], "max": cfg["max"], "guesses": 0, "history": []}
    game_sessions.start(g.user.id, GAME, state)
    return jsonify(public_state(state)), 201


@bp.route('/current', methods=['GET'])
@login_required
def current():
    session = game_sessions.get_active(g.user.id, GAME)
    if session is None:
        return error(NO_GAME, 404)
    return jsonify(public_state(session.state))


@bp.route('/guess', methods=['POST'])
@login_required
def guess():
    session = game_sessions.get_active(g.user.id, GAME)
    if session is None:
        return error(NO_GAME, 404)

    value = (request.get_json(silent=True) or {}).get("guess")
    state = dict(session.state)
    # Nem egész szám vagy tartományon kívüli tipp: elutasítás, a tippek száma nem nő.
    if (not isinstance(value, int) or isinstance(value, bool)
            or not state["min"] <= value <= state["max"]):
        return error(BAD_REQUEST, 400)

    secret = state["secret"]
    state["guesses"] += 1
    if value == secret:
        result = "correct"
    elif value < secret:
        result = "higher"   # a gondolt szám nagyobb
    else:
        result = "lower"    # a gondolt szám kisebb
    state["history"] = state["history"] + [{"guess": value, "result": result}]

    response = {"result": result, "guesses": state["guesses"]}
    if result == "correct":
        points = calc_points(state["difficulty"], state["guesses"])
        # A scores.difficulty mező a szint szerinti top 3-hoz kell (F-08).
        game_sessions.finish(session, state, points=points, difficulty=state["difficulty"],
                             details={"secret": secret, "guesses": state["guesses"],
                                      "difficulty": state["difficulty"]})
        response.update(status="finished", points=points, secret=secret)
    else:
        game_sessions.save_state(session, state)
        response["status"] = "in_progress"
    return jsonify(response)
