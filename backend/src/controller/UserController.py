from flask_jwt_extended import jwt_required
from src.service.UserService import register, login, get_profile, update_profile

def register_user():
    return register()

def login_user():
    return login()

@jwt_required()
def get_user_profile():
    return get_profile()

@jwt_required()
def update_user_profile():
    return update_profile()