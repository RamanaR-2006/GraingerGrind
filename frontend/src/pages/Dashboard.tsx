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
    const backendUrl = process.env.REACT_APP_BACKEND_URL || "http://127.0.0.1:5000";
    try {
      const response = await fetch(`${backendUrl}/api/auth/me`, {
        credentials: "include",
      });

      if (response.ok) {
        const data = await response.json();
        setUser(data.user);
      } else {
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
    try {
      const response = await fetch("http://localhost:5000/api/auth/logout", {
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
    try {
      const response = await fetch(
        `http://localhost:5000/api/courses/classmates/${courseId}`,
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
      <div className="min-h-screen flex items-center justify-center bg-black text-white">
        <p>Loading...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen relative text-white overflow-hidden bg-black">
      <style>{`
        @keyframes drift1 {
          0%,100% { transform: translate(0,0) rotate(0deg); }
          50% { transform: translate(50px,-30px) rotate(45deg); }
        }
        @keyframes drift2 {
          0%,100% { transform: translate(0,0) rotate(0deg); }
          50% { transform: translate(-40px,40px) rotate(-30deg); }
        }
        @keyframes pulse {
          0%,100% { opacity:0.3; }
          50% { opacity:0.6; }
        }
        .animate-slideUp {
          animation: slideUp 0.8s ease-out;
        }
        @keyframes slideUp {
          from { opacity:0; transform: translateY(30px);}
          to { opacity:1; transform: translateY(0);}
        }
      `}</style>

      {/* Background gradient and blobs */}
      <div className="absolute inset-0 bg-gradient-to-br from-purple-900 via-violet-900 to-indigo-900">
        <div className="absolute w-[600px] h-[600px] bg-purple-500 rounded-full mix-blend-screen opacity-20 top-[-200px] left-[-200px] filter blur-[100px] animate-[drift1_25s_ease-in-out_infinite]" />
        <div className="absolute w-[700px] h-[700px] bg-pink-500 rounded-full mix-blend-screen opacity-20 bottom-[-250px] right-[-250px] filter blur-[120px] animate-[drift2_30s_ease-in-out_infinite]" />
        <div className="absolute w-[500px] h-[500px] bg-indigo-500 rounded-full mix-blend-screen opacity-25 top-1/3 left-1/2 filter blur-[80px] animate-[pulse_20s_ease-in-out_infinite]" />
      </div>

      <div className="relative z-10 max-w-5xl mx-auto p-8 space-y-8 animate-slideUp">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-4xl font-black bg-gradient-to-r from-purple-300 via-pink-300 to-indigo-300 bg-clip-text text-transparent">
              Welcome to GraingerGrind!
            </h1>
            <p className="text-gray-300 mt-1">{user?.email}</p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => navigate("/preferences")}
              className="bg-indigo-600 hover:bg-indigo-700 px-4 py-2 rounded-xl transition"
            >
              Preferences
            </button>
            <button
              onClick={handleLogout}
              className="bg-red-600 hover:bg-red-700 px-6 py-2 rounded-xl transition"
            >
              Logout
            </button>
          </div>
        </div>

        {/* Courses Section */}
        <div className="bg-white/10 backdrop-blur-2xl rounded-3xl p-6 shadow-lg border border-white/20 space-y-4">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-2xl font-semibold text-indigo-400">Your Courses</h2>
            <button
              onClick={() => navigate("/courses")}
              className="bg-indigo-600 hover:bg-indigo-700 px-4 py-2 rounded-xl transition"
            >
              Manage Courses
            </button>
          </div>

          {user?.courses && user.courses.length > 0 ? (
            <div className="space-y-3">
              {user.courses.map((course) => (
                <div
                  key={course.id}
                  className="bg-black/30 backdrop-blur-md p-4 rounded-2xl flex justify-between items-center shadow-inner"
                >
                  <div>
                    <h3 className="text-lg font-semibold text-indigo-400">{course.code}</h3>
                    <p className="text-sm text-gray-300">{course.name}</p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => navigate(`/study-groups/${course.id}`)}
                      className="bg-purple-600 hover:bg-purple-700 px-3 py-2 rounded-xl transition text-sm"
                    >
                      Study Groups
                    </button>
                    <button
                      onClick={() => navigate(`/chat/${course.id}`)}
                      className="bg-green-600 hover:bg-green-700 px-3 py-2 rounded-xl transition text-sm"
                    >
                      Chat
                    </button>
                    <button
                      onClick={() => viewClassmates(course.id)}
                      className="bg-blue-600 hover:bg-blue-700 px-3 py-2 rounded-xl transition text-sm"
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
                className="bg-indigo-600 hover:bg-indigo-700 px-6 py-2 rounded-xl transition"
              >
                Browse Courses
              </button>
            </div>
          )}
        </div>

        {/* Quick Actions */}
        <div className="bg-white/10 backdrop-blur-2xl rounded-3xl p-6 shadow-lg border border-white/20 space-y-4">
          <h2 className="text-2xl font-semibold text-indigo-400">Quick Actions</h2>
          <div className="grid grid-cols-2 gap-4">
            <button
              onClick={() => navigate("/preferences")}
              className="bg-indigo-700 hover:bg-indigo-600 p-6 rounded-2xl transition text-center"
            >
              <p className="text-3xl mb-2">⚙️</p>
              <p className="text-lg font-semibold">Set Preferences</p>
              <p className="text-sm text-gray-400">Study style & availability</p>
            </button>
            <button
              onClick={() => navigate("/courses")}
              className="bg-green-700 hover:bg-green-600 p-6 rounded-2xl transition text-center"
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

