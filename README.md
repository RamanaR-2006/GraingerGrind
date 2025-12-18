# GraingerGrind

**Team 57**

## Summary

GraingerGrind is a web application designed to help UIUC students instantly connect with classmates and form study groups. The platform addresses the challenge of finding study partners by auto-organizing group chats and study circles based on shared courses and preferences. Students can log in with their NetID, select enrolled classes, and immediately see who else is taking the same courses. The application features messaging, auto-grouping based on preferences and availability, and the ability to find otger groupmates. (For more information, please see our project proposal [here](https://docs.google.com/document/d/16d2kwm57M58j8DJnZ1e2jQDB2Y4SFva0gTBHRWzZcnk))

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
git clone https://github.com/CS222-UIUC/fa25-team057.git
cd fa25-team057
```

2. Navigate to the backend directory:
```bash
cd backend
```

3. Create and activate a Python virtual environment:
```bash
python3 -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

4. Install Python dependencies:
```bash
pip install -r requirements.txt
```

5. Seed the database with sample courses:
```bash
python seed_db.py
```

6. Run the Flask development server:
```bash
python run.py
```

The backend server will start on `http://localhost:5001`.

### Frontend Setup

1. Navigate to the frontend directory (from the project root):
```bash
cd frontend
```

2. Create a `.env` file in the frontend directory:
```bash
echo "REACT_APP_BACKEND_URL=http://localhost:5001" > .env
```

3. Install Node.js dependencies:
```bash
npm install
```

4. Start the React development server:
```bash
npm start
```

The frontend application will start on `http://localhost:3000`.

### Running Tests

**Backend tests:**
```bash
cd backend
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

