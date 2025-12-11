# GraingerGrind - Study Group Features

## Overview
This document describes the comprehensive study group and scheduling features implemented in GraingerGrind.

## Features Implemented

### 1. User Preferences System
**Backend:**
- `UserPreference` model storing:
  - Study style (visual, auditory, kinesthetic, reading/writing)
  - Group size preference (small, medium, large)
  - Study time preference (morning, afternoon, evening, night)
  - Weekly availability (JSON format)
- API endpoints:
  - `GET /api/preferences/` - Get user preferences
  - `POST /api/preferences/` - Save/update preferences
- Input validation for all preference fields

**Frontend:**
- Preferences page (`/preferences`) with intuitive form
- Weekly availability scheduler with time slot management
- Dropdown selectors for study style, group size, and time preferences
- Auto-save functionality with success/error feedback

### 2. Study Groups System
**Backend:**
- `StudyGroup` model with:
  - Course association
  - Member management (many-to-many relationship)
  - Max size configuration
  - Auto-generation flag
- API endpoints:
  - `GET /api/groups/course/<id>` - Get all groups for a course
  - `GET /api/groups/<id>` - Get specific group details
  - `POST /api/groups/create` - Create new study group
  - `POST /api/groups/<id>/join` - Join a group
  - `POST /api/groups/<id>/leave` - Leave a group
  - `GET /api/groups/my-groups` - Get user's groups
  - `GET /api/groups/suggested/<course_id>` - Get suggested groups
  - `POST /api/groups/auto-generate/<course_id>` - Auto-generate groups

**Frontend:**
- Study Groups page (`/study-groups/:courseId`) showing:
  - User's current groups (highlighted)
  - Suggested groups based on preferences
  - All available groups
  - Group creation modal
  - Auto-generation button
- Group filtering and display with member count
- Real-time join/leave functionality

### 3. Auto-Grouping Algorithm
**Features:**
- Intelligent clustering based on multiple factors:
  - Primary: Study time preference
  - Secondary: Study style
  - Tertiary: Group size preference
- Optimal group sizing (4-6 members preferred)
- Descriptive group naming based on characteristics
- Handles edge cases (remaining students, varying preferences)

**Algorithm Details:**
1. Identifies students without groups in a course
2. Clusters by study time preference
3. Sub-clusters by study style within time groups
4. Creates balanced groups of 4-6 members
5. Names groups descriptively (e.g., "CS222 Visual Group 1")

### 4. Scheduling System
**Backend:**
- `ScheduleProposal` model with:
  - Title, description, proposed date/time
  - Duration (minutes)
  - Location (physical or virtual)
  - Location type (in-person/online)
  - Finalization status
- `ScheduleVote` model for voting
- API endpoints:
  - `GET /api/schedule/group/<id>/proposals` - Get all proposals
  - `POST /api/schedule/propose` - Create proposal
  - `POST /api/schedule/proposal/<id>/vote` - Vote on proposal
  - `POST /api/schedule/proposal/<id>/finalize` - Finalize schedule
  - `GET /api/schedule/group/<id>/finalized` - Get finalized schedules

**Frontend:**
- GroupPage (`/group/:groupId`) with:
  - Member list display
  - Upcoming finalized meetings section
  - Schedule proposal list with voting interface
  - Proposal creation modal
  - Vote counts and status indicators
- Voting system:
  - Yes/No/Maybe options
  - Vote updates in real-time
  - Visual vote count display
- Finalization:
  - Requires majority approval
  - Moves to "Upcoming Meetings" section
  - Shows all meeting details (date, time, location)

### 5. Meeting Location Support
**Features:**
- Physical locations (room numbers, buildings)
- Virtual meetings (Zoom, Google Meet links)
- Location type indicator (📍 in-person, 🌐 online)
- Validation for location fields
- Clear display in proposals and finalized schedules

### 6. Group Suggestions
**Features:**
- Preference-based matching algorithm
- Match score calculation based on:
  - Study style similarity
  - Group size preference alignment
  - Study time preference match
- Top 5 suggestions displayed prominently
- Visual indicators for match quality

### 7. Security & Validation
**Implemented:**
- Authentication required for all endpoints (`@login_required`)
- Course enrollment verification before group operations
- Group membership verification before schedule operations
- Input validation:
  - String length limits
  - Enum value validation
  - Date validation (future dates only)
  - Duration bounds (15-480 minutes)
- SQL injection protection (SQLAlchemy ORM)
- XSS protection (React JSX auto-escaping)
- CSRF protection (credentials: "include")

### 8. Testing
**Backend Tests:**
- `test_preferences.py` - 7 test cases for preferences
- `test_groups.py` - 8 test cases for group operations
- `test_scheduling.py` - 10 test cases for scheduling
- Test fixtures for authentication and data setup
- Coverage for validation, authorization, and edge cases

**Frontend Tests:**
- `Preferences.test.tsx` - Component rendering and interaction
- `StudyGroups.test.tsx` - List display and loading states
- Mocked fetch calls for API testing

### 9. UX Enhancements
**Components:**
- `LoadingSpinner` - Consistent loading states
- `ErrorMessage` - User-friendly error displays
- `SuccessMessage` - Success feedback
- Responsive design with Tailwind CSS
- Loading states on all async operations
- Error handling with user feedback
- Smooth transitions and hover effects

### 10. Dashboard Integration
**Features:**
- Quick action buttons for Preferences and Courses
- Study Groups button on each course card
- Preferences button in header
- Intuitive navigation flow
- Course-specific group access

## User Flow

### Complete Workflow:
1. **Sign Up/Login** → Email verification
2. **Set Preferences** → Study style, availability, group preferences
3. **Enroll in Courses** → Select courses
4. **Join/Create Groups** → Browse suggested groups or create custom
5. **Propose Meetings** → Suggest times and locations
6. **Vote on Proposals** → Group members vote yes/no/maybe
7. **Finalize Schedule** → When majority approves
8. **Attend Meetings** → View finalized schedule with location details

## API Routes Summary

### Preferences
- `GET /api/preferences/` - Get preferences
- `POST /api/preferences/` - Save preferences

### Groups
- `GET /api/groups/course/<id>` - Course groups
- `GET /api/groups/<id>` - Group details
- `POST /api/groups/create` - Create group
- `POST /api/groups/<id>/join` - Join group
- `POST /api/groups/<id>/leave` - Leave group
- `GET /api/groups/my-groups` - My groups
- `GET /api/groups/suggested/<id>` - Suggested groups
- `POST /api/groups/auto-generate/<id>` - Auto-generate

### Scheduling
- `GET /api/schedule/group/<id>/proposals` - Proposals
- `POST /api/schedule/propose` - Create proposal
- `POST /api/schedule/proposal/<id>/vote` - Vote
- `POST /api/schedule/proposal/<id>/finalize` - Finalize
- `GET /api/schedule/group/<id>/finalized` - Finalized schedules

## Database Models

### UserPreference
- user_id (FK to User)
- study_style, group_size_pref, study_time_pref
- availability_json (JSON string)
- timestamps

### StudyGroup
- course_id (FK to Course)
- name, description, max_size
- is_auto_generated (boolean)
- members (many-to-many with User)

### ScheduleProposal
- group_id (FK to StudyGroup)
- proposer_id (FK to User)
- title, description, proposed_date
- duration_minutes, location, location_type
- is_finalized (boolean)

### ScheduleVote
- proposal_id (FK to ScheduleProposal)
- user_id (FK to User)
- vote_type (yes/no/maybe)

## Technology Stack
- **Backend**: Flask, SQLAlchemy, Flask-Login
- **Frontend**: React, TypeScript, React Router, Tailwind CSS
- **Testing**: pytest (backend), Jest + React Testing Library (frontend)
- **Database**: SQLite (development)

## Future Enhancements
- Calendar integration (Google Calendar, Outlook)
- Email notifications for proposals and finalized meetings
- Study group chat integration
- Advanced analytics (study patterns, group effectiveness)
- Recurring meeting support
- Group templates for common course types


