import React, { useEffect } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Dashboard from "./pages/Dashboard";
import CourseSelection from "./pages/CourseSelection";
import Chat from "./pages/Chat";
import Preferences from "./pages/Preferences";
import StudyGroups from "./pages/StudyGroups";
import GroupPage from "./pages/GroupPage";
import "./App.css";
import Verification from "./pages/Verification";

function App() {

  useEffect(() => {
    localStorage.removeItem("tempToken");
  }, []);

  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/verify" element={<Verification />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/courses" element={<CourseSelection />} />
        <Route path="/chat/:courseId" element={<Chat />} />
        <Route path="/preferences" element={<Preferences />} />
        <Route path="/study-groups/:courseId" element={<StudyGroups />} />
        <Route path="/group/:groupId" element={<GroupPage />} />
        <Route path="/" element={<Navigate to="/login" replace />} />
      </Routes>
    </Router>
  );
}
export default App;

/*function App() {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/courses" element={<CourseSelection />} />
        <Route path="/chat/:courseId" element={<Chat />} />
        <Route path="/" element={<Navigate to="/login" replace />} />
      </Routes>
    </Router>
  );
}

*/
