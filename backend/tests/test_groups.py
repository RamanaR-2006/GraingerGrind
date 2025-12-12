"""Tests for study groups endpoints."""
import pytest
import json
from app.models import User, Course, StudyGroup, UserPreference


def test_create_group(client, auth_user, sample_course):
    """Test creating a new study group."""
    data = {
        'course_id': sample_course.id,
        'name': 'Test Study Group',
        'description': 'A test group',
        'max_size': 6
    }
    
    response = client.post('/api/groups/create',
                          json=data,
                          content_type='application/json')
    
    assert response.status_code == 201
    data = json.loads(response.data)
    assert data['name'] == 'Test Study Group'
    assert data['current_size'] == 1  # Creator is added


def test_create_group_validation(client, auth_user, sample_course):
    """Test group creation validation."""
    # Test short name
    data = {
        'course_id': sample_course.id,
        'name': 'AB'  # Too short
    }
    response = client.post('/api/groups/create', json=data)
    assert response.status_code == 400
    
    # Test invalid max_size
    data = {
        'course_id': sample_course.id,
        'name': 'Valid Name',
        'max_size': 100  # Too large
    }
    response = client.post('/api/groups/create', json=data)
    assert response.status_code == 400


def test_get_course_groups(client, auth_user, sample_course):
    """Test getting all groups for a course."""
    # Create a group first
    data = {
        'course_id': sample_course.id,
        'name': 'Test Group',
        'max_size': 6
    }
    client.post('/api/groups/create', json=data)
    
    # Get groups
    response = client.get(f'/api/groups/course/{sample_course.id}')
    assert response.status_code == 200
    data = json.loads(response.data)
    assert len(data['groups']) == 1


def test_join_group(client, auth_user, sample_course):
    """Test joining an existing group."""
    # Create a group
    data = {
        'course_id': sample_course.id,
        'name': 'Test Group',
        'max_size': 6
    }
    response = client.post('/api/groups/create', json=data)
    group_id = json.loads(response.data)['id']
    
    # Create another user and have them join
    from app import db
    user2 = User(email='user2@illinois.edu')
    user2.set_password('password')
    user2.courses.append(sample_course)
    db.session.add(user2)
    db.session.commit()
    
    # Login as user2
    client.post('/api/auth/login', json={
        'email': 'user2@illinois.edu',
        'password': 'password'
    })
    
    # Join the group
    response = client.post(f'/api/groups/{group_id}/join')
    assert response.status_code == 200


def test_leave_group(client, auth_user, sample_course):
    """Test leaving a group."""
    # Create and join a group
    data = {
        'course_id': sample_course.id,
        'name': 'Test Group',
        'max_size': 6
    }
    response = client.post('/api/groups/create', json=data)
    group_id = json.loads(response.data)['id']
    
    # Leave the group
    response = client.post(f'/api/groups/{group_id}/leave')
    assert response.status_code == 200


def test_auto_generate_groups(client, auth_user, sample_course):
    """Test auto-generating study groups."""
    from app import db
    
    # Create preferences for current user
    pref = UserPreference(
        user_id=auth_user.id,
        study_style='visual',
        study_time_pref='morning'
    )
    db.session.add(pref)
    
    # Create additional users with preferences
    for i in range(5):
        user = User(email=f'student{i}@illinois.edu')
        user.set_password('password')
        user.courses.append(sample_course)
        db.session.add(user)
        db.session.flush()
        
        pref = UserPreference(
            user_id=user.id,
            study_style='visual',
            study_time_pref='morning'
        )
        db.session.add(pref)
    
    db.session.commit()
    
    # Auto-generate groups
    response = client.post(f'/api/groups/auto-generate/{sample_course.id}')
    assert response.status_code == 201
    data = json.loads(response.data)
    assert 'groups' in data
    assert len(data['groups']) > 0


def test_get_suggested_groups(client, auth_user, sample_course):
    """Test getting suggested groups based on preferences."""
    from app import db
    
    # Set user preferences
    pref = UserPreference(
        user_id=auth_user.id,
        study_style='visual',
        study_time_pref='evening'
    )
    db.session.add(pref)
    db.session.commit()
    
    # Create a group with similar preferences
    data = {
        'course_id': sample_course.id,
        'name': 'Visual Learners',
        'max_size': 6
    }
    client.post('/api/groups/create', json=data)
    
    # Get suggestions
    response = client.get(f'/api/groups/suggested/{sample_course.id}')
    assert response.status_code == 200
    data = json.loads(response.data)
    assert 'suggested_groups' in data


def test_groups_require_auth(client, sample_course):
    """Test that group endpoints require authentication."""
    response = client.get(f'/api/groups/course/{sample_course.id}')
    assert response.status_code == 401
    
    response = client.post('/api/groups/create', json={})
    assert response.status_code == 401


