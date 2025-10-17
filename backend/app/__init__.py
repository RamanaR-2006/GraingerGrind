from flask import Flask
from flask_sqlalchemy import SQLAlchemy
from flask_cors import CORS

db = SQLAlchemy()

'''
Code to initialize the Flask application and set up the database.
Used chatgpt to help with this code.
'''
def create_app():
    app = Flask(__name__)
    app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///graingergrind.db"
    db.init_app(app)
    
    # Enable CORS for frontend communication
    CORS(app)

    with app.app_context():
        # Import models to ensure they're registered
        from app import models
        db.create_all()
        
        # Register blueprints
        from app.routes import auth_bp
        app.register_blueprint(auth_bp, url_prefix='/api/auth')

    @app.route("/health")
    def health():
        return {"status": "ok"}

    return app