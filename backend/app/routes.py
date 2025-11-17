# Assisted with claude code
from flask import Blueprint, request, jsonify, session
from flask_login import login_user, logout_user, login_required, current_user
from flask_socketio import emit, join_room
from app import db, socketio
from app.models import User, Course, Message
import re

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
        return jsonify({'error': 'Invalid email or password'}), 401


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

