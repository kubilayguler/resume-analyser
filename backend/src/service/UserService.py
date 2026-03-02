from flask import request, jsonify
from flask_jwt_extended import create_access_token, get_jwt_identity
from src.config.db import db
from src.model.UserModel import User


def register():
    data = request.get_json()
    if not data or not all(k in data for k in ('username', 'email', 'password')):
        return jsonify({'message': 'Missing username, email, or password'}), 400
    if User.query.filter_by(username=data['username']).first():
        return jsonify({'message': 'Username already exists'}), 400
    if User.query.filter_by(email=data['email']).first():
        return jsonify({'message': 'Email already exists'}), 400
    
    role = data.get('role', 'JOB_SEEKER')
    if role not in ['JOB_SEEKER', 'EMPLOYER']:
        return jsonify({'message': 'Invalid role'}), 400

    user = User(username=data['username'], email=data['email'], role=role)
    user.set_password(data['password'])
    db.session.add(user)
    db.session.commit()
    return jsonify({'message': 'User registered successfully'}), 201

def login():
    data = request.get_json()
    if not data or not all(k in data for k in ('email', 'password')):
        return jsonify({'message': 'Missing email or password'}), 400
    user = User.query.filter_by(email=data['email']).first()
    if not user or not user.check_password(data['password']):
        return jsonify({'message': 'Invalid email or password'}), 401
    access_token = create_access_token(identity=str(user.id))
    return jsonify({
        'access_token': access_token,
        'user': {
            'id': user.id,
            'username': user.username,
            'email': user.email,
            'role': user.role,
            'title': user.title,
            'bio': user.bio,
            'location': user.location,
            'phone': user.phone,
            'linkedin_url': user.linkedin_url,
            'is_open_to_work': user.is_open_to_work
        }
    })

def get_profile():
    current_user_id = get_jwt_identity()
    user = User.query.get(int(current_user_id))
    
    if not user:
        return jsonify({'message': 'User not found'}), 404
        
    return jsonify({
        'id': user.id,
        'username': user.username,
        'email': user.email,
        'role': user.role,
        'title': user.title,
        'bio': user.bio,
        'location': user.location,
        'phone': user.phone,
        'linkedin_url': user.linkedin_url,
        'is_open_to_work': user.is_open_to_work
    }), 200

def update_profile():
    current_user_id = get_jwt_identity()
    user = User.query.get(int(current_user_id))
    
    if not user:
        return jsonify({'message': 'User not found'}), 404
    
    data = request.get_json()
    
    if 'title' in data:
        user.title = data['title']
    if 'bio' in data:
        user.bio = data['bio']
    if 'location' in data:
        user.location = data['location']
    if 'phone' in data:
        user.phone = data['phone']
    if 'linkedin_url' in data:
        user.linkedin_url = data['linkedin_url']
    if 'is_open_to_work' in data:
        user.is_open_to_work = bool(data['is_open_to_work'])
        
    db.session.commit()
    
    return jsonify({
        'message': 'Profile updated successfully',
        'user': {
            'id': user.id,
            'username': user.username,
            'email': user.email,
            'role': user.role,
            'title': user.title,
            'bio': user.bio,
            'location': user.location,
            'phone': user.phone,
            'linkedin_url': user.linkedin_url,
            'is_open_to_work': user.is_open_to_work
        }
    }), 200

