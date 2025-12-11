"""Tests for user preferences endpoints."""
import pytest
import json
from app.models import User, UserPreference


def test_get_preferences_no_prefs(client, auth_user):
    """Test getting preferences when none exist."""
    response = client.get('/api/preferences/')
    assert response.status_code == 404
    assert b'No preferences set' in response.data


def test_save_preferences_new(client, auth_user):
    """Test creating new preferences."""
    data = {
        'study_style': 'visual',
        'group_size_pref': 'medium',
        'study_time_pref': 'evening',
        'availability': {
            'Monday': [{'start': '14:00', 'end': '18:00'}],
            'Wednesday': [{'start': '14:00', 'end': '18:00'}]
        }
    }
    
    response = client.post('/api/preferences/',
                          json=data,
                          content_type='application/json')
    
    assert response.status_code == 200
    data = json.loads(response.data)
    assert data['study_style'] == 'visual'
    assert data['group_size_pref'] == 'medium'
    assert data['study_time_pref'] == 'evening'


def test_update_preferences(client, auth_user):
    """Test updating existing preferences."""
    # First create preferences
    data = {
        'study_style': 'visual',
        'group_size_pref': 'small'
    }
    client.post('/api/preferences/', json=data)
    
    # Now update
    update_data = {
        'study_style': 'auditory',
        'study_time_pref': 'morning'
    }
    response = client.post('/api/preferences/', json=update_data)
    
    assert response.status_code == 200
    data = json.loads(response.data)
    assert data['study_style'] == 'auditory'
    assert data['study_time_pref'] == 'morning'


def test_save_preferences_invalid_style(client, auth_user):
    """Test saving preferences with invalid study style."""
    data = {
        'study_style': 'invalid_style'
    }
    
    response = client.post('/api/preferences/', json=data)
    assert response.status_code == 400


def test_save_preferences_invalid_time(client, auth_user):
    """Test saving preferences with invalid time preference."""
    data = {
        'study_time_pref': 'invalid_time'
    }
    
    response = client.post('/api/preferences/', json=data)
    assert response.status_code == 400


def test_get_preferences_after_save(client, auth_user):
    """Test retrieving saved preferences."""
    # Save preferences
    data = {
        'study_style': 'kinesthetic',
        'group_size_pref': 'large'
    }
    client.post('/api/preferences/', json=data)
    
    # Retrieve preferences
    response = client.get('/api/preferences/')
    assert response.status_code == 200
    data = json.loads(response.data)
    assert data['study_style'] == 'kinesthetic'
    assert data['group_size_pref'] == 'large'


def test_preferences_requires_auth(client):
    """Test that preferences endpoints require authentication."""
    response = client.get('/api/preferences/')
    assert response.status_code == 401
    
    response = client.post('/api/preferences/', json={})
    assert response.status_code == 401


