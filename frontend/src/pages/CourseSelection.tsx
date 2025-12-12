// Assisted with claude
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

interface Course {
  id: number;
  code: string;
  name: string;
  semester: string;
  student_count?: number;
}

function CourseSelection() {
  const [allCourses, setAllCourses] = useState<Course[]>([]);
  const [myCourses, setMyCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    fetchCourses();
    fetchMyCourses();
  }, []);

  const fetchCourses = async () => {
    try {
      const response = await fetch("http://localhost:5001/api/courses/", {
        credentials: "include",
      });

      if (response.ok) {
        const data = await response.json();
        setAllCourses(data.courses);
      } else {
        setMessage("Failed to fetch courses");
        setIsError(true);
      }
    } catch (error) {
      setMessage("Failed to connect to server");
      setIsError(true);
    } finally {
      setLoading(false);
    }
  };

  const fetchMyCourses = async () => {
    try {
      const response = await fetch("http://localhost:5001/api/courses/my-courses", {
        credentials: "include",
      });

      if (response.ok) {
        const data = await response.json();
        setMyCourses(data.courses);
      }
    } catch (error) {
      console.error("Failed to fetch enrolled courses");
    }
  };

  const handleEnroll = async (courseId: number) => {
    try {
      const response = await fetch("http://localhost:5001/api/courses/enroll", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ course_id: courseId }),
      });

      const data = await response.json();
      if (response.ok) {
        setMessage("✅ " + data.message);
        setIsError(false);
        fetchMyCourses();
      } else {
        setMessage("❌ " + data.error);
        setIsError(true);
      }
    } catch (error) {
      setMessage("❌ Failed to enroll in course");
      setIsError(true);
    }
  };

  const handleUnenroll = async (courseId: number) => {
    try {
      const response = await fetch("http://localhost:5001/api/courses/unenroll", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ course_id: courseId }),
      });

      const data = await response.json();
      if (response.ok) {
        setMessage("✅ " + data.message);
        setIsError(false);
        fetchMyCourses();
      } else {
        setMessage("❌ " + data.error);
        setIsError(true);
      }
    } catch (error) {
      setMessage("❌ Failed to unenroll from course");
      setIsError(true);
    }
  };

  const isEnrolled = (courseId: number) => myCourses.some((c) => c.id === courseId);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-black text-white">
        <p>Loading courses...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen relative bg-black text-white overflow-hidden p-8">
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

      {/* Background blobs */}
      <div className="absolute inset-0">
        <div className="absolute w-[600px] h-[600px] bg-purple-500 rounded-full mix-blend-screen opacity-20 top-[-200px] left-[-200px] filter blur-[100px] animate-[drift1_25s_ease-in-out_infinite]" />
        <div className="absolute w-[700px] h-[700px] bg-pink-500 rounded-full mix-blend-screen opacity-20 bottom-[-250px] right-[-250px] filter blur-[120px] animate-[drift2_30s_ease-in-out_infinite]" />
        <div className="absolute w-[500px] h-[500px] bg-indigo-500 rounded-full mix-blend-screen opacity-25 top-1/3 left-1/2 filter blur-[80px] animate-[pulse_20s_ease-in-out_infinite]" />
      </div>

      <div className="relative z-10 max-w-6xl mx-auto space-y-8 animate-slideUp">
        <div className="flex justify-between items-center">
          <h1 className="text-4xl font-black bg-gradient-to-r from-purple-300 via-pink-300 to-indigo-300 bg-clip-text text-transparent">
            Course Selection
          </h1>
          <button
            onClick={() => navigate("/dashboard")}
            className="bg-indigo-600 hover:bg-indigo-700 px-4 py-2 rounded-xl transition"
          >
            Go to Dashboard
          </button>
        </div>

        {message && (
          <div
            className={`mb-6 p-4 rounded-xl ${
              isError
                ? "bg-red-500/20 text-red-300 border border-red-500/40 shadow-[0_0_20px_rgba(239,68,68,0.3)]"
                : "bg-green-500/20 text-green-300 border border-green-500/40 shadow-[0_0_20px_rgba(34,197,94,0.3)]"
            }`}
          >
            {message}
          </div>
        )}

        {/* My Courses */}
        <div className="bg-white/10 backdrop-blur-2xl p-6 rounded-3xl shadow-lg border border-white/20 space-y-4">
          <h2 className="text-2xl font-semibold text-indigo-400">
            My Courses ({myCourses.length})
          </h2>
          {myCourses.length === 0 ? (
            <p className="text-gray-400">You haven't enrolled in any courses yet.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {myCourses.map((course) => (
                <div
                  key={course.id}
                  className="bg-black/30 backdrop-blur-md p-4 rounded-2xl flex flex-col gap-2 shadow-inner transition hover:scale-[1.02]"
                >
                  <h3 className="text-lg font-semibold text-indigo-400">{course.code}</h3>
                  <p className="text-sm text-gray-300">{course.name}</p>
                  <p className="text-xs text-gray-500">{course.semester}</p>
                  <button
                    onClick={() => handleUnenroll(course.id)}
                    className="w-full bg-red-600 hover:bg-red-700 text-white py-2 rounded-xl transition"
                  >
                    Unenroll
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Available Courses */}
        <div className="bg-white/10 backdrop-blur-2xl p-6 rounded-3xl shadow-lg border border-white/20 space-y-4">
          <h2 className="text-2xl font-semibold text-indigo-400">Available Courses</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {allCourses.map((course) => (
              <div
                key={course.id}
                className={`bg-black/30 backdrop-blur-md p-4 rounded-2xl flex flex-col gap-2 transition hover:scale-[1.02] ${
                  isEnrolled(course.id) ? "opacity-50" : ""
                }`}
              >
                <h3 className="text-lg font-semibold text-indigo-400">{course.code}</h3>
                <p className="text-sm text-gray-300">{course.name}</p>
                <p className="text-xs text-gray-500">{course.semester}</p>
                <p className="text-xs text-gray-400">
                  {course.student_count} student{course.student_count !== 1 ? "s" : ""} enrolled
                </p>
                {isEnrolled(course.id) ? (
                  <button
                    disabled
                    className="w-full bg-gray-600 text-gray-400 py-2 rounded-xl cursor-not-allowed"
                  >
                    Enrolled
                  </button>
                ) : (
                  <button
                    onClick={() => handleEnroll(course.id)}
                    className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-2 rounded-xl transition"
                  >
                    Enroll
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default CourseSelection;