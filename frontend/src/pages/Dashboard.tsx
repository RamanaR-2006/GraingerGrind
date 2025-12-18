import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

interface Course {
  id: number;
  code: string;
  name: string;
}

interface User {
  id: number;
  email: string;
  courses: Course[];
}

function Dashboard() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchUserData();
  }, []);

  const fetchUserData = async () => {
    const backendUrl = process.env.REACT_APP_BACKEND_URL || "http://127.0.0.1:5001";
    try {
      const response = await fetch(`${backendUrl}/api/auth/me`, {
        credentials: "include",
      });

      if (response.ok) {
        const data = await response.json();
        setUser(data.user);
      } else {
        // User not authenticated, redirect to login
        navigate("/login");
      }
    } catch (error) {
      console.error("Failed to fetch user data");
      navigate("/login");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    const backendUrl = process.env.REACT_APP_BACKEND_URL || "http://localhost:5001";
    try {
      const response = await fetch(`${backendUrl}/api/auth/logout`, {
        method: "POST",
        credentials: "include",
      });

      if (response.ok) {
        navigate("/login");
      }
    } catch (error) {
      console.error("Logout failed");
    }
  };

  const viewClassmates = async (courseId: number) => {
    const backendUrl = process.env.REACT_APP_BACKEND_URL || "http://localhost:5001";
    try {
      const response = await fetch(
        `${backendUrl}/api/courses/classmates/${courseId}`,
        {
          credentials: "include",
        }
      );

      const data = await response.json();

      if (response.ok) {
        alert(
          `Classmates in ${data.course.code}:\n\n` +
            (data.classmates.length > 0
              ? data.classmates.map((c: any) => c.email).join("\n")
              : "No other students enrolled yet")
        );
      } else {
        alert("Error: " + data.error);
      }
    } catch (error) {
      alert("Failed to fetch classmates");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-900 text-white">
        <p>Loading...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white p-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold mb-2">Welcome to GraingerGrind!</h1>
            <p className="text-gray-400">{user?.email}</p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => navigate("/preferences")}
              className="bg-indigo-600 hover:bg-indigo-700 px-4 py-2 rounded-lg transition"
            >
              Preferences
            </button>
            <button
              onClick={handleLogout}
              className="bg-red-600 hover:bg-red-700 px-6 py-2 rounded-lg transition"
            >
              Logout
            </button>
          </div>
        </div>

        <div className="bg-gray-800 p-6 rounded-lg mb-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-2xl font-semibold">Your Courses</h2>
            <button
              onClick={() => navigate("/courses")}
              className="bg-indigo-600 hover:bg-indigo-700 px-4 py-2 rounded-lg transition"
            >
              Manage Courses
            </button>
          </div>

          {user?.courses && user.courses.length > 0 ? (
            <div className="space-y-3">
              {user.courses.map((course) => (
                <div
                  key={course.id}
                  className="bg-gray-700 p-4 rounded-lg flex justify-between items-center"
                >
                  <div>
                    <h3 className="text-lg font-semibold text-indigo-400">{course.code}</h3>
                    <p className="text-sm text-gray-300">{course.name}</p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => navigate(`/study-groups/${course.id}`)}
                      className="bg-purple-600 hover:bg-purple-700 px-3 py-2 rounded-lg transition text-sm"
                    >
                      Study Groups
                    </button>
                    <button
                      onClick={() => navigate(`/chat/${course.id}`)}
                      className="bg-green-600 hover:bg-green-700 px-3 py-2 rounded-lg transition text-sm"
                    >
                      Chat
                    </button>
                    <button
                      onClick={() => viewClassmates(course.id)}
                      className="bg-blue-600 hover:bg-blue-700 px-3 py-2 rounded-lg transition text-sm"
                    >
                      Classmates
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <p className="text-gray-400 mb-4">You haven't enrolled in any courses yet.</p>
              <button
                onClick={() => navigate("/courses")}
                className="bg-indigo-600 hover:bg-indigo-700 px-6 py-2 rounded-lg transition"
              >
                Browse Courses
              </button>
            </div>
          )}
        </div>

        <div className="bg-gray-800 p-6 rounded-lg">
          <h2 className="text-2xl font-semibold mb-4">Quick Actions</h2>
          <div className="grid grid-cols-2 gap-4">
            <button
              onClick={() => navigate("/preferences")}
              className="bg-indigo-700 hover:bg-indigo-600 p-6 rounded-lg transition text-center"
            >
              <p className="text-3xl mb-2">⚙️</p>
              <p className="text-lg font-semibold">Set Preferences</p>
              <p className="text-sm text-gray-400">Study style & availability</p>
            </button>
            <button
              onClick={() => navigate("/courses")}
              className="bg-green-700 hover:bg-green-600 p-6 rounded-lg transition text-center"
            >
              <p className="text-3xl mb-2">📚</p>
              <p className="text-lg font-semibold">Browse Courses</p>
              <p className="text-sm text-gray-400">Find your classes</p>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
