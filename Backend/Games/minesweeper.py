"""Aknakereső (Games/minesweeper.py).

Három nehézségi szint: könnyű 5×5 (6 akna), közepes 7×7 (17 akna), nehéz 9×9 (40 akna).
Az aknák helyét az első felfedéskor sorsoljuk (az első mező és a szomszédai biztosan
aknamentesek), és csak a szerveren van meg: a kliens kész táblát kap számkódokkal.
Győzelemnél a pont az alappont mínusz az eltelt másodpercek (legalább 1), vereségnél 0.
"""
import random
import time

from flask import Blueprint, jsonify, request, g

import game_sessions
from auth import login_required
from models import GameSession, db

bp = Blueprint('minesweeper', __name__, url_prefix='/minesweeper')

GAME = "minesweeper"
DEFAULT_DIFFICULTY = "medium"

# Szintenként: tábla mérete, aknák száma és az alappont.
DIFFICULTIES = {
    "easy":   {"rows": 5, "cols": 5, "mines": 6,  "base": 60},
    "medium": {"rows": 7, "cols": 7, "mines": 17, "base": 150},
    "hard":   {"rows": 9, "cols": 9, "mines": 40, "base": 400},
}

# A "board" cellakódjai: 0–8 = felfedett mező (a szomszédos aknák száma), a többi:
HIDDEN, FLAG, MINE, EXPLODED, WRONG_FLAG = -1, -2, -3, -4, -5

NO_GAME = "Nincs folyamatban lévő játék."
BAD_REQUEST = "Érvénytelen kérés."


def error(message, status):
    return jsonify({"error": message}), status


def neighbors(state, index):
    """A mező szomszédainak sorszámai (a sorszám = sor * oszlopszám + oszlop)."""
    rows, cols = state["rows"], state["cols"]
    r, c = divmod(index, cols)
    return [nr * cols + nc
            for nr in range(max(0, r - 1), min(rows, r + 2))
            for nc in range(max(0, c - 1), min(cols, c + 2))
            if (nr, nc) != (r, c)]


def public_state(state, end=None):
    """A kliensnek küldhető állapot: az aknák helye csak a játék végén derül ki.
    `end` csak a játék végén van megadva: won, exploded, elapsed, points."""
    mines = set(state["mine_cells"] or [])
    revealed = set(state["revealed"])
    flags = set(state["flags"])

    board = []
    for r in range(state["rows"]):
        line = []
        for c in range(state["cols"]):
            i = r * state["cols"] + c
            if i in revealed:
                line.append(len(mines.intersection(neighbors(state, i))))
            elif end is not None and i == end["exploded"]:
                line.append(EXPLODED)
            elif end is not None and i in mines:
                line.append(FLAG if (end["won"] or i in flags) else MINE)
            elif end is not None and i in flags:
                line.append(WRONG_FLAG)
            else:
                line.append(FLAG if i in flags else HIDDEN)
        board.append(line)

    started = state["started_at"] is not None
    elapsed = end["elapsed"] if end else (int(time.time() - state["started_at"]) if started else 0)
    response = {"difficulty": state["difficulty"], "rows": state["rows"], "cols": state["cols"],
                "mines": state["mine_count"], "mines_left": state["mine_count"] - len(flags),
                "board": board, "started": started, "elapsed": elapsed,
                "status": "finished" if end else "in_progress"}
    if end:
        response.update(won=end["won"], points=end["points"])
    return response


def get_cell(state):
    """A kérésből a (sor, oszlop) mező sorszáma, vagy None, ha érvénytelen."""
    data = request.get_json(silent=True) or {}
    row, col = data.get("row"), data.get("col")
    for value in (row, col):
        if not isinstance(value, int) or isinstance(value, bool):
            return None
    if not (0 <= row < state["rows"] and 0 <= col < state["cols"]):
        return None
    return row * state["cols"] + col


def end_game(session, state, won, exploded=None):
    """Lezárja a játékot, és visszaadja a kliensnek küldendő végső állapotot."""
    elapsed = int(time.time() - state["started_at"])
    points = max(1, DIFFICULTIES[state["difficulty"]]["base"] - elapsed) if won else 0
    game_sessions.finish(session, state, points=points, difficulty=state["difficulty"],
                         details={"won": won, "elapsed": elapsed})
    end = {"won": won, "exploded": exploded, "elapsed": elapsed, "points": points}
    return jsonify(public_state(state, end))


@bp.route('/start', methods=['POST'])
@login_required
def start():
    difficulty = (request.get_json(silent=True) or {}).get("difficulty", DEFAULT_DIFFICULTY)
    if not isinstance(difficulty, str) or difficulty not in DIFFICULTIES:
        return error(BAD_REQUEST, 400)  # a jelenlegi játék változatlan marad

    cfg = DIFFICULTIES[difficulty]
    GameSession.abandon_active(g.user.id, GAME)
    db.session.commit()

    state = {"difficulty": difficulty, "rows": cfg["rows"], "cols": cfg["cols"],
             "mine_count": cfg["mines"], "mine_cells": None,  # az első felfedéskor sorsoljuk
             "revealed": [], "flags": [], "started_at": None}
    game_sessions.start(g.user.id, GAME, state)
    return jsonify(public_state(state)), 201


@bp.route('/current', methods=['GET'])
@login_required
def current():
    session = game_sessions.get_active(g.user.id, GAME)
    if session is None:
        return error(NO_GAME, 404)
    return jsonify(public_state(session.state))


@bp.route('/reveal', methods=['POST'])
@login_required
def reveal():
    session = game_sessions.get_active(g.user.id, GAME)
    if session is None:
        return error(NO_GAME, 404)

    state = dict(session.state)
    index = get_cell(state)
    if index is None:
        return error(BAD_REQUEST, 400)

    revealed, flags = set(state["revealed"]), set(state["flags"])
    if index in revealed or index in flags:
        return jsonify(public_state(state))  # felfedett vagy zászlós mezőre nincs teendő

    if state["mine_cells"] is None:
        # Első felfedés: az első mező és a szomszédai biztosan aknamentesek.
        safe = {index, *neighbors(state, index)}
        free = [i for i in range(state["rows"] * state["cols"]) if i not in safe]
        if len(free) < state["mine_count"]:
            free = [i for i in range(state["rows"] * state["cols"]) if i != index]
        state["mine_cells"] = sorted(random.sample(free, state["mine_count"]))
        state["started_at"] = time.time()
    mines = set(state["mine_cells"])

    if index in mines:
        return end_game(session, state, won=False, exploded=index)

    # Felfedés: a 0-s mezőknél a szomszédokra is továbbterjed.
    stack = [index]
    while stack:
        i = stack.pop()
        if i in revealed or i in flags:
            continue
        revealed.add(i)
        if not mines.intersection(neighbors(state, i)):
            stack.extend(neighbors(state, i))
    state["revealed"] = sorted(revealed)

    if len(revealed) == state["rows"] * state["cols"] - state["mine_count"]:
        return end_game(session, state, won=True)

    game_sessions.save_state(session, state)
    return jsonify(public_state(state))


@bp.route('/flag', methods=['POST'])
@login_required
def flag():
    session = game_sessions.get_active(g.user.id, GAME)
    if session is None:
        return error(NO_GAME, 404)

    state = dict(session.state)
    index = get_cell(state)
    if index is None:
        return error(BAD_REQUEST, 400)

    if index in state["revealed"]:
        return jsonify(public_state(state))  # felfedett mezőre nem tehető zászló

    flags = set(state["flags"])
    flags.symmetric_difference_update({index})  # zászló ki-be kapcsolása
    state["flags"] = sorted(flags)
    game_sessions.save_state(session, state)
    return jsonify(public_state(state))
