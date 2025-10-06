from flask import Flask
from flask_sqlalchemy import SQLAlchemy

db = SQLAlchemy()

'''
Code to initialize the Flask application and set up the database.
Used chatgpt to help with this code.
'''
def create_app():
    app = Flask(__name__)
    app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///graingergrind.db"
    db.init_app(app)

    with app.app_context():
        db.create_all()

    @app.route("/health")
    def health():
        return {"status": "ok"}

    return app