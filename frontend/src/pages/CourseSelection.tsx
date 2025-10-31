// Assisted with claude code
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
        headers: {
          "Content-Type": "application/json",
        },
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
        headers: {
          "Content-Type": "application/json",
        },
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

  const isEnrolled = (courseId: number) => {
    return myCourses.some((c) => c.id === courseId);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-900 text-white">
        <p>Loading courses...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white p-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold">Course Selection</h1>
          <button
            onClick={() => navigate("/dashboard")}
            className="bg-gray-700 hover:bg-gray-600 px-4 py-2 rounded-lg transition"
          >
            Go to Dashboard
          </button>
        </div>

        {message && (
          <div
            className={`mb-6 p-4 rounded-lg ${
              isError ? "bg-red-900/50 text-red-200" : "bg-green-900/50 text-green-200"
            }`}
          >
            {message}
          </div>
        )}

        {/* My Courses Section */}
        <div className="mb-8">
          <h2 className="text-2xl font-semibold mb-4">My Courses ({myCourses.length})</h2>
          {myCourses.length === 0 ? (
            <p className="text-gray-400">You haven't enrolled in any courses yet.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {myCourses.map((course) => (
                <div
                  key={course.id}
                  className="bg-gray-800 p-4 rounded-lg border-2 border-indigo-500"
                >
                  <h3 className="text-lg font-semibold text-indigo-400">{course.code}</h3>
                  <p className="text-sm text-gray-300 mb-2">{course.name}</p>
                  <p className="text-xs text-gray-500 mb-3">{course.semester}</p>
                  <button
                    onClick={() => handleUnenroll(course.id)}
                    className="w-full bg-red-600 hover:bg-red-700 text-white py-2 rounded-lg transition"
                  >
                    Unenroll
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Available Courses Section */}
        <div>
          <h2 className="text-2xl font-semibold mb-4">Available Courses</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {allCourses.map((course) => (
              <div
                key={course.id}
                className={`bg-gray-800 p-4 rounded-lg ${
                  isEnrolled(course.id) ? "opacity-50" : ""
                }`}
              >
                <h3 className="text-lg font-semibold">{course.code}</h3>
                <p className="text-sm text-gray-300 mb-2">{course.name}</p>
                <p className="text-xs text-gray-500 mb-2">{course.semester}</p>
                <p className="text-xs text-gray-400 mb-3">
                  {course.student_count} student{course.student_count !== 1 ? "s" : ""} enrolled
                </p>
                {isEnrolled(course.id) ? (
                  <button
                    disabled
                    className="w-full bg-gray-600 text-gray-400 py-2 rounded-lg cursor-not-allowed"
                  >
                    Enrolled
                  </button>
                ) : (
                  <button
                    onClick={() => handleEnroll(course.id)}
                    className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-2 rounded-lg transition"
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
