import os
from pathlib import Path

from flask import Flask

import admin
import auth


import scores
from Games import tictactoe, typing_game, rock_paper_scissors, hangman, number_guess, quiz, minesweeper
from models import db
from seed import seed_database
from dotenv import load_dotenv


load_dotenv()

def create_app(test_config=None):
    app = Flask(__name__, static_folder="../Frontend", static_url_path="")
    database = Path(app.root_path, "minigames.db").as_posix()
    app.config.from_mapping(
        SECRET_KEY=os.environ.get("SECRET_KEY", "dev-csere-le-eles-hasznalat-elott"),
        SQLALCHEMY_DATABASE_URI=f"sqlite:///{database}",
        SESSION_COOKIE_SAMESITE="Lax",
        ADMIN_USERNAME=os.environ.get("ADMIN_USERNAME", "admin"),
        ADMIN_PASSWORD=os.environ.get("ADMIN_PASSWORD", "admin1234"),
    )
    if test_config:
        app.config.from_mapping(test_config)

    db.init_app(app)

    app.register_blueprint(auth.bp)
    app.register_blueprint(scores.bp)
    app.register_blueprint(admin.bp)
    app.register_blueprint(tictactoe.bp)
    app.register_blueprint(typing_game.bp)
    app.register_blueprint(rock_paper_scissors.bp)
    app.register_blueprint(hangman.bp)
    app.register_blueprint(number_guess.bp)
    app.register_blueprint(quiz.bp)
    app.register_blueprint(minesweeper.bp)

    @app.route("/")
    def index():
        return app.send_static_file("index.html")

    with app.app_context():
        import models
        db.create_all()
        seed_database(app)

    return app

if __name__ == "__main__":
    create_app().run(debug=True, port=5000)
