import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

interface Availability {
  [key: string]: { start: string; end: string }[];
}

interface PreferencesData {
  study_style: string;
  group_size_pref: string;
  study_time_pref: string;
  availability: Availability;
}

function Preferences() {
  const navigate = useNavigate();
  const backendUrl = process.env.REACT_APP_BACKEND_URL || "http://127.0.0.1:5000";

  const [preferences, setPreferences] = useState<PreferencesData>({
    study_style: "",
    group_size_pref: "",
    study_time_pref: "",
    availability: {},
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  const daysOfWeek = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

  useEffect(() => {
    fetchPreferences();
  }, []);

  const fetchPreferences = async () => {
    try {
      const response = await fetch(`${backendUrl}/api/preferences/`, {
        credentials: "include",
      });

      if (response.ok) {
        const data = await response.json();
        setPreferences({
          study_style: data.study_style || "",
          group_size_pref: data.group_size_pref || "",
          study_time_pref: data.study_time_pref || "",
          availability: data.availability || {},
        });
      }
    } catch (error) {
      console.error("Failed to fetch preferences");
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    setMessage("");

    try {
      const response = await fetch(`${backendUrl}/api/preferences/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify(preferences),
      });

      if (response.ok) {
        setMessage("Preferences saved successfully!");
        setTimeout(() => navigate("/dashboard"), 1500);
      } else {
        setMessage("Failed to save preferences");
      }
    } catch (error) {
      setMessage("Error saving preferences");
    } finally {
      setSaving(false);
    }
  };

  const addTimeSlot = (day: string) => {
    const newAvailability = { ...preferences.availability };
    if (!newAvailability[day]) {
      newAvailability[day] = [];
    }
    newAvailability[day].push({ start: "09:00", end: "17:00" });
    setPreferences({ ...preferences, availability: newAvailability });
  };

  const removeTimeSlot = (day: string, index: number) => {
    const newAvailability = { ...preferences.availability };
    newAvailability[day].splice(index, 1);
    if (newAvailability[day].length === 0) {
      delete newAvailability[day];
    }
    setPreferences({ ...preferences, availability: newAvailability });
  };

  const updateTimeSlot = (day: string, index: number, field: "start" | "end", value: string) => {
    const newAvailability = { ...preferences.availability };
    newAvailability[day][index][field] = value;
    setPreferences({ ...preferences, availability: newAvailability });
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-900 text-white">
        <p>Loading preferences...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white p-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold">Study Preferences</h1>
          <button
            onClick={() => navigate("/dashboard")}
            className="bg-gray-700 hover:bg-gray-600 px-4 py-2 rounded-lg transition"
          >
            Back to Dashboard
          </button>
        </div>

        <div className="bg-gray-800 p-6 rounded-lg mb-6 space-y-6">
          {/* Study Style */}
          <div>
            <label className="block text-lg font-semibold mb-2">Study Style</label>
            <select
              value={preferences.study_style}
              onChange={(e) => setPreferences({ ...preferences, study_style: e.target.value })}
              className="w-full bg-gray-700 text-white px-4 py-2 rounded-lg"
            >
              <option value="">Select your preferred style</option>
              <option value="visual">Visual (diagrams, charts)</option>
              <option value="auditory">Auditory (discussions, lectures)</option>
              <option value="kinesthetic">Kinesthetic (hands-on, practice)</option>
              <option value="reading_writing">Reading/Writing (notes, articles)</option>
            </select>
          </div>

          {/* Group Size Preference */}
          <div>
            <label className="block text-lg font-semibold mb-2">Preferred Group Size</label>
            <select
              value={preferences.group_size_pref}
              onChange={(e) => setPreferences({ ...preferences, group_size_pref: e.target.value })}
              className="w-full bg-gray-700 text-white px-4 py-2 rounded-lg"
            >
              <option value="">Select group size</option>
              <option value="small">Small (2-3 people)</option>
              <option value="medium">Medium (4-5 people)</option>
              <option value="large">Large (6+ people)</option>
            </select>
          </div>

          {/* Study Time Preference */}
          <div>
            <label className="block text-lg font-semibold mb-2">Preferred Study Time</label>
            <select
              value={preferences.study_time_pref}
              onChange={(e) => setPreferences({ ...preferences, study_time_pref: e.target.value })}
              className="w-full bg-gray-700 text-white px-4 py-2 rounded-lg"
            >
              <option value="">Select preferred time</option>
              <option value="morning">Morning (6AM-12PM)</option>
              <option value="afternoon">Afternoon (12PM-5PM)</option>
              <option value="evening">Evening (5PM-9PM)</option>
              <option value="night">Night (9PM+)</option>
            </select>
          </div>

          {/* Weekly Availability */}
          <div>
            <label className="block text-lg font-semibold mb-4">Weekly Availability</label>
            <div className="space-y-4">
              {daysOfWeek.map((day) => (
                <div key={day} className="bg-gray-700 p-4 rounded-lg">
                  <div className="flex justify-between items-center mb-2">
                    <h3 className="font-semibold">{day}</h3>
                    <button
                      onClick={() => addTimeSlot(day)}
                      className="bg-indigo-600 hover:bg-indigo-700 px-3 py-1 rounded text-sm transition"
                    >
                      + Add Time
                    </button>
                  </div>
                  {preferences.availability[day]?.map((slot, index) => (
                    <div key={index} className="flex gap-2 items-center mb-2">
                      <input
                        type="time"
                        value={slot.start}
                        onChange={(e) => updateTimeSlot(day, index, "start", e.target.value)}
                        className="bg-gray-600 text-white px-3 py-1 rounded"
                      />
                      <span>to</span>
                      <input
                        type="time"
                        value={slot.end}
                        onChange={(e) => updateTimeSlot(day, index, "end", e.target.value)}
                        className="bg-gray-600 text-white px-3 py-1 rounded"
                      />
                      <button
                        onClick={() => removeTimeSlot(day, index)}
                        className="bg-red-600 hover:bg-red-700 px-3 py-1 rounded text-sm transition"
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                  {!preferences.availability[day]?.length && (
                    <p className="text-gray-400 text-sm">No availability set for this day</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        {message && (
          <div
            className={`mb-4 p-4 rounded-lg ${
              message.includes("success") ? "bg-green-600" : "bg-red-600"
            }`}
          >
            {message}
          </div>
        )}

        <button
          onClick={handleSave}
          disabled={saving}
          className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-600 px-6 py-3 rounded-lg transition font-semibold"
        >
          {saving ? "Saving..." : "Save Preferences"}
        </button>
      </div>
    </div>
  );
}

export default Preferences;


