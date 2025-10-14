"""JWT configuration and initialization."""
import os
from datetime import timedelta
from flask_jwt_extended import JWTManager
from dotenv import load_dotenv

load_dotenv()

# JWT instance (no app binding yet)
jwt = JWTManager()

def init_jwt(app):
    """Initialize JWT with Flask app."""
    app.config['JWT_SECRET_KEY'] = os.getenv('SECRET_KEY')
    app.config['JWT_ACCESS_TOKEN_EXPIRES'] = timedelta(
        minutes=int(os.getenv('JWT_ACCESS_MINUTES', 60))
    )
    jwt.init_app(app)
    return jwt
