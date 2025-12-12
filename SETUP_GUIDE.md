# Setup Guide for New Features

## Prerequisites
- Python 3.11+ (backend)
- Node.js 16+ (frontend)
- Existing GraingerGrind installation

## Backend Setup

### 1. Install Dependencies
The existing `requirements.txt` already has all necessary dependencies:
- Flask
- Flask-SQLAlchemy
- Flask-Login
- Flask-CORS
- Flask-SocketIO
- Flask-Mail

If you need to update:
```bash
cd backend
pip install -r requirements.txt
```

### 2. Database Migration
The new models will be automatically created when you run the app. To reset the database:

```bash
cd backend
rm -f instance/graingergrind.db  # Remove old database
python run.py  # This will create new tables
```

### 3. Optional: Seed Data
To add sample data for testing:

```bash
cd backend
python seed_db.py
```

### 4. Run Backend
```bash
cd backend
python run.py
```

Backend will run on `http://127.0.0.1:5000`

## Frontend Setup

### 1. Install Dependencies
```bash
cd frontend
npm install
```

### 2. Environment Variables
Create or update `frontend/.env`:
```
REACT_APP_BACKEND_URL=http://127.0.0.1:5000
```

### 3. Run Frontend
```bash
cd frontend
npm start
```

Frontend will run on `http://localhost:3000`

## Testing

### Backend Tests
```bash
cd backend
pytest tests/
```

Run specific test files:
```bash
pytest tests/test_preferences.py
pytest tests/test_groups.py
pytest tests/test_scheduling.py
```

### Frontend Tests
```bash
cd frontend
npm test
```

## New Files Added

### Backend
- `backend/app/models.py` - Added models:
  - `UserPreference`
  - `StudyGroup`
  - `study_group_members` (association table)
  - `ScheduleProposal`
  - `ScheduleVote`

- `backend/app/routes.py` - Added blueprints:
  - `preferences_bp` (/api/preferences)
  - `groups_bp` (/api/groups)
  - `schedule_bp` (/api/schedule)

- `backend/tests/` - New test files:
  - `test_preferences.py`
  - `test_groups.py`
  - `test_scheduling.py`

### Frontend
- `frontend/src/pages/`:
  - `Preferences.tsx` - User preferences form
  - `StudyGroups.tsx` - Group browsing and management
  - `GroupPage.tsx` - Individual group with scheduling

- `frontend/src/components/`:
  - `LoadingSpinner.tsx` - Loading indicator
  - `ErrorMessage.tsx` - Error display
  - `SuccessMessage.tsx` - Success feedback

- `frontend/src/pages/` - Test files:
  - `Preferences.test.tsx`
  - `StudyGroups.test.tsx`

### Documentation
- `FEATURES.md` - Comprehensive feature documentation
- `SETUP_GUIDE.md` - This file

## Quick Start (After Setup)

1. **Start both servers**:
   ```bash
   # Terminal 1 - Backend
   cd backend && python run.py
   
   # Terminal 2 - Frontend
   cd frontend && npm start
   ```

2. **Access the app**: http://localhost:3000

3. **Test the workflow**:
   - Sign up with @illinois.edu email
   - Go to Preferences and set your study preferences
   - Enroll in a course
   - Browse or create study groups
   - Propose meeting times
   - Vote and finalize schedules

## Troubleshooting

### Database Issues
If you get database errors:
```bash
cd backend
rm -f instance/graingergrind.db
python run.py
```

### Port Conflicts
If port 5000 or 3000 is in use:
- Backend: Change port in `backend/run.py`
- Frontend: Use `PORT=3001 npm start`

### Module Import Errors
Make sure you're in the correct directory and virtual environment:
```bash
cd backend
source venv/bin/activate  # Mac/Linux
# or
venv\Scripts\activate  # Windows
pip install -r requirements.txt
```

### CORS Errors
Make sure:
- Backend is running on http://127.0.0.1:5000
- Frontend is running on http://localhost:3000
- `CORS` is configured in `backend/app/__init__.py`

## API Testing with curl

### Get Preferences
```bash
curl -X GET http://127.0.0.1:5000/api/preferences/ \
  --cookie-jar cookies.txt \
  -H "Content-Type: application/json"
```

### Save Preferences
```bash
curl -X POST http://127.0.0.1:5000/api/preferences/ \
  --cookie cookies.txt \
  -H "Content-Type: application/json" \
  -d '{
    "study_style": "visual",
    "group_size_pref": "medium",
    "study_time_pref": "evening"
  }'
```

### Create Study Group
```bash
curl -X POST http://127.0.0.1:5000/api/groups/create \
  --cookie cookies.txt \
  -H "Content-Type: application/json" \
  -d '{
    "course_id": 1,
    "name": "CS222 Study Group",
    "description": "Weekly study sessions",
    "max_size": 6
  }'
```

### Auto-Generate Groups
```bash
curl -X POST http://127.0.0.1:5000/api/groups/auto-generate/1 \
  --cookie cookies.txt \
  -H "Content-Type: application/json"
```

## Production Deployment Notes

### Security Checklist
- [ ] Set `SECRET_KEY` from environment variable
- [ ] Enable `SESSION_COOKIE_SECURE=True` (HTTPS only)
- [ ] Use production database (PostgreSQL recommended)
- [ ] Set proper CORS origins (not wildcard)
- [ ] Enable rate limiting
- [ ] Add request size limits
- [ ] Set up proper logging
- [ ] Use environment variables for sensitive data

### Database
Replace SQLite with PostgreSQL:
```python
app.config['SQLALCHEMY_DATABASE_URI'] = os.environ.get('DATABASE_URL')
```

### Environment Variables
Required for production:
- `SECRET_KEY`
- `DATABASE_URL`
- `MAIL_USERNAME`
- `MAIL_PASSWORD`
- `MAIL_SERVER`
- `FRONTEND_URL`

## Support
For issues or questions, refer to:
- `FEATURES.md` - Feature documentation
- `README.md` - General project information
- Backend tests - Example usage patterns


