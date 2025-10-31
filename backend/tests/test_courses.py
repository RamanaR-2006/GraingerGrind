import pytest
import json
from app.models import User, Course
from app import db

# assisted with claude code

class TestCourses:
    # Test cases for course endpoints.

    def test_get_all_courses(self, client, sample_courses):
        # Test getting all available courses.
        response = client.get('/api/courses/')
        assert response.status_code == 200
        data = json.loads(response.data)
        assert 'courses' in data
        assert len(data['courses']) >= 3
        assert data['courses'][0]['code'] == 'CS222'

    def test_get_all_courses_empty(self, client):
        # Test getting courses when none exist.
        response = client.get('/api/courses/')
        assert response.status_code == 200
        data = json.loads(response.data)
        assert 'courses' in data
        assert len(data['courses']) == 0

    def test_get_my_courses_authenticated(self, client, sample_user, sample_courses, app):
        # Test getting enrolled courses for authenticated user."""
        # Login first
        client.post('/api/auth/login',
                    data=json.dumps({
                        'email': 'test@illinois.edu',
                        'password': 'password123'
                    }),
                    content_type='application/json')

        # Enroll in a course
        with app.app_context():
            user = User.query.filter_by(email='test@illinois.edu').first()
            course = Course.query.filter_by(code='CS222').first()
            user.courses.append(course)
            db.session.commit()

        # Get enrolled courses
        response = client.get('/api/courses/my-courses')
        assert response.status_code == 200
        data = json.loads(response.data)
        assert 'courses' in data
        assert len(data['courses']) == 1
        assert data['courses'][0]['code'] == 'CS222'

    def test_get_my_courses_unauthenticated(self, client):
        # Test getting enrolled courses without authentication.
        response = client.get('/api/courses/my-courses')
        # Flask-login redirects to login page (302) when unauthenticated
        assert response.status_code in [302, 401]

    def test_enroll_in_course(self, client, sample_user, sample_courses, app):
        """Test enrolling in a course."""
        # Login first
        client.post('/api/auth/login',
                    data=json.dumps({
                        'email': 'test@illinois.edu',
                        'password': 'password123'
                    }),
                    content_type='application/json')

        # Get course ID
        with app.app_context():
            course = Course.query.filter_by(code='CS225').first()
            course_id = course.id

        # Enroll in course
        response = client.post('/api/courses/enroll',
                               data=json.dumps({'course_id': course_id}),
                               content_type='application/json')

        assert response.status_code == 200
        data = json.loads(response.data)
        assert 'message' in data
        assert 'course' in data
        assert data['course']['code'] == 'CS225'

    def test_enroll_duplicate_course(self, client, sample_user, sample_courses, app):
        # Test enrolling in a course already enrolled in.
        # Login first
        client.post('/api/auth/login',
                    data=json.dumps({
                        'email': 'test@illinois.edu',
                        'password': 'password123'
                    }),
                    content_type='application/json')

        # Enroll user in course
        with app.app_context():
            user = User.query.filter_by(email='test@illinois.edu').first()
            course = Course.query.filter_by(code='CS225').first()
            user.courses.append(course)
            db.session.commit()
            course_id = course.id

        # Try to enroll again
        response = client.post('/api/courses/enroll',
                               data=json.dumps({'course_id': course_id}),
                               content_type='application/json')

        assert response.status_code == 400
        data = json.loads(response.data)
        assert 'error' in data
        assert 'already enrolled' in data['error'].lower()

    def test_enroll_nonexistent_course(self, client, sample_user):
        """Test enrolling in a non-existent course."""
        # Login first
        client.post('/api/auth/login',
                    data=json.dumps({
                        'email': 'test@illinois.edu',
                        'password': 'password123'
                    }),
                    content_type='application/json')

        # Try to enroll in non-existent course
        response = client.post('/api/courses/enroll',
                               data=json.dumps({'course_id': 9999}),
                               content_type='application/json')

        assert response.status_code == 404
        data = json.loads(response.data)
        assert 'error' in data

    def test_unenroll_from_course(self, client, sample_user, sample_courses, app):
        """Test unenrolling from a course."""
        # Login and enroll
        client.post('/api/auth/login',
                    data=json.dumps({
                        'email': 'test@illinois.edu',
                        'password': 'password123'
                    }),
                    content_type='application/json')

        with app.app_context():
            user = User.query.filter_by(email='test@illinois.edu').first()
            course = Course.query.filter_by(code='CS374').first()
            user.courses.append(course)
            db.session.commit()
            course_id = course.id

        # Unenroll
        response = client.post('/api/courses/unenroll',
                               data=json.dumps({'course_id': course_id}),
                               content_type='application/json')

        assert response.status_code == 200
        data = json.loads(response.data)
        assert 'message' in data

    def test_unenroll_not_enrolled(self, client, sample_user, sample_courses, app):
        """Test unenrolling from a course not enrolled in."""
        # Login first
        client.post('/api/auth/login',
                    data=json.dumps({
                        'email': 'test@illinois.edu',
                        'password': 'password123'
                    }),
                    content_type='application/json')

        with app.app_context():
            course = Course.query.filter_by(code='CS374').first()
            course_id = course.id

        # Try to unenroll without being enrolled
        response = client.post('/api/courses/unenroll',
                               data=json.dumps({'course_id': course_id}),
                               content_type='application/json')

        assert response.status_code == 400
        data = json.loads(response.data)
        assert 'error' in data

    def test_get_classmates(self, client, sample_courses, app):
        """Test getting classmates in a course."""
        # Create two users and enroll them in the same course
        with app.app_context():
            user1 = User(email='student1@illinois.edu')
            user1.set_password('password123')
            user2 = User(email='student2@illinois.edu')
            user2.set_password('password123')
            db.session.add(user1)
            db.session.add(user2)
            db.session.commit()

            course = Course.query.filter_by(code='CS222').first()
            user1.courses.append(course)
            user2.courses.append(course)
            db.session.commit()
            course_id = course.id

        # Login as user1
        client.post('/api/auth/login',
                    data=json.dumps({
                        'email': 'student1@illinois.edu',
                        'password': 'password123'
                    }),
                    content_type='application/json')

        # Get classmates
        response = client.get(f'/api/courses/classmates/{course_id}')
        assert response.status_code == 200
        data = json.loads(response.data)
        assert 'classmates' in data
        assert len(data['classmates']) == 1
        assert data['classmates'][0]['email'] == 'student2@illinois.edu'

    def test_get_classmates_not_enrolled(self, client, sample_user, sample_courses, app):
        """Test getting classmates when not enrolled in the course."""
        # Login
        client.post('/api/auth/login',
                    data=json.dumps({
                        'email': 'test@illinois.edu',
                        'password': 'password123'
                    }),
                    content_type='application/json')

        with app.app_context():
            course = Course.query.filter_by(code='CS222').first()
            course_id = course.id

        # Try to get classmates without being enrolled
        response = client.get(f'/api/courses/classmates/{course_id}')
        assert response.status_code == 403
        data = json.loads(response.data)
        assert 'error' in data
