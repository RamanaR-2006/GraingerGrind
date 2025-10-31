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

