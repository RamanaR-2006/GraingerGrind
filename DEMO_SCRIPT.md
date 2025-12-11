# GraingerGrind - Demo Script

## Complete Feature Demo Walkthrough

This script demonstrates the full workflow from login to finalized study group meetings.

---

## Setup (Before Demo)

1. **Start Backend**:
   ```bash
   cd backend
   python run.py
   ```

2. **Start Frontend**:
   ```bash
   cd frontend
   npm start
   ```

3. **Open Browser**: http://localhost:3000

---

## Demo Flow

### Part 1: User Registration & Authentication (2 min)

1. **Sign Up**
   - Click "Sign Up" or navigate to `/signup`
   - Enter: `demo@illinois.edu`
   - Password: `password123`
   - Click "Sign Up"
   - Should redirect to dashboard

2. **Verify Authentication**
   - Note: User is automatically logged in after signup
   - Dashboard shows welcome message with email
   - Empty courses list displayed

---

### Part 2: Set Study Preferences (3 min)

1. **Navigate to Preferences**
   - Click "Preferences" button in header
   - Or use Quick Actions card on dashboard

2. **Fill Out Preferences**
   - **Study Style**: Select "Visual (diagrams, charts)"
   - **Group Size**: Select "Medium (4-5 people)"
   - **Study Time**: Select "Evening (5PM-9PM)"

3. **Set Weekly Availability**
   - Click "Add Time" for Monday
   - Set: 14:00 to 18:00
   - Click "Add Time" for Wednesday
   - Set: 14:00 to 18:00
   - Click "Add Time" for Friday
   - Set: 10:00 to 14:00

4. **Save Preferences**
   - Click "Save Preferences"
   - Success message appears
   - Auto-redirects to dashboard

---

### Part 3: Course Enrollment (2 min)

1. **Browse Courses**
   - Click "Manage Courses" or "Browse Courses"
   - Shows list of available courses

2. **Enroll in Course**
   - Find "CS222 - Software Design Lab"
   - Click "Enroll"
   - Success message appears
   - Course appears in "Enrolled Courses"

3. **Return to Dashboard**
   - Click "Back to Dashboard"
   - CS222 now appears in "Your Courses" section

---

### Part 4: Study Groups (5 min)

1. **Navigate to Study Groups**
   - From dashboard, click "Study Groups" on CS222 card
   - Shows Study Groups page for CS222

2. **View Current State**
   - "All Groups" section shows existing groups (if any)
   - "Suggested for You" section (may be empty initially)

3. **Create a Study Group**
   - Click "Create Group" button
   - Modal appears
   - **Name**: "CS222 Evening Study Squad"
   - **Description**: "Focused on project work and exam prep"
   - Click "Create"
   - Group appears in "My Groups" section

4. **Demonstrate Auto-Generation** (Optional)
   - If multiple users exist: Click "Auto-Generate Groups"
   - Shows confirmation dialog
   - Confirm to create groups based on preferences
   - New groups appear with descriptive names

5. **View Suggested Groups**
   - If other groups exist, "Suggested for You" shows matches
   - Match scores displayed based on preference similarity
   - Can join suggested groups

---

### Part 5: Group Page & Scheduling (5 min)

1. **Enter Group Page**
   - Click "View Group" on your created group
   - Shows group details, members, and scheduling

2. **View Group Information**
   - **Members Section**: Shows all group members (currently just you)
   - **Upcoming Meetings**: Empty initially
   - **Schedule Proposals**: Empty initially

3. **Propose a Meeting**
   - Click "Propose Time" button
   - Modal opens with form:
     - **Title**: "Midterm Study Session"
     - **Description**: "Review chapters 1-5, practice problems"
     - **Date & Time**: Select next week, 6:00 PM
     - **Duration**: 120 minutes
     - **Location Type**: Select "In-person"
     - **Location**: "Grainger Library Room 301"
   - Click "Propose"
   - Proposal appears in "Schedule Proposals" section

4. **Vote on Proposal**
   - Proposal shows with vote buttons: Yes, Maybe, No
   - Click "Yes"
   - Vote count updates: "👍 Yes: 1"
   - Your vote is recorded

5. **Create Online Meeting**
   - Click "Propose Time" again
   - **Title**: "Final Project Planning"
   - **Date & Time**: Select different date/time
   - **Location Type**: Select "Online"
   - **Location**: "https://zoom.us/j/123456789"
   - Click "Propose"
   - Second proposal appears with 🌐 Online indicator

6. **Finalize Schedule**
   - Click "Finalize" on first proposal
   - If majority voted yes, it moves to "Upcoming Meetings"
   - Shows in green box with all details:
     - Date and time formatted nicely
     - Duration displayed
     - Location shown
     - Type indicator (📍 or 🌐)

---

### Part 6: Multi-User Demonstration (Optional, 5 min)

If demonstrating with multiple users:

1. **Create Second User**
   - Open incognito window
   - Sign up: `demo2@illinois.edu`
   - Set similar preferences (Evening, Visual)
   - Enroll in CS222

2. **Join Existing Group**
   - Navigate to Study Groups for CS222
   - See "CS222 Evening Study Squad" in suggested groups
   - High match score displayed
   - Click "Join"
   - Success message

3. **Vote on Proposals**
   - View the group page
   - See proposals from first user
   - Vote "Yes" on proposal
   - Vote count increases: "👍 Yes: 2"

4. **Finalize with Majority**
   - First user clicks "Finalize"
   - With 2/2 votes, proposal moves to "Upcoming Meetings"
   - Both users can see finalized schedule

---

### Part 7: Full Workflow Summary (1 min)

**Demonstrate Complete Flow:**

1. ✅ **Authentication**: Sign up/login with @illinois.edu
2. ✅ **Preferences**: Set study style, time, availability
3. ✅ **Courses**: Enroll in courses
4. ✅ **Groups**: Create/join/auto-generate study groups
5. ✅ **Scheduling**: Propose meeting times
6. ✅ **Voting**: Group members vote on proposals
7. ✅ **Finalization**: Majority approval finalizes schedule
8. ✅ **Meetings**: View upcoming meetings with location

---

## Key Features to Highlight

### 1. Intelligent Matching
- Preferences drive group suggestions
- Match scores show compatibility
- Auto-generation creates balanced groups

### 2. Flexible Scheduling
- Both in-person and online meetings
- Duration customization
- Location details (rooms or links)

### 3. Democratic Process
- All members can propose times
- Voting system (yes/no/maybe)
- Majority approval for finalization

### 4. User Experience
- Intuitive navigation
- Real-time updates
- Clear visual indicators
- Success/error feedback

### 5. Security
- Authentication required
- Course enrollment verification
- Group membership checks
- Input validation

---

## Talking Points

### Problem Solved
"Students struggle to find compatible study partners and coordinate meeting times. GraingerGrind solves this by:"
- Matching students based on learning preferences
- Providing democratic scheduling tools
- Supporting both virtual and in-person meetings

### Technical Highlights
- **Backend**: Flask with SQLAlchemy ORM, RESTful API
- **Frontend**: React with TypeScript, responsive design
- **Security**: Authentication, authorization, input validation
- **Testing**: Comprehensive unit and integration tests

### Scalability
- Efficient database queries
- Modular architecture
- Can handle multiple courses and groups
- Extensible for future features

---

## Backup Scenarios

### If Auto-Generation Fails
"Auto-generation requires multiple users without groups. Let me show manual group creation instead."

### If Finalization Fails
"Finalization requires majority approval. With one user, I'll demonstrate the voting interface and explain the logic."

### If Database Issues
"Let me quickly reset the database and demonstrate with fresh data."

---

## Q&A Preparation

**Q: How does the matching algorithm work?**
A: It scores groups based on study style, time preference, and group size preference. Higher scores indicate better matches.

**Q: What happens if no one votes?**
A: Proposals remain in the "Proposed" state until they receive votes and are finalized by a group member.

**Q: Can groups have multiple meetings?**
A: Yes! Groups can have unlimited proposals and finalized schedules.

**Q: What about recurring meetings?**
A: Currently, each meeting is proposed individually. Recurring meetings would be a great future enhancement.

**Q: How do you prevent spam or abuse?**
A: Only group members can propose/vote, authentication is required, and input validation prevents malicious data.

---

## Time Estimates

- **Quick Demo** (5 min): Login → Preferences → Create Group → Propose Meeting
- **Standard Demo** (15 min): Full workflow with explanations
- **Comprehensive Demo** (25 min): Multi-user, all features, Q&A

---

## Post-Demo

1. **Show Code Structure**
   - Backend models and routes
   - Frontend components
   - Test coverage

2. **Discuss Architecture**
   - RESTful API design
   - Component-based frontend
   - Database relationships

3. **Future Enhancements**
   - Calendar integration
   - Email notifications
   - Analytics dashboard
   - Mobile app

---

## Success Criteria

✅ User can set preferences
✅ User can create/join groups
✅ User can propose meeting times
✅ User can vote on proposals
✅ User can finalize schedules
✅ All features work smoothly
✅ UI is intuitive and responsive
✅ Error handling works properly


