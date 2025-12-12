from flask import Flask
from flask_sqlalchemy import SQLAlchemy
from flask_cors import CORS
from flask_login import LoginManager
from flask_socketio import SocketIO
import secrets


db = SQLAlchemy()
login_manager = LoginManager()
socketio = SocketIO()

from flask_mail import Mail

mail = Mail()

def create_app():
    app = Flask(__name__)

    # Configuration
    app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///graingergrind.db"
    app.config["SECRET_KEY"] = secrets.token_hex(16)  # For session management
    app.config["SESSION_COOKIE_SECURE"] = False  # Set to True in production with HTTPS
    app.config["SESSION_COOKIE_HTTPONLY"] = True
    app.config["SESSION_COOKIE_SAMESITE"] = "Lax"


    app.config["MAIL_SERVER"] = "smtp.gmail.com"
    app.config["MAIL_PORT"] = 587
    app.config["MAIL_USE_TLS"] = True
    app.config["MAIL_USE_SSL"] = False
    app.config["MAIL_USERNAME"] = "yescs994@gmail.com"        # replace
    app.config["MAIL_PASSWORD"] = "ofym izmc vrcq mxhf"          # app password if Gmail
    app.config["MAIL_DEFAULT_SENDER"] = "yescs994@gmail.com"

    # OAuth2 configuration (placeholder for UIUC SSO)
    app.config["OAUTH2_PROVIDERS"] = {
        "uiuc": {
            "client_id": "YOUR_UIUC_CLIENT_ID",  # Replace with actual client ID
            "client_secret": "YOUR_UIUC_CLIENT_SECRET",  # Replace with actual secret
            "authorize_url": "https://shibboleth.illinois.edu/idp/profile/oauth2/authorize",
            "token_url": "https://shibboleth.illinois.edu/idp/profile/oauth2/token",
            "userinfo_url": "https://shibboleth.illinois.edu/idp/profile/oauth2/userinfo",
        }
    }

    # Initialize extensions
    mail.init_app(app)
    db.init_app(app)
    login_manager.init_app(app)
    login_manager.login_view = 'auth.login'

    from flask import jsonify

    # Add this after defining 'login_manager'
    @login_manager.unauthorized_handler
    def unauthorized_callback():
        # Correct indentation here:
        return jsonify({'error': 'Unauthorized', 'message': 'Authentication required'}), 401

    # Enable CORS for frontend communication
    CORS(app, 
         resources={r"/api/*": {"origins": "http://localhost:3000"}},
         supports_credentials=True,
         allow_headers=["Content-Type", "Authorization"],
         methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"])
    
    socketio.init_app(app, cors_allowed_origins="http://localhost:3000", cors_credentials=True)

    # User loader for flask-login
    @login_manager.user_loader
    def load_user(user_id):
        from app.models import User
        return User.query.get(int(user_id))

    with app.app_context():
        # Import models to ensure they're registered
        from app import models
        db.create_all()

        # Register blueprints
        from app.routes import auth_bp, courses_bp, chat_bp, preferences_bp, groups_bp, schedule_bp
        app.register_blueprint(auth_bp, url_prefix='/api/auth')
        app.register_blueprint(courses_bp, url_prefix='/api/courses')
        app.register_blueprint(chat_bp, url_prefix='/api/chat')
        app.register_blueprint(preferences_bp, url_prefix='/api/preferences')
        app.register_blueprint(groups_bp, url_prefix='/api/groups')
        app.register_blueprint(schedule_bp, url_prefix='/api/schedule')

    @app.route("/health")
    def health():
        return {"status": "ok"}

    return app