from flask import Blueprint, request, jsonify
from app import db
from app.models import User
import re

auth_bp = Blueprint('auth', __name__)

@auth_bp.route('/register', methods=['POST'])
def register():
    """Register a new user with @illinois.edu email."""
    data = request.get_json()
    
    # Validate required fields
    if not data or 'email' not in data or 'password' not in data:
        return jsonify({'error': 'Email and password are required'}), 400
    
    email = data['email'].strip().lower()
    password = data['password']
    
    # Validate @illinois.edu email
    if not email.endswith('@illinois.edu'):
        return jsonify({'error': 'Email must be an @illinois.edu address'}), 400
    
    # Validate email format
    email_pattern = r'^[a-zA-Z0-9._%+-]+@illinois\.edu$'
    if not re.match(email_pattern, email):
        return jsonify({'error': 'Invalid email format'}), 400
    
    # Check if user already exists
    existing_user = User.query.filter_by(email=email).first()
    if existing_user:
        return jsonify({'error': 'An account with this email already exists'}), 409
    
    # Validate password length
    if len(password) < 6:
        return jsonify({'error': 'Password must be at least 6 characters long'}), 400
    
    # Create new user
    new_user = User(email=email, password=password)
    
    try:
        db.session.add(new_user)
        db.session.commit()
        return jsonify({
            'message': 'Account created successfully!',
            'user': {
                'id': new_user.id,
                'email': new_user.email
            }
        }), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': 'An error occurred while creating the account'}), 500

@auth_bp.route('/login', methods=['POST'])
def login():
    """Login endpoint for existing users."""
    data = request.get_json()
    
    if not data or 'email' not in data or 'password' not in data:
        return jsonify({'error': 'Email and password are required'}), 400
    
    email = data['email'].strip().lower()
    password = data['password']
    
    user = User.query.filter_by(email=email, password=password).first()
    
    if user:
        return jsonify({
            'message': 'Login successful!',
            'user': {
                'id': user.id,
                'email': user.email
            }
        }), 200
    else:
        return jsonify({'error': 'Invalid email or password'}), 401

