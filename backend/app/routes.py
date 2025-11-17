# Assisted with claude code
from flask import Blueprint, request, jsonify, session
from flask_login import login_user, logout_user, login_required, current_user
from flask_socketio import emit, join_room
from app import db, socketio
from app.models import User, Course, Message
import re
from datetime import datetime, timedelta
import hashlib, secrets, random

from flask_mail import Message
from app import mail

import os
import smtplib
from email.message import EmailMessage

def send_email(to_email, subject, body):
    try:
        msg = Message(
            subject=subject,
            recipients=[to_email],
            body=body
        )
        mail.send(msg)
        print(f"[INFO] Email sent to {to_email}")
        return True
    except Exception as e:
        print("Failed to send email:", e)
        return False


auth_bp = Blueprint('auth', __name__)
courses_bp = Blueprint('courses', __name__)
chat_bp = Blueprint('chat', __name__)

#Authentication routes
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

    # Create new user with hashed password
    new_user = User(email=email)
    new_user.set_password(password)

    try:
        db.session.add(new_user)
        db.session.commit()

        # Automatically log in the user after registration
        login_user(new_user)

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

    """Login — step 1: validate credentials, generate temp token + code and email it."""
    data = request.get_json()
    if not data or 'email' not in data or 'password' not in data:
        return jsonify({'error': 'Email and password are required'}), 400

    email = data['email'].strip().lower()
    password = data['password']

    user = User.query.filter_by(email=email).first()
    if not user or not user.check_password(password):
        return jsonify({'error': 'Invalid email or password'}), 401

    # generate raw temp token for client and hashed token for DB storage
    raw_temp = secrets.token_hex(32)
    hashed_temp = hashlib.sha256(raw_temp.encode()).hexdigest()
    user.temp_token = hashed_temp

    # generate 6-digit code and expiry
    code = f"{random.randint(100000, 999999):06d}"
    user.verification_code = code
    user.verification_expires = datetime.utcnow() + timedelta(minutes=5)

    try:
        db.session.add(user)
        db.session.commit()
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': 'Database error generating verification'}), 500

    # send code by email (function provided below). Do NOT return code to client.
    subject = "Your verification code"
    body = f"Your verification code is: {code}. It expires in 5 minutes."
    send_ok = send_email(user.email, subject, body)

    return jsonify({
        "message": "Verification code sent to email",
        "requires_verification": True,
        "temp_token": raw_temp,
        "email_sent": bool(send_ok)
    }), 200

    '''
    """Login endpoint for existing users."""
    data = request.get_json()

    if not data or 'email' not in data or 'password' not in data:
        return jsonify({'error': 'Email and password are required'}), 400

    email = data['email'].strip().lower()
    password = data['password']

    user = User.query.filter_by(email=email).first()

    if user and user.check_password(password):
        login_user(user)
        return jsonify({
            'message': 'Login successful!',
            'user': {
                'id': user.id,
                'email': user.email
            }
        }), 200
    else:
        return jsonify({'error': 'Invalid email or password'}), 401 */
    '''
@auth_bp.route('/verify', methods=['POST'])
def verify():
    """
    Step 2: verify code. Client POSTs { temp_token: <raw>, code: "123456" }.
    On success we log the user in (flask-login) and clear temp fields.
    """
    data = request.get_json()
    if not data or 'temp_token' not in data or 'code' not in data:
        return jsonify({'error': 'temp_token and code are required'}), 400

    raw_temp = data['temp_token']
    code = str(data['code']).strip()

    hashed_temp = hashlib.sha256(raw_temp.encode()).hexdigest()
    user = User.query.filter_by(temp_token=hashed_temp).first()
    if not user:
        return jsonify({'error': 'Invalid or expired verification token'}), 401

    # check expiry
    if not user.verification_expires or datetime.utcnow() > user.verification_expires:
        # clear stale fields
        user.temp_token = None
        user.verification_code = None
        user.verification_expires = None
        db.session.add(user)
        db.session.commit()
        return jsonify({'error': 'Verification code expired'}), 401
    print("Received temp_token:", raw_temp)
    print("Hash of token:", hashed_temp)
    user = User.query.filter_by(temp_token=hashed_temp).first()
    print("User found:", user)

    # check code
    if user.verification_code != code:
        return jsonify({'error': 'Invalid verification code'}), 401

    # success: clear temp fields and login user
    try:
        user.temp_token = None
        user.verification_code = None
        user.verification_expires = None
        db.session.add(user)
        db.session.commit()

        login_user(user)   # creates a server-side session cookie for future /me calls
        return jsonify({'verified': True, 'message': 'Verification successful'}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': 'Failed to finalize verification'}), 500


@auth_bp.route('/logout', methods=['POST'])
@login_required
def logout():
    """Logout the current user."""
    logout_user()
    return jsonify({'message': 'Logged out successfully'}), 200


@auth_bp.route('/me', methods=['GET'])
@login_required
def get_current_user():
    """Get current logged-in user information."""
    return jsonify({
        'user': {
            'id': current_user.id,
            'email': current_user.email,
            'courses': [{'id': c.id, 'code': c.code, 'name': c.name} for c in current_user.courses]
        }
    }), 200


@courses_bp.route('/', methods=['GET'])
def get_all_courses():
    """Get all available courses."""
    courses = Course.query.all()
    return jsonify({
        'courses': [{
            'id': course.id,
            'code': course.code,
            'name': course.name,
            'semester': course.semester,
            'student_count': len(course.students)
        } for course in courses]
    }), 200

#Course routes
@courses_bp.route('/my-courses', methods=['GET'])
@login_required
def get_my_courses():
    """Get courses enrolled by the current user."""
    courses = current_user.courses
    return jsonify({
        'courses': [{
            'id': course.id,
            'code': course.code,
            'name': course.name,
            'semester': course.semester
        } for course in courses]
    }), 200


@courses_bp.route('/enroll', methods=['POST'])
@login_required
def enroll_course():
    """Enroll current user in a course."""
    data = request.get_json()

    if not data or 'course_id' not in data:
        return jsonify({'error': 'Course ID is required'}), 400

    course = Course.query.get(data['course_id'])
    if not course:
        return jsonify({'error': 'Course not found'}), 404

    # Check if already enrolled
    if course in current_user.courses:
        return jsonify({'error': 'Already enrolled in this course'}), 400

    try:
        current_user.courses.append(course)
        db.session.commit()
        return jsonify({
            'message': 'Successfully enrolled in course',
            'course': {
                'id': course.id,
                'code': course.code,
                'name': course.name
            }
        }), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': 'An error occurred while enrolling'}), 500


@courses_bp.route('/unenroll', methods=['POST'])
@login_required
def unenroll_course():
    """Unenroll current user from a course."""
    data = request.get_json()

    if not data or 'course_id' not in data:
        return jsonify({'error': 'Course ID is required'}), 400

    course = Course.query.get(data['course_id'])
    if not course:
        return jsonify({'error': 'Course not found'}), 404

    # Check if enrolled
    if course not in current_user.courses:
        return jsonify({'error': 'Not enrolled in this course'}), 400

    try:
        current_user.courses.remove(course)
        db.session.commit()
        return jsonify({'message': 'Successfully unenrolled from course'}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': 'An error occurred while unenrolling'}), 500


@courses_bp.route('/classmates/<int:course_id>', methods=['GET'])
@login_required
def get_classmates(course_id):
    """Get all students enrolled in a specific course."""
    course = Course.query.get(course_id)
    if not course:
        return jsonify({'error': 'Course not found'}), 404

    # Check if current user is enrolled in this course
    if course not in current_user.courses:
        return jsonify({'error': 'You must be enrolled in this course to view classmates'}), 403

    classmates = [{
        'id': student.id,
        'email': student.email
    } for student in course.students if student.id != current_user.id]

    return jsonify({
        'course': {
            'id': course.id,
            'code': course.code,
            'name': course.name
        },
        'classmates': classmates
    }), 200

#Chat routes
@chat_bp.route('/messages/<int:course_id>', methods=['GET'])
@login_required
def get_messages(course_id):
    """Get chat messages for a specific course."""
    course = Course.query.get(course_id)
    if not course:
        return jsonify({'error': 'Course not found'}), 404

    if course not in current_user.courses:
        return jsonify({'error': 'You must be enrolled in this course'}), 403

    messages = Message.query.filter_by(course_id=course_id).order_by(Message.created_at).all()

    return jsonify({
        'messages': [msg.to_dict() for msg in messages]
    }), 200

@socketio.on('join')
def handle_join(data):
    """Join a course chat room."""
    course_id = data.get('course_id')
    if course_id:
        join_room(f'course_{course_id}')
        emit('joined', {'course_id': course_id})


@socketio.on('send_message')
def handle_send_message(data):
    """Handle incoming chat messages."""
    course_id = data.get('course_id')
    content = data.get('content')
    user_id = data.get('user_id')

    if not all([course_id, content, user_id]):
        return

    # Save message to database
    message = Message(
        user_id=user_id,
        course_id=course_id,
        content=content
    )

    db.session.add(message)
    db.session.commit()

    # Broadcast to room
    emit('new_message', message.to_dict(), room=f'course_{course_id}')

'''def send_email(to, code):
    print(f"[DEBUG] Verification code for {to}: {code}")'''
