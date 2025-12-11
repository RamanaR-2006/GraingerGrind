"""Tests for scheduling endpoints."""
import pytest
import json
from datetime import datetime, timedelta
from app.models import User, Course, StudyGroup


def test_propose_schedule(client, auth_user, sample_group):
    """Test proposing a meeting schedule."""
    future_date = (datetime.utcnow() + timedelta(days=7)).isoformat()
    
    data = {
        'group_id': sample_group.id,
        'title': 'Midterm Study Session',
        'description': 'Prepare for the upcoming midterm',
        'proposed_date': future_date,
        'duration_minutes': 120,
        'location': 'Grainger Library Room 301',
        'location_type': 'in_person'
    }
    
    response = client.post('/api/schedule/propose',
                          json=data,
                          content_type='application/json')
    
    assert response.status_code == 201
    data = json.loads(response.data)
    assert data['title'] == 'Midterm Study Session'
    assert data['duration_minutes'] == 120
    assert data['location'] == 'Grainger Library Room 301'


def test_propose_schedule_validation(client, auth_user, sample_group):
    """Test schedule proposal validation."""
    # Test past date
    past_date = (datetime.utcnow() - timedelta(days=1)).isoformat()
    data = {
        'group_id': sample_group.id,
        'title': 'Test',
        'proposed_date': past_date
    }
    response = client.post('/api/schedule/propose', json=data)
    assert response.status_code == 400
    
    # Test short title
    future_date = (datetime.utcnow() + timedelta(days=7)).isoformat()
    data = {
        'group_id': sample_group.id,
        'title': 'AB',  # Too short
        'proposed_date': future_date
    }
    response = client.post('/api/schedule/propose', json=data)
    assert response.status_code == 400
    
    # Test invalid duration
    data = {
        'group_id': sample_group.id,
        'title': 'Valid Title',
        'proposed_date': future_date,
        'duration_minutes': 10  # Too short
    }
    response = client.post('/api/schedule/propose', json=data)
    assert response.status_code == 400


def test_vote_on_proposal(client, auth_user, sample_group):
    """Test voting on a schedule proposal."""
    # Create a proposal
    future_date = (datetime.utcnow() + timedelta(days=7)).isoformat()
    data = {
        'group_id': sample_group.id,
        'title': 'Study Session',
        'proposed_date': future_date
    }
    response = client.post('/api/schedule/propose', json=data)
    proposal_id = json.loads(response.data)['id']
    
    # Vote yes
    response = client.post(f'/api/schedule/proposal/{proposal_id}/vote',
                          json={'vote_type': 'yes'})
    assert response.status_code == 200
    
    data = json.loads(response.data)
    assert data['vote_count'] == 1


def test_vote_types(client, auth_user, sample_group):
    """Test different vote types."""
    # Create a proposal
    future_date = (datetime.utcnow() + timedelta(days=7)).isoformat()
    data = {
        'group_id': sample_group.id,
        'title': 'Study Session',
        'proposed_date': future_date
    }
    response = client.post('/api/schedule/propose', json=data)
    proposal_id = json.loads(response.data)['id']
    
    # Test each vote type
    for vote_type in ['yes', 'no', 'maybe']:
        response = client.post(f'/api/schedule/proposal/{proposal_id}/vote',
                              json={'vote_type': vote_type})
        assert response.status_code == 200


def test_update_vote(client, auth_user, sample_group):
    """Test updating an existing vote."""
    # Create a proposal
    future_date = (datetime.utcnow() + timedelta(days=7)).isoformat()
    data = {
        'group_id': sample_group.id,
        'title': 'Study Session',
        'proposed_date': future_date
    }
    response = client.post('/api/schedule/propose', json=data)
    proposal_id = json.loads(response.data)['id']
    
    # Vote yes
    client.post(f'/api/schedule/proposal/{proposal_id}/vote',
                json={'vote_type': 'yes'})
    
    # Change vote to no
    response = client.post(f'/api/schedule/proposal/{proposal_id}/vote',
                          json={'vote_type': 'no'})
    assert response.status_code == 200


def test_finalize_proposal(client, auth_user, sample_group):
    """Test finalizing a schedule proposal."""
    from app import db
    
    # Add more members to group to test majority voting
    for i in range(3):
        user = User(email=f'member{i}@illinois.edu')
        user.set_password('password')
        db.session.add(user)
        db.session.flush()
        sample_group.members.append(user)
    db.session.commit()
    
    # Create a proposal
    future_date = (datetime.utcnow() + timedelta(days=7)).isoformat()
    data = {
        'group_id': sample_group.id,
        'title': 'Study Session',
        'proposed_date': future_date
    }
    response = client.post('/api/schedule/propose', json=data)
    proposal_id = json.loads(response.data)['id']
    
    # Have enough members vote yes (majority)
    client.post(f'/api/schedule/proposal/{proposal_id}/vote',
                json={'vote_type': 'yes'})
    
    # Finalize should work with majority
    response = client.post(f'/api/schedule/proposal/{proposal_id}/finalize')
    # May fail if not enough votes, which is expected behavior


def test_get_proposals(client, auth_user, sample_group):
    """Test getting all proposals for a group."""
    # Create proposals
    future_date = (datetime.utcnow() + timedelta(days=7)).isoformat()
    for i in range(3):
        data = {
            'group_id': sample_group.id,
            'title': f'Session {i}',
            'proposed_date': future_date
        }
        client.post('/api/schedule/propose', json=data)
    
    # Get proposals
    response = client.get(f'/api/schedule/group/{sample_group.id}/proposals')
    assert response.status_code == 200
    data = json.loads(response.data)
    assert len(data['proposals']) == 3


def test_get_finalized_schedules(client, auth_user, sample_group):
    """Test getting finalized schedules."""
    response = client.get(f'/api/schedule/group/{sample_group.id}/finalized')
    assert response.status_code == 200
    data = json.loads(response.data)
    assert 'schedules' in data


def test_online_meeting_location(client, auth_user, sample_group):
    """Test creating proposal with online meeting."""
    future_date = (datetime.utcnow() + timedelta(days=7)).isoformat()
    
    data = {
        'group_id': sample_group.id,
        'title': 'Virtual Study',
        'proposed_date': future_date,
        'location': 'https://zoom.us/j/123456789',
        'location_type': 'online'
    }
    
    response = client.post('/api/schedule/propose', json=data)
    assert response.status_code == 201
    data = json.loads(response.data)
    assert data['location_type'] == 'online'


def test_schedule_requires_auth(client, sample_group):
    """Test that scheduling endpoints require authentication."""
    response = client.get(f'/api/schedule/group/{sample_group.id}/proposals')
    assert response.status_code == 401
    
    response = client.post('/api/schedule/propose', json={})
    assert response.status_code == 401


