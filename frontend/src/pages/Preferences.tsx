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
    } catch {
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
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(preferences),
      });
      if (response.ok) {
        setMessage("Preferences saved successfully!");
        setTimeout(() => navigate("/dashboard"), 1500);
      } else {
        setMessage("Failed to save preferences");
      }
    } catch {
      setMessage("Error saving preferences");
    } finally {
      setSaving(false);
    }
  };

  const addTimeSlot = (day: string) => {
    const newAvailability = { ...preferences.availability };
    if (!newAvailability[day]) newAvailability[day] = [];
    newAvailability[day].push({ start: "09:00", end: "17:00" });
    setPreferences({ ...preferences, availability: newAvailability });
  };

  const removeTimeSlot = (day: string, index: number) => {
    const newAvailability = { ...preferences.availability };
    newAvailability[day].splice(index, 1);
    if (newAvailability[day].length === 0) delete newAvailability[day];
    setPreferences({ ...preferences, availability: newAvailability });
  };

  const updateTimeSlot = (day: string, index: number, field: "start" | "end", value: string) => {
    const newAvailability = { ...preferences.availability };
    newAvailability[day][index][field] = value;
    setPreferences({ ...preferences, availability: newAvailability });
  };

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center bg-black text-white">Loading preferences...</div>;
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

      <div className="relative z-10 max-w-4xl mx-auto space-y-8 animate-slideUp">
        <div className="flex justify-between items-center">
          <h1 className="text-4xl font-black bg-gradient-to-r from-purple-300 via-pink-300 to-indigo-300 bg-clip-text text-transparent">Study Preferences</h1>
          <button onClick={() => navigate("/dashboard")} className="bg-gray-700 hover:bg-gray-600 px-4 py-2 rounded-xl transition">Back to Dashboard</button>
        </div>

        <div className="bg-white/10 backdrop-blur-2xl p-6 rounded-3xl shadow-lg border border-white/20 space-y-6">
          {/* Study Style */}
          <div>
            <label className="block text-lg font-semibold mb-2">Study Style</label>
            <select value={preferences.study_style} onChange={(e) => setPreferences({ ...preferences, study_style: e.target.value })} className="w-full bg-black/30 text-white px-4 py-2 rounded-xl">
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
            <select value={preferences.group_size_pref} onChange={(e) => setPreferences({ ...preferences, group_size_pref: e.target.value })} className="w-full bg-black/30 text-white px-4 py-2 rounded-xl">
              <option value="">Select group size</option>
              <option value="small">Small (2-3 people)</option>
              <option value="medium">Medium (4-5 people)</option>
              <option value="large">Large (6+ people)</option>
            </select>
          </div>

          {/* Study Time Preference */}
          <div>
            <label className="block text-lg font-semibold mb-2">Preferred Study Time</label>
            <select value={preferences.study_time_pref} onChange={(e) => setPreferences({ ...preferences, study_time_pref: e.target.value })} className="w-full bg-black/30 text-white px-4 py-2 rounded-xl">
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
                <div key={day} className="bg-black/30 backdrop-blur-md p-4 rounded-2xl shadow-inner">
                  <div className="flex justify-between items-center mb-2">
                    <h3 className="font-semibold">{day}</h3>
                    <button onClick={() => addTimeSlot(day)} className="bg-indigo-600 hover:bg-indigo-700 px-3 py-1 rounded text-sm transition">+ Add Time</button>
                  </div>
                  {preferences.availability[day]?.map((slot, index) => (
                    <div key={index} className="flex gap-2 items-center mb-2">
                      <input type="time" value={slot.start} onChange={(e) => updateTimeSlot(day, index, "start", e.target.value)} className="bg-black/20 text-white px-3 py-1 rounded" />
                      <span>to</span>
                      <input type="time" value={slot.end} onChange={(e) => updateTimeSlot(day, index, "end", e.target.value)} className="bg-black/20 text-white px-3 py-1 rounded" />
                      <button onClick={() => removeTimeSlot(day, index)} className="bg-red-600 hover:bg-red-700 px-3 py-1 rounded text-sm transition">Remove</button>
                    </div>
                  ))}
                  {!preferences.availability[day]?.length && <p className="text-gray-400 text-sm">No availability set for this day</p>}
                </div>
              ))}
            </div>
          </div>
        </div>

        {message && (
          <div className={`mb-4 p-4 rounded-xl ${message.includes("success") ? "bg-green-500/20 text-green-300 border border-green-500/40 shadow-[0_0_20px_rgba(34,197,94,0.3)]" : "bg-red-500/20 text-red-300 border border-red-500/40 shadow-[0_0_20px_rgba(239,68,68,0.3)]"}`}>
            {message}
          </div>
        )}

        <button onClick={handleSave} disabled={saving} className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-600 px-6 py-3 rounded-xl transition font-semibold">
          {saving ? "Saving..." : "Save Preferences"}
        </button>
      </div>
    </div>
  );
}

export default Preferences;



