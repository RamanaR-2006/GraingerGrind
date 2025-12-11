# Assisted with claude code
from app import db
from datetime import datetime
from werkzeug.security import generate_password_hash, check_password_hash
from flask_login import UserMixin

class User(UserMixin, db.Model):
    """User model for storing user account information."""
    id = db.Column(db.Integer, primary_key=True)
    email = db.Column(db.String(120), unique=True, nullable=False)
    password_hash = db.Column(db.String(200), nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    #week_5-added
    verification_code = db.Column(db.String(6), nullable=True)
    verification_expires = db.Column(db.DateTime, nullable=True)
    temp_token = db.Column(db.String(64), nullable=True)
    auth_token_hash = db.Column(db.String(64), nullable=True)

    # Relationship with courses (many-to-many)
    courses = db.relationship('Course', secondary='user_courses', back_populates='students')

    def set_password(self, password):
        """Hash and set the user's password."""
        self.password_hash = generate_password_hash(password)

    def check_password(self, password):
        """Check if provided password matches the hash."""
        return check_password_hash(self.password_hash, password)

    def __repr__(self):
        return f'<User {self.email}>'


class Course(db.Model):
    """Course model for storing course information."""
    id = db.Column(db.Integer, primary_key=True)
    code = db.Column(db.String(20), unique=True, nullable=False)  # e.g., "CS222"
    name = db.Column(db.String(200), nullable=False)  # e.g., "Software Design Lab"
    semester = db.Column(db.String(20), nullable=False)  # e.g., "Fall 2025"
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    # Relationship with users (many-to-many)
    students = db.relationship('User', secondary='user_courses', back_populates='courses')

    def __repr__(self):
        return f'<Course {self.code} - {self.name}>'


# Association table for many-to-many relationship between User and Course
user_courses = db.Table('user_courses',
    db.Column('user_id', db.Integer, db.ForeignKey('user.id'), primary_key=True),
    db.Column('course_id', db.Integer, db.ForeignKey('course.id'), primary_key=True),
    db.Column('enrolled_at', db.DateTime, default=datetime.utcnow)
)


class Message(db.Model):
    """Message model for storing chat messages."""
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=False)
    course_id = db.Column(db.Integer, db.ForeignKey('course.id'), nullable=False)
    content = db.Column(db.Text, nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    user = db.relationship('User', backref='messages')
    course = db.relationship('Course', backref='messages')

    def to_dict(self):
        """Convert message to dictionary for JSON serialization."""
        return {
            'id': self.id,
            'user_id': self.user_id,
            'user_email': self.user.email,
            'course_id': self.course_id,
            'content': self.content,
            'created_at': self.created_at.isoformat()
        }

    def __repr__(self):
        return f'<Message {self.id} by User {self.user_id}>'


class UserPreference(db.Model):
    """User preferences for study habits and availability."""
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=False, unique=True)
    study_style = db.Column(db.String(50), nullable=True)  # 'visual', 'auditory', 'kinesthetic', 'reading_writing'
    group_size_pref = db.Column(db.String(20), nullable=True)  # 'small', 'medium', 'large'
    study_time_pref = db.Column(db.String(50), nullable=True)  # 'morning', 'afternoon', 'evening', 'night'
    availability_json = db.Column(db.Text, nullable=True)  # JSON string of weekly availability
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    user = db.relationship('User', backref=db.backref('preference', uselist=False))

    def to_dict(self):
        """Convert preferences to dictionary."""
        import json
        return {
            'id': self.id,
            'user_id': self.user_id,
            'study_style': self.study_style,
            'group_size_pref': self.group_size_pref,
            'study_time_pref': self.study_time_pref,
            'availability': json.loads(self.availability_json) if self.availability_json else None,
            'created_at': self.created_at.isoformat(),
            'updated_at': self.updated_at.isoformat()
        }

    def __repr__(self):
        return f'<UserPreference for User {self.user_id}>'


class StudyGroup(db.Model):
    """Study group model."""
    id = db.Column(db.Integer, primary_key=True)
    course_id = db.Column(db.Integer, db.ForeignKey('course.id'), nullable=False)
    name = db.Column(db.String(200), nullable=False)
    description = db.Column(db.Text, nullable=True)
    max_size = db.Column(db.Integer, default=6)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    is_auto_generated = db.Column(db.Boolean, default=False)

    course = db.relationship('Course', backref='study_groups')
    members = db.relationship('User', secondary='study_group_members', backref='study_groups')

    def to_dict(self):
        """Convert study group to dictionary."""
        return {
            'id': self.id,
            'course_id': self.course_id,
            'name': self.name,
            'description': self.description,
            'max_size': self.max_size,
            'current_size': len(self.members),
            'is_auto_generated': self.is_auto_generated,
            'created_at': self.created_at.isoformat(),
            'members': [{'id': m.id, 'email': m.email} for m in self.members]
        }

    def __repr__(self):
        return f'<StudyGroup {self.name}>'


# Association table for study group members
study_group_members = db.Table('study_group_members',
    db.Column('user_id', db.Integer, db.ForeignKey('user.id'), primary_key=True),
    db.Column('group_id', db.Integer, db.ForeignKey('study_group.id'), primary_key=True),
    db.Column('joined_at', db.DateTime, default=datetime.utcnow)
)


class ScheduleProposal(db.Model):
    """Schedule proposal for study group meetings."""
    id = db.Column(db.Integer, primary_key=True)
    group_id = db.Column(db.Integer, db.ForeignKey('study_group.id'), nullable=False)
    proposer_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=False)
    title = db.Column(db.String(200), nullable=False)
    description = db.Column(db.Text, nullable=True)
    proposed_date = db.Column(db.DateTime, nullable=False)
    duration_minutes = db.Column(db.Integer, default=60)
    location = db.Column(db.String(200), nullable=True)  # Room number or meeting link
    location_type = db.Column(db.String(20), nullable=True)  # 'in_person' or 'online'
    is_finalized = db.Column(db.Boolean, default=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    group = db.relationship('StudyGroup', backref='schedule_proposals')
    proposer = db.relationship('User', backref='proposed_schedules')

    def to_dict(self):
        """Convert schedule proposal to dictionary."""
        return {
            'id': self.id,
            'group_id': self.group_id,
            'proposer_id': self.proposer_id,
            'proposer_email': self.proposer.email,
            'title': self.title,
            'description': self.description,
            'proposed_date': self.proposed_date.isoformat(),
            'duration_minutes': self.duration_minutes,
            'location': self.location,
            'location_type': self.location_type,
            'is_finalized': self.is_finalized,
            'votes': [v.to_dict() for v in self.votes],
            'vote_count': sum(1 for v in self.votes if v.vote_type == 'yes'),
            'created_at': self.created_at.isoformat()
        }

    def __repr__(self):
        return f'<ScheduleProposal {self.title}>'


class ScheduleVote(db.Model):
    """Vote on a schedule proposal."""
    id = db.Column(db.Integer, primary_key=True)
    proposal_id = db.Column(db.Integer, db.ForeignKey('schedule_proposal.id'), nullable=False)
    user_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=False)
    vote_type = db.Column(db.String(10), nullable=False)  # 'yes', 'no', 'maybe'
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    proposal = db.relationship('ScheduleProposal', backref='votes')
    user = db.relationship('User', backref='schedule_votes')

    def to_dict(self):
        """Convert vote to dictionary."""
        return {
            'id': self.id,
            'proposal_id': self.proposal_id,
            'user_id': self.user_id,
            'user_email': self.user.email,
            'vote_type': self.vote_type,
            'created_at': self.created_at.isoformat()
        }

    def __repr__(self):
        return f'<ScheduleVote {self.vote_type} by User {self.user_id}>'

