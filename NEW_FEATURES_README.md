# GraingerGrind - Study Group & Scheduling Features

## 🎉 What's New

GraingerGrind now includes a complete study group formation and scheduling system! Students can set their study preferences, join compatible study groups, and coordinate meeting times democratically.

---

## 🚀 Quick Start

### 1. Update Your Database
```bash
cd backend
python migrate_db.py
```

### 2. Start the Application
```bash
# Terminal 1 - Backend
cd backend
python run.py

# Terminal 2 - Frontend  
cd frontend
npm start
```

### 3. Try It Out!
1. Visit http://localhost:3000
2. Sign up or log in
3. Click "Preferences" to set your study preferences
4. Enroll in a course
5. Click "Study Groups" on any course
6. Create or join a study group
7. Propose meeting times and vote!

---

## ✨ Key Features

### 📋 Study Preferences
Set your learning style, preferred group size, study time, and weekly availability to get matched with compatible study partners.

**Access**: Dashboard → Preferences button

### 👥 Study Groups
Create custom study groups or join existing ones. Get intelligent suggestions based on your preferences.

**Access**: Dashboard → Course card → Study Groups button

### 🤖 Auto-Generation
Let the system automatically create balanced study groups based on student preferences.

**Access**: Study Groups page → Auto-Generate Groups button

### 📅 Meeting Scheduling
Propose meeting times, vote democratically, and finalize schedules with location details (in-person or online).

**Access**: Study Groups → View Group → Propose Time

### 🎯 Smart Matching
Get personalized group suggestions with compatibility scores based on your study preferences.

**Access**: Study Groups page → "Suggested for You" section

---

## 📁 New Files Overview

### Backend
- **`backend/app/models.py`** - Added 4 new models (UserPreference, StudyGroup, ScheduleProposal, ScheduleVote)
- **`backend/app/routes.py`** - Added 15 new API endpoints across 3 blueprints
- **`backend/tests/test_*.py`** - 25+ new test cases
- **`backend/migrate_db.py`** - Database migration script

### Frontend
- **`frontend/src/pages/Preferences.tsx`** - Preferences management page
- **`frontend/src/pages/StudyGroups.tsx`** - Group browsing and management
- **`frontend/src/pages/GroupPage.tsx`** - Individual group with scheduling
- **`frontend/src/components/*.tsx`** - Reusable UI components
- **`frontend/src/pages/*.test.tsx`** - Frontend tests

### Documentation
- **`FEATURES.md`** - Comprehensive feature documentation
- **`SETUP_GUIDE.md`** - Setup and deployment guide
- **`DEMO_SCRIPT.md`** - Step-by-step demo walkthrough
- **`IMPLEMENTATION_SUMMARY.md`** - Technical implementation details

---

## 🔗 API Endpoints

### Preferences
```
GET    /api/preferences/           - Get user preferences
POST   /api/preferences/           - Save/update preferences
```

### Study Groups
```
GET    /api/groups/course/<id>     - Get course groups
GET    /api/groups/<id>            - Get group details
POST   /api/groups/create          - Create new group
POST   /api/groups/<id>/join       - Join a group
POST   /api/groups/<id>/leave      - Leave a group
GET    /api/groups/my-groups       - Get user's groups
GET    /api/groups/suggested/<id>  - Get suggested groups
POST   /api/groups/auto-generate/<id> - Auto-generate groups
```

### Scheduling
```
GET    /api/schedule/group/<id>/proposals    - Get proposals
POST   /api/schedule/propose                 - Create proposal
POST   /api/schedule/proposal/<id>/vote      - Vote on proposal
POST   /api/schedule/proposal/<id>/finalize  - Finalize schedule
GET    /api/schedule/group/<id>/finalized    - Get finalized schedules
```

---

## 🎯 User Workflow

```
1. Sign Up/Login
   ↓
2. Set Preferences (study style, availability)
   ↓
3. Enroll in Courses
   ↓
4. Browse/Create/Join Study Groups
   ↓
5. Propose Meeting Times
   ↓
6. Vote on Proposals
   ↓
7. Finalize Schedule
   ↓
8. Attend Meetings!
```

---

## 🧪 Testing

### Run Backend Tests
```bash
cd backend
pytest tests/
```

### Run Frontend Tests
```bash
cd frontend
npm test
```

### Test Coverage
- ✅ 25+ backend test cases
- ✅ Frontend component tests
- ✅ API integration tests
- ✅ Validation and edge cases

---

## 🔒 Security Features

- ✅ Authentication required for all endpoints
- ✅ Course enrollment verification
- ✅ Group membership authorization
- ✅ Comprehensive input validation
- ✅ SQL injection prevention
- ✅ XSS protection

---

## 📊 Database Schema

### New Tables
1. **user_preference** - User study preferences and availability
2. **study_group** - Study group information
3. **study_group_members** - Group membership (many-to-many)
4. **schedule_proposal** - Meeting proposals
5. **schedule_vote** - Votes on proposals

### Relationships
- User ↔ UserPreference (one-to-one)
- User ↔ StudyGroup (many-to-many)
- StudyGroup ↔ Course (many-to-one)
- ScheduleProposal ↔ StudyGroup (many-to-one)
- ScheduleVote ↔ ScheduleProposal (many-to-one)

---

## 🎨 UI Components

### Pages
- **Preferences** - Set study preferences and availability
- **StudyGroups** - Browse, create, and join groups
- **GroupPage** - View group details and manage schedules

### Components
- **LoadingSpinner** - Consistent loading states
- **ErrorMessage** - User-friendly error displays
- **SuccessMessage** - Success feedback

---

## 📖 Documentation

### For Users
- **DEMO_SCRIPT.md** - Complete demo walkthrough
- **FEATURES.md** - Feature descriptions and usage

### For Developers
- **SETUP_GUIDE.md** - Installation and setup
- **IMPLEMENTATION_SUMMARY.md** - Technical details
- **Code Comments** - Inline documentation

---

## 🐛 Troubleshooting

### Database Issues
```bash
cd backend
rm -f instance/graingergrind.db
python migrate_db.py
```

### Port Conflicts
- Backend: Change port in `backend/run.py`
- Frontend: `PORT=3001 npm start`

### Module Errors
```bash
cd backend
pip install -r requirements.txt
```

### CORS Errors
- Ensure backend runs on http://127.0.0.1:5000
- Ensure frontend runs on http://localhost:3000

---

## 🚀 What's Next?

### Potential Enhancements
1. 📧 Email notifications for proposals
2. 📱 Mobile app
3. 📊 Analytics dashboard
4. 🔄 Recurring meetings
5. 💬 Integrated group chat
6. 📎 File sharing
7. 🗓️ Calendar sync (Google, Outlook)
8. 🤖 AI-powered matching

---

## 📞 Support

### Getting Help
1. Check **SETUP_GUIDE.md** for setup issues
2. Review **FEATURES.md** for feature questions
3. See **DEMO_SCRIPT.md** for usage examples
4. Check test files for API usage patterns

### Reporting Issues
When reporting issues, include:
- Error messages
- Steps to reproduce
- Browser/environment details
- Screenshots if applicable

---

## 🎓 Learning Resources

### Understanding the Code
1. **Backend**: Start with `backend/app/models.py` to understand data structure
2. **API**: Review `backend/app/routes.py` for endpoint logic
3. **Frontend**: Check `frontend/src/pages/` for UI components
4. **Tests**: See `backend/tests/` for usage examples

### Key Concepts
- **RESTful API**: Clean endpoint design
- **Component Architecture**: Reusable React components
- **ORM**: SQLAlchemy for database operations
- **Authentication**: Flask-Login session management

---

## ✅ Verification Checklist

Before using the new features:

- [ ] Database migrated successfully
- [ ] Backend running on port 5000
- [ ] Frontend running on port 3000
- [ ] Can access preferences page
- [ ] Can create study groups
- [ ] Can propose meeting times
- [ ] Tests passing

---

## 📈 Statistics

### Code Added
- **Backend**: ~700 lines
- **Frontend**: ~1,200 lines
- **Tests**: ~500 lines
- **Documentation**: ~2,000 lines
- **Total**: ~4,400 lines

### Features Delivered
- ✅ 15 API endpoints
- ✅ 5 database models
- ✅ 3 frontend pages
- ✅ 3 UI components
- ✅ 25+ test cases
- ✅ 4 documentation files

---

## 🎉 Success!

You now have a complete study group and scheduling system! Students can:
- ✅ Set personalized study preferences
- ✅ Find compatible study partners
- ✅ Form study groups automatically or manually
- ✅ Propose and vote on meeting times
- ✅ Coordinate both in-person and online meetings
- ✅ View finalized schedules with location details

**Ready to try it out?** Follow the Quick Start section above!

---

## 📝 Version History

### v1.0.0 (December 11, 2025)
- Initial release of study group features
- User preferences system
- Study group management
- Auto-grouping algorithm
- Meeting scheduling and voting
- Complete documentation

---

**Happy Studying! 📚✨**


