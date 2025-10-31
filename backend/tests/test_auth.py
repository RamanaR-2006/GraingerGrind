import pytest
import json
from app.models import User
from app import db


class TestAuthentication:
    """Test cases for authentication endpoints."""

    def test_register_success(self, client):
        """Test successful user registration."""
        response = client.post('/api/auth/register',
                                data=json.dumps({
                                    'email': 'newuser@illinois.edu',
                                    'password': 'password123'
                                }),
                                content_type='application/json')

        assert response.status_code == 201
        data = json.loads(response.data)
        assert 'message' in data
        assert 'user' in data
        assert data['user']['email'] == 'newuser@illinois.edu'

    def test_register_invalid_email_domain(self, client):
        """Test registration with non-illinois.edu email."""
        response = client.post('/api/auth/register',
                                data=json.dumps({
                                    'email': 'user@gmail.com',
                                    'password': 'password123'
                                }),
                                content_type='application/json')

        assert response.status_code == 400
        data = json.loads(response.data)
        assert 'error' in data
        assert '@illinois.edu' in data['error']

    def test_register_short_password(self, client):
        """Test registration with password less than 6 characters."""
        response = client.post('/api/auth/register',
                                data=json.dumps({
                                    'email': 'user@illinois.edu',
                                    'password': '12345'
                                }),
                                content_type='application/json')

        assert response.status_code == 400
        data = json.loads(response.data)
        assert 'error' in data
        assert '6 characters' in data['error']

    def test_register_duplicate_email(self, client, sample_user):
        """Test registration with already existing email."""
        response = client.post('/api/auth/register',
                                data=json.dumps({
                                    'email': 'test@illinois.edu',
                                    'password': 'password123'
                                }),
                                content_type='application/json')

        assert response.status_code == 409
        data = json.loads(response.data)
        assert 'error' in data
        assert 'already exists' in data['error']

    def test_register_missing_fields(self, client):
        """Test registration with missing required fields."""
        response = client.post('/api/auth/register',
                                data=json.dumps({'email': 'user@illinois.edu'}),
                                content_type='application/json')

        assert response.status_code == 400
        data = json.loads(response.data)
        assert 'error' in data

    def test_login_success(self, client, sample_user):
        """Test successful login."""
        response = client.post('/api/auth/login',
                                data=json.dumps({
                                    'email': 'test@illinois.edu',
                                    'password': 'password123'
                                }),
                                content_type='application/json')

        assert response.status_code == 200
        data = json.loads(response.data)
        assert 'message' in data
        assert 'user' in data
        assert data['user']['email'] == 'test@illinois.edu'

    def test_login_wrong_password(self, client, sample_user):
        """Test login with incorrect password."""
        response = client.post('/api/auth/login',
                                data=json.dumps({
                                    'email': 'test@illinois.edu',
                                    'password': 'wrongpassword'
                                }),
                                content_type='application/json')

        assert response.status_code == 401
        data = json.loads(response.data)
        assert 'error' in data

    def test_login_nonexistent_user(self, client):
        """Test login with non-existent user."""
        response = client.post('/api/auth/login',
                                data=json.dumps({
                                    'email': 'nonexistent@illinois.edu',
                                    'password': 'password123'
                                }),
                                content_type='application/json')

        assert response.status_code == 401
        data = json.loads(response.data)
        assert 'error' in data

    def test_logout(self, client, sample_user):
        """Test logout functionality."""
        # First login
        client.post('/api/auth/login',
                    data=json.dumps({
                        'email': 'test@illinois.edu',
                        'password': 'password123'
                    }),
                    content_type='application/json')

        # Then logout
        response = client.post('/api/auth/logout')
        assert response.status_code == 200

    def test_get_current_user(self, client, sample_user):
        """Test getting current user information."""
        # First login
        client.post('/api/auth/login',
                    data=json.dumps({
                        'email': 'test@illinois.edu',
                        'password': 'password123'
                    }),
                    content_type='application/json')

        # Get current user
        response = client.get('/api/auth/me')
        assert response.status_code == 200
        data = json.loads(response.data)
        assert 'user' in data
        assert data['user']['email'] == 'test@illinois.edu'

    def test_password_hashing(self, app):
        """Test that passwords are properly hashed."""
        with app.app_context():
            user = User(email='hashtest@illinois.edu')
            user.set_password('mypassword')
            db.session.add(user)
            db.session.commit()

            # Password should not be stored in plain text
            assert user.password_hash != 'mypassword'
            # Password check should work
            assert user.check_password('mypassword') is True
            assert user.check_password('wrongpassword') is False
