# Assisted with claude code
from flask import Blueprint, request, jsonify, session
from flask_login import login_user, logout_user, login_required, current_user
from flask_socketio import emit, join_room
from app import db, socketio
from app.models import User, Course, Message, UserPreference, StudyGroup, ScheduleProposal, ScheduleVote, study_group_members
import re
from datetime import datetime, timedelta
import hashlib, secrets, random
import json
from collections import defaultdict

from flask_mail import Message as MailMessage
from app import mail

import os
import smtplib
from email.message import EmailMessage

def send_email(to_email, subject, body):
    try:
        msg = MailMessage(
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
preferences_bp = Blueprint('preferences', __name__)
groups_bp = Blueprint('groups', __name__)
schedule_bp = Blueprint('schedule', __name__)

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


# Preferences routes
@preferences_bp.route('/', methods=['GET'])
@login_required
def get_preferences():
    """Get current user's preferences."""
    preference = UserPreference.query.filter_by(user_id=current_user.id).first()
    if preference:
        return jsonify(preference.to_dict()), 200
    return jsonify({'message': 'No preferences set'}), 404


@preferences_bp.route('/user/<int:user_id>', methods=['GET'])
@login_required
def get_user_preferences(user_id):
    """Get preferences for a specific user (for viewing group members' preferences)."""
    user = User.query.get(user_id)
    if not user:
        return jsonify({'error': 'User not found'}), 404
    
    preference = UserPreference.query.filter_by(user_id=user_id).first()
    if preference:
        pref_dict = preference.to_dict()
        pref_dict['user_email'] = user.email
        return jsonify(pref_dict), 200
    return jsonify({'message': 'No preferences set', 'user_email': user.email}), 200


@preferences_bp.route('/', methods=['POST', 'PUT'])
@login_required
def save_preferences():
    """Save or update user preferences."""
    data = request.get_json()
    
    if not data:
        return jsonify({'error': 'No data provided'}), 400
    
    # Validate study_style if provided
    valid_styles = ['visual', 'auditory', 'kinesthetic', 'reading_writing']
    if 'study_style' in data and data['study_style'] and data['study_style'] not in valid_styles:
        return jsonify({'error': 'Invalid study style'}), 400
    
    # Validate group_size_pref if provided
    valid_sizes = ['small', 'medium', 'large']
    if 'group_size_pref' in data and data['group_size_pref'] and data['group_size_pref'] not in valid_sizes:
        return jsonify({'error': 'Invalid group size preference'}), 400
    
    # Validate study_time_pref if provided
    valid_times = ['morning', 'afternoon', 'evening', 'night']
    if 'study_time_pref' in data and data['study_time_pref'] and data['study_time_pref'] not in valid_times:
        return jsonify({'error': 'Invalid study time preference'}), 400
    
    preference = UserPreference.query.filter_by(user_id=current_user.id).first()
    
    if preference:
        # Update existing
        if 'study_style' in data:
            preference.study_style = data['study_style']
        if 'group_size_pref' in data:
            preference.group_size_pref = data['group_size_pref']
        if 'study_time_pref' in data:
            preference.study_time_pref = data['study_time_pref']
        if 'availability' in data:
            preference.availability_json = json.dumps(data['availability'])
        preference.updated_at = datetime.utcnow()
    else:
        # Create new
        preference = UserPreference(
            user_id=current_user.id,
            study_style=data.get('study_style'),
            group_size_pref=data.get('group_size_pref'),
            study_time_pref=data.get('study_time_pref'),
            availability_json=json.dumps(data.get('availability')) if 'availability' in data else None
        )
        db.session.add(preference)
    
    try:
        db.session.commit()
        return jsonify(preference.to_dict()), 200
    except Exception as e:
        db.session.rollback()
        print(f"Error saving preferences: {str(e)}")
        return jsonify({'error': 'Failed to save preferences'}), 500


# Study Groups routes
@groups_bp.route('/course/<int:course_id>', methods=['GET'])
@login_required
def get_course_groups(course_id):
    """Get all study groups for a course."""
    course = Course.query.get(course_id)
    if not course:
        return jsonify({'error': 'Course not found'}), 404
    
    if course not in current_user.courses:
        return jsonify({'error': 'Not enrolled in this course'}), 403
    
    groups = StudyGroup.query.filter_by(course_id=course_id).all()
    return jsonify({
        'groups': [g.to_dict() for g in groups]
    }), 200


@groups_bp.route('/<int:group_id>', methods=['GET'])
@login_required
def get_group(group_id):
    """Get details of a specific study group."""
    group = StudyGroup.query.get(group_id)
    if not group:
        return jsonify({'error': 'Group not found'}), 404
    
    return jsonify(group.to_dict()), 200


@groups_bp.route('/create', methods=['POST'])
@login_required
def create_group():
    """Create a new study group with validation."""
    data = request.get_json()
    
    if not data or 'course_id' not in data or 'name' not in data:
        return jsonify({'error': 'Course ID and name are required'}), 400
    
    # Validate group name
    name = data['name'].strip()
    if not name or len(name) < 3:
        return jsonify({'error': 'Group name must be at least 3 characters'}), 400
    if len(name) > 200:
        return jsonify({'error': 'Group name too long (max 200 characters)'}), 400
    
    # Validate max_size
    max_size = data.get('max_size', 6)
    if not isinstance(max_size, int) or max_size < 2 or max_size > 20:
        return jsonify({'error': 'Max size must be between 2 and 20'}), 400
    
    course = Course.query.get(data['course_id'])
    if not course:
        return jsonify({'error': 'Course not found'}), 404
    
    if course not in current_user.courses:
        return jsonify({'error': 'Not enrolled in this course'}), 403
    
    # Sanitize description
    description = data.get('description', '').strip()
    if len(description) > 1000:
        return jsonify({'error': 'Description too long (max 1000 characters)'}), 400
    
    group = StudyGroup(
        course_id=data['course_id'],
        name=name,
        description=description,
        max_size=max_size
    )
    
    try:
        db.session.add(group)
        db.session.flush()  # Get the group ID
        
        # Add creator as first member
        group.members.append(current_user)
        db.session.commit()
        
        return jsonify(group.to_dict()), 201
    except Exception as e:
        db.session.rollback()
        print(f"Error creating group: {str(e)}")
        return jsonify({'error': 'Failed to create group'}), 500


@groups_bp.route('/<int:group_id>/join', methods=['POST'])
@login_required
def join_group(group_id):
    """Join a study group."""
    group = StudyGroup.query.get(group_id)
    if not group:
        return jsonify({'error': 'Group not found'}), 404
    
    if current_user in group.members:
        return jsonify({'error': 'Already a member of this group'}), 400
    
    if len(group.members) >= group.max_size:
        return jsonify({'error': 'Group is full'}), 400
    
    course = Course.query.get(group.course_id)
    if course not in current_user.courses:
        return jsonify({'error': 'Must be enrolled in course to join group'}), 403
    
    try:
        group.members.append(current_user)
        db.session.commit()
        return jsonify(group.to_dict()), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': 'Failed to join group'}), 500


@groups_bp.route('/<int:group_id>/leave', methods=['POST'])
@login_required
def leave_group(group_id):
    """Leave a study group."""
    group = StudyGroup.query.get(group_id)
    if not group:
        return jsonify({'error': 'Group not found'}), 404
    
    if current_user not in group.members:
        return jsonify({'error': 'Not a member of this group'}), 400
    
    try:
        group.members.remove(current_user)
        db.session.commit()
        return jsonify({'message': 'Left group successfully'}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': 'Failed to leave group'}), 500


@groups_bp.route('/my-groups', methods=['GET'])
@login_required
def get_my_groups():
    """Get all study groups the current user is a member of."""
    groups = current_user.study_groups
    return jsonify({
        'groups': [g.to_dict() for g in groups]
    }), 200


@groups_bp.route('/suggested/<int:course_id>', methods=['GET'])
@login_required
def get_suggested_groups(course_id):
    """Get suggested study groups based on user preferences."""
    course = Course.query.get(course_id)
    if not course:
        return jsonify({'error': 'Course not found'}), 404
    
    if course not in current_user.courses:
        return jsonify({'error': 'Not enrolled in this course'}), 403
    
    # Get user's preferences
    user_pref = UserPreference.query.filter_by(user_id=current_user.id).first()
    
    # Get all groups for this course that aren't full
    groups = StudyGroup.query.filter_by(course_id=course_id).all()
    available_groups = [g for g in groups if len(g.members) < g.max_size and current_user not in g.members]
    
    # Simple matching algorithm
    suggested = []
    for group in available_groups:
        score = 0
        
        # Check if group members have similar preferences
        if user_pref:
            for member in group.members:
                member_pref = UserPreference.query.filter_by(user_id=member.id).first()
                if member_pref:
                    if member_pref.study_style == user_pref.study_style:
                        score += 2
                    if member_pref.group_size_pref == user_pref.group_size_pref:
                        score += 1
                    if member_pref.study_time_pref == user_pref.study_time_pref:
                        score += 2
        
        suggested.append({
            'group': group.to_dict(),
            'match_score': score
        })
    
    # Sort by match score
    suggested.sort(key=lambda x: x['match_score'], reverse=True)
    
    return jsonify({'suggested_groups': suggested[:5]}), 200


@groups_bp.route('/auto-generate/<int:course_id>', methods=['POST'])
@login_required
def auto_generate_groups(course_id):
    """Auto-generate study groups based on preferences with improved matching."""
    course = Course.query.get(course_id)
    if not course:
        return jsonify({'error': 'Course not found'}), 404
    
    if course not in current_user.courses:
        return jsonify({'error': 'Not enrolled in this course'}), 403
    
    # Get all students in the course who aren't in a group yet
    students_in_course = course.students
    students_without_group = []
    
    for student in students_in_course:
        # Check if student is already in a group for this course
        in_group = any(g.course_id == course_id for g in student.study_groups)
        if not in_group:
            students_without_group.append(student)
    
    if len(students_without_group) < 2:
        return jsonify({'error': 'Not enough students without groups'}), 400
    
    # Enhanced grouping algorithm: cluster by multiple preferences
    students_with_prefs = []
    for student in students_without_group:
        pref = UserPreference.query.filter_by(user_id=student.id).first()
        students_with_prefs.append({
            'student': student,
            'study_time': pref.study_time_pref if pref and pref.study_time_pref else 'unspecified',
            'study_style': pref.study_style if pref and pref.study_style else 'unspecified',
            'group_size': pref.group_size_pref if pref and pref.group_size_pref else 'medium'
        })
    
    # Group students by time preference first
    groups_by_time = defaultdict(list)
    for item in students_with_prefs:
        groups_by_time[item['study_time']].append(item)
    
    created_groups = []
    group_num = 1
    
    for time_pref, student_items in groups_by_time.items():
        # Further cluster by study style within same time preference
        style_clusters = defaultdict(list)
        for item in student_items:
            style_clusters[item['study_style']].append(item['student'])
        
        # Create balanced groups
        for style, students in style_clusters.items():
            while len(students) >= 2:
                # Determine optimal group size based on preferences
                preferred_size = 4  # Default
                if len(students) >= 6:
                    preferred_size = 6
                elif len(students) >= 4:
                    preferred_size = min(5, len(students))
                else:
                    preferred_size = len(students)
                
                group_members = students[:preferred_size]
                students = students[preferred_size:]
                
                # Create descriptive group name
                style_name = style.replace('_', ' ').title()
                group = StudyGroup(
                    course_id=course_id,
                    name=f"{course.code} {style_name} Group {group_num}",
                    description=f"Auto-matched: {time_pref} sessions, {style_name} learners",
                    max_size=6,
                    is_auto_generated=True
                )
                
                try:
                    db.session.add(group)
                    db.session.flush()
                    
                    for member in group_members:
                        group.members.append(member)
                    
                    created_groups.append(group)
                    group_num += 1
                except Exception as e:
                    db.session.rollback()
                    return jsonify({'error': 'Failed to create groups'}), 500
    
    try:
        db.session.commit()
        return jsonify({
            'message': f'Created {len(created_groups)} optimally-matched study groups',
            'groups': [g.to_dict() for g in created_groups]
        }), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': 'Failed to create groups'}), 500


# Schedule routes
@schedule_bp.route('/group/<int:group_id>/proposals', methods=['GET'])
@login_required
def get_proposals(group_id):
    """Get all schedule proposals for a group."""
    group = StudyGroup.query.get(group_id)
    if not group:
        return jsonify({'error': 'Group not found'}), 404
    
    if current_user not in group.members:
        return jsonify({'error': 'Not a member of this group'}), 403
    
    proposals = ScheduleProposal.query.filter_by(group_id=group_id).order_by(ScheduleProposal.proposed_date).all()
    return jsonify({
        'proposals': [p.to_dict() for p in proposals]
    }), 200


@schedule_bp.route('/propose', methods=['POST'])
@login_required
def propose_schedule():
    """Propose a new meeting time with validation."""
    data = request.get_json()
    
    required_fields = ['group_id', 'title', 'proposed_date']
    if not all(field in data for field in required_fields):
        return jsonify({'error': 'Missing required fields'}), 400
    
    # Validate title
    title = data['title'].strip()
    if not title or len(title) < 3:
        return jsonify({'error': 'Title must be at least 3 characters'}), 400
    if len(title) > 200:
        return jsonify({'error': 'Title too long'}), 400
    
    # Validate description
    description = data.get('description', '').strip()
    if len(description) > 1000:
        return jsonify({'error': 'Description too long'}), 400
    
    # Validate duration
    duration = data.get('duration_minutes', 60)
    if not isinstance(duration, int) or duration < 15 or duration > 480:
        return jsonify({'error': 'Duration must be between 15 and 480 minutes'}), 400
    
    # Validate location_type
    location_type = data.get('location_type', 'in_person')
    if location_type not in ['in_person', 'online']:
        return jsonify({'error': 'Invalid location type'}), 400
    
    group = StudyGroup.query.get(data['group_id'])
    if not group:
        return jsonify({'error': 'Group not found'}), 404
    
    if current_user not in group.members:
        return jsonify({'error': 'Not a member of this group'}), 403
    
    try:
        proposed_date = datetime.fromisoformat(data['proposed_date'].replace('Z', '+00:00'))
        
        # Validate date is in the future
        if proposed_date < datetime.utcnow():
            return jsonify({'error': 'Proposed date must be in the future'}), 400
    except:
        return jsonify({'error': 'Invalid date format'}), 400
    
    # Sanitize location
    location = data.get('location', '').strip()
    if len(location) > 200:
        return jsonify({'error': 'Location too long'}), 400
    
    proposal = ScheduleProposal(
        group_id=data['group_id'],
        proposer_id=current_user.id,
        title=title,
        description=description,
        proposed_date=proposed_date,
        duration_minutes=duration,
        location=location if location else None,
        location_type=location_type
    )
    
    try:
        db.session.add(proposal)
        db.session.commit()
        return jsonify(proposal.to_dict()), 201
    except Exception as e:
        db.session.rollback()
        print(f"Error creating proposal: {str(e)}")
        return jsonify({'error': 'Failed to create proposal'}), 500


@schedule_bp.route('/proposal/<int:proposal_id>/vote', methods=['POST'])
@login_required
def vote_on_proposal(proposal_id):
    """Vote on a schedule proposal."""
    data = request.get_json()
    
    if not data or 'vote_type' not in data:
        return jsonify({'error': 'Vote type is required'}), 400
    
    if data['vote_type'] not in ['yes', 'no', 'maybe']:
        return jsonify({'error': 'Invalid vote type'}), 400
    
    proposal = ScheduleProposal.query.get(proposal_id)
    if not proposal:
        return jsonify({'error': 'Proposal not found'}), 404
    
    group = StudyGroup.query.get(proposal.group_id)
    if current_user not in group.members:
        return jsonify({'error': 'Not a member of this group'}), 403
    
    # Check if user already voted
    existing_vote = ScheduleVote.query.filter_by(
        proposal_id=proposal_id,
        user_id=current_user.id
    ).first()
    
    if existing_vote:
        # Update vote
        existing_vote.vote_type = data['vote_type']
    else:
        # Create new vote
        vote = ScheduleVote(
            proposal_id=proposal_id,
            user_id=current_user.id,
            vote_type=data['vote_type']
        )
        db.session.add(vote)
    
    try:
        db.session.commit()
        return jsonify(proposal.to_dict()), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': 'Failed to save vote'}), 500


@schedule_bp.route('/proposal/<int:proposal_id>/finalize', methods=['POST'])
@login_required
def finalize_proposal(proposal_id):
    """Finalize a schedule proposal."""
    proposal = ScheduleProposal.query.get(proposal_id)
    if not proposal:
        return jsonify({'error': 'Proposal not found'}), 404
    
    group = StudyGroup.query.get(proposal.group_id)
    if current_user not in group.members:
        return jsonify({'error': 'Not a member of this group'}), 403
    
    # Check if majority voted yes
    yes_votes = sum(1 for v in proposal.votes if v.vote_type == 'yes')
    total_members = len(group.members)
    
    if yes_votes < (total_members / 2):
        return jsonify({'error': 'Not enough yes votes to finalize'}), 400
    
    try:
        proposal.is_finalized = True
        db.session.commit()
        return jsonify(proposal.to_dict()), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': 'Failed to finalize proposal'}), 500


@schedule_bp.route('/group/<int:group_id>/finalized', methods=['GET'])
@login_required
def get_finalized_schedules(group_id):
    """Get all finalized schedules for a group."""
    group = StudyGroup.query.get(group_id)
    if not group:
        return jsonify({'error': 'Group not found'}), 404
    
    if current_user not in group.members:
        return jsonify({'error': 'Not a member of this group'}), 403
    
    proposals = ScheduleProposal.query.filter_by(
        group_id=group_id,
        is_finalized=True
    ).order_by(ScheduleProposal.proposed_date).all()
    
    return jsonify({
        'schedules': [p.to_dict() for p in proposals]
    }), 200
