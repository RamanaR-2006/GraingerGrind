# GraingerGrind

**Team 57**

## Summary

GraingerGrind is a web application designed to help UIUC students instantly connect with classmates and form study groups. The platform addresses the challenge of finding study partners by auto-organizing group chats and study circles based on shared courses and preferences. Students can log in with their NetID, select enrolled classes, and immediately see who else is taking the same courses. The application features messaging, auto-grouping based on preferences and availability, and the ability. (For more information, please see our project proposal [here](https://docs.google.com/document/d/16d2kwm57M58j8DJnZ1e2jQDB2Y4SFva0gTBHRWzZcnk))

## Technical Architecture

<img width="671" height="186" alt="image" src="https://github.com/user-attachments/assets/e28ffd8c-a1ca-489a-9e91-981e077bd36f" />


### Backend
- **Framework:** Flask (Python)
- **Database:** SQLite with SQLAlchemy ORM
- **Authentication:** OAuth2 with UIUC SSO integration
- **Real-time Communication:** Flask-SocketIO for live chat functionality
- **Testing:** pytest for unit and integration tests

### Frontend
- **Language:** TypeScript
- **Framework:** React
- **Styling:** Tailwind CSS
- **Testing:** React Testing Library
- **Communication:** HTTP requests and WebSocket connections to Flask backend

### Features
- User authentication via UIUC SSO
- Course selection and enrollment tracking
- Automated study group creation based on shared courses
- Real-time messaging system
- Preference-based auto-grouping (availability, study style, interests)
- Integrated scheduling tool with voting and location management

## Installation Instructions

### Prerequisites
- Python 3.8+
- Node.js 16+ and npm
- Git

### Backend Setup

1. Clone the repository:
```bash
git clone <repository-url> (To be changed after repo becomes public)
cd fa25-team057
```

2. Create and activate a Python virtual environment:
```bash
python3 -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

3. Install Python dependencies:
```bash
pip install -r requirements.txt
```

4. Initialize the database:
```bash
python init_db.py
```

5. Run the Flask development server:
```bash
flask run
```

The backend server will start on `http://localhost:5000`.

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install Node.js dependencies:
```bash
npm install
```

3. Start the React development server:
```bash
npm start
```

The frontend application will start on `http://localhost:3000`.

### Running Tests

**Backend tests:**
```bash
pytest
```

**Frontend tests:**
```bash
cd frontend
npm test
```

## Team Members

- **Amish Prasad** (amishp2) - Backend Development
- **Krishvardhan Gupta** (kgupta16) - Fullstack (with focus on authentication)
- **Ramana Ramachandran** (ramanar2) - Fullstack (with focus on integration)
- **Saran Datla** (sdatla3) - Frontend Development

### Responsibilities
- **Backend Team:** Flask API development, SQLite database management, OAuth2 authentication, WebSocket implementation, and backend testing
- **Frontend Team:** Design, TypeScript implementation, frontend-backend integration, and frontend testing

