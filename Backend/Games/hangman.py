from flask import Blueprint, g, request, jsonify
from content_pool import pick_hangman_word
from auth import login_required
from scores import save_score
import uuid
import sys
import os

sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))


bp = Blueprint('hangman', __name__)
hangman_sessions = {}

POINTS_BY_MISTAKES = [100, 80, 60, 40, 20, 10, 0]

def save_result(state):
    points = POINTS_BY_MISTAKES[min(state["mistakes"], 6)] if state["won"] else 0
    save_score(state["user_id"], "hangman", points, state["difficulty"],
        {"won": state["won"], "mistakes": state["mistakes"]})

@bp.route("/api/hangman/start", methods=["POST"])
@login_required
def start_game():
    difficulty = request.args.get("difficulty", "medium")
    word = pick_hangman_word(difficulty=difficulty)
    if not word:
        return jsonify({"error": "Nincs elérhető szó a készletben."}), 503

    session_id = str(uuid.uuid4())
    hangman_sessions[session_id] = {
        "word": word.upper(),
        "guessed": [],
        "mistakes": 0,
        "max_mistakes": 6,
        "finished": False,
        "won": False,
        "user_id": g.user.id,
        "difficulty": difficulty
    }
    return jsonify({
        "sessionId": session_id,
        "wordLength": len(word),
        "maxMistakes": 6,
        "hint": "Találd ki a szót!"
    })

@bp.route("/api/hangman/guess", methods=["POST"])
def guess_letter():
    session_id = request.args.get("sessionId")
    letter = request.args.get("letter", "").upper()

    if not session_id or session_id not in hangman_sessions:
        return jsonify({"error": "Nincs ilyen játék."}), 404

    state = hangman_sessions[session_id]

    if state["finished"]:
        return jsonify({"error": "A játék már véget ért."}), 400

    if letter in state["guessed"]:
        return jsonify({"message": "Ezt a betűt már tippelted."})

    state["guessed"].append(letter)
    correct = letter in state["word"]

    if not correct:
        state["mistakes"] += 1

    all_found = all(c in state["guessed"] for c in state["word"] if c != ' ')
    if all_found:
        state["finished"] = True
        state["won"] = True
    elif state["mistakes"] >= state["max_mistakes"]:
        state["finished"] = True
        state["won"] = False

    display = "".join(c if c in state["guessed"] or c == ' ' else "_" for c in state["word"])

    response_data = {
        "display": display,
        "mistakes": state["mistakes"],
        "maxMistakes": state["max_mistakes"],
        "finished": state["finished"],
        "won": state["won"],
        "message": "Helyes tipp!" if correct else "Hibás tipp!"
    }

    if state["finished"]:
        save_result(state)
        response_data["target_word"] = state["word"]


    return jsonify(response_data)

@bp.route("/api/hangman/hint", methods=["POST"])
def get_hint():
    session_id = request.args.get("sessionId")

    if not session_id or session_id not in hangman_sessions:
        return jsonify({"error": "Nincs ilyen játék."}), 404

    state = hangman_sessions[session_id]

    if state["finished"]:
        return jsonify({"error": "A játék már véget ért."}), 400

    available_letters = []
    for c in state["word"]:
        if c != ' ' and c not in state["guessed"] and c not in available_letters:
            available_letters.append(c)

    if not available_letters:
        return jsonify({"error": "Nincs több tippelhető betű."}), 400

    hint_letter = available_letters[0]
    state["guessed"].append(hint_letter)

    display = "".join(c if c in state["guessed"] or c == ' ' else "_" for c in state["word"])

    all_found = all(c in state["guessed"] for c in state["word"] if c != ' ')
    if all_found:
        state["finished"] = True
        state["won"] = True

    response_data = {
        "letter": hint_letter,
        "display": display,
        "mistakes": state["mistakes"],
        "maxMistakes": state["max_mistakes"],
        "finished": state["finished"],
        "won": state["won"],
        "message": "Segítség: " + hint_letter
    }

    if state["finished"]:
        save_result(state)
        response_data["target_word"] = state["word"]

    return jsonify(response_data)
