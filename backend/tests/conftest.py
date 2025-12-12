# Assisted with claude
import pytest
from app import create_app, db
from app.models import User, Course, StudyGroup

@pytest.fixture
def app():
    """Create and configure a test Flask application."""
    app = create_app()
    app.config['TESTING'] = True
    app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///:memory:'
    app.config['WTF_CSRF_ENABLED'] = False

    with app.app_context():
        db.create_all()
        yield app
        db.session.remove()
        db.drop_all()


@pytest.fixture
def client(app):
    """Create a test client for the app."""
    return app.test_client()


@pytest.fixture
def runner(app):
    """Create a test CLI runner for the app."""
    return app.test_cli_runner()


@pytest.fixture
def sample_user(app):
    """Create a sample user for testing."""
    with app.app_context():
        user = User(email='test@illinois.edu')
        user.set_password('password123')
        db.session.add(user)
        db.session.commit()
        return user


@pytest.fixture
def sample_courses(app):
    """Create sample courses for testing."""
    with app.app_context():
        courses = [
            Course(code='CS222', name='Software Design Lab', semester='Fall 2025'),
            Course(code='CS225', name='Data Structures', semester='Fall 2025'),
            Course(code='CS374', name='Algorithms & Models of Computation', semester='Fall 2025'),
        ]
        for course in courses:
            db.session.add(course)
        db.session.commit()
        return courses


@pytest.fixture
def auth_user(client, app):
    """Create and authenticate a user."""
    with app.app_context():
        user = User(email='testuser@illinois.edu')
        user.set_password('password123')
        db.session.add(user)
        db.session.commit()
        
        # Login the user
        client.post('/api/auth/register', json={
            'email': 'testuser@illinois.edu',
            'password': 'password123'
        })
        
        return user


@pytest.fixture
def sample_course(app, auth_user):
    """Create a sample course with auth_user enrolled."""
    with app.app_context():
        course = Course(code='CS222', name='Software Design Lab', semester='Fall 2025')
        db.session.add(course)
        db.session.flush()
        
        # Enroll the auth_user
        user = User.query.get(auth_user.id)
        user.courses.append(course)
        db.session.commit()
        
        return course


@pytest.fixture
def sample_group(app, auth_user, sample_course):
    """Create a sample study group with auth_user as member."""
    with app.app_context():
        group = StudyGroup(
            course_id=sample_course.id,
            name='Test Study Group',
            description='A test group for testing',
            max_size=6
        )
        db.session.add(group)
        db.session.flush()
        
        # Add auth_user as member
        user = User.query.get(auth_user.id)
        group.members.append(user)
        db.session.commit()
        
        return group
