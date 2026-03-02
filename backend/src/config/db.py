"""Database configuration and initialization."""
import os
from flask_sqlalchemy import SQLAlchemy
from dotenv import load_dotenv

load_dotenv()

# SQLAlchemy instance (no app binding yet)
db = SQLAlchemy()

def init_db(app):
    """Initialize database with Flask app."""
    # Use DATABASE_URL if available, otherwise construct from individual env vars
    database_url = os.getenv('DATABASE_URL')
    if not database_url:
        database_url = f"postgresql://{os.getenv('POSTGRES_USER', 'postgres')}:{os.getenv('POSTGRES_PASSWORD', 'postgres')}@{os.getenv('POSTGRES_HOST', 'localhost')}:{os.getenv('POSTGRES_PORT', '5432')}/{os.getenv('POSTGRES_DB', 'postgres')}"
    
    app.config['SQLALCHEMY_DATABASE_URI'] = database_url
    app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
    db.init_app(app)
    return db
