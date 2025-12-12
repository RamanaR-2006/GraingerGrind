import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";

interface Group {
  id: number;
  course_id: number;
  name: string;
  description: string;
  max_size: number;
  current_size: number;
  is_auto_generated: boolean;
  members: { id: number; email: string }[];
}

interface SuggestedGroup {
  group: Group;
  match_score: number;
}

function StudyGroups() {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const backendUrl = process.env.REACT_APP_BACKEND_URL || "http://127.0.0.1:5000";

  const [groups, setGroups] = useState<Group[]>([]);
  const [suggestedGroups, setSuggestedGroups] = useState<SuggestedGroup[]>([]);
  const [myGroups, setMyGroups] = useState<Group[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newGroupName, setNewGroupName] = useState("");
  const [newGroupDescription, setNewGroupDescription] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetchGroups();
    fetchSuggestedGroups();
    fetchMyGroups();
  }, [courseId]);

  const fetchGroups = async () => {
    try {
      const response = await fetch(`${backendUrl}/api/groups/course/${courseId}`, {
        credentials: "include",
      });
      if (response.ok) {
        const data = await response.json();
        setGroups(data.groups);
      }
    } catch (error) {
      console.error("Failed to fetch groups");
    } finally {
      setLoading(false);
    }
  };

  const fetchSuggestedGroups = async () => {
    try {
      const response = await fetch(`${backendUrl}/api/groups/suggested/${courseId}`, {
        credentials: "include",
      });
      if (response.ok) {
        const data = await response.json();
        setSuggestedGroups(data.suggested_groups);
      }
    } catch (error) {
      console.error("Failed to fetch suggested groups");
    }
  };

  const fetchMyGroups = async () => {
    try {
      const response = await fetch(`${backendUrl}/api/groups/my-groups`, { credentials: "include" });
      if (response.ok) {
        const data = await response.json();
        setMyGroups(data.groups.filter((g: Group) => g.course_id === parseInt(courseId || "0")));
      }
    } catch (error) {
      console.error("Failed to fetch my groups");
    }
  };

  const handleCreateGroup = async () => {
    if (!newGroupName.trim()) {
      setMessage("Group name is required");
      return;
    }
    try {
      const response = await fetch(`${backendUrl}/api/groups/create`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          course_id: parseInt(courseId || "0"),
          name: newGroupName,
          description: newGroupDescription,
          max_size: 6,
        }),
      });
      if (response.ok) {
        setMessage("Group created successfully!");
        setShowCreateModal(false);
        setNewGroupName("");
        setNewGroupDescription("");
        fetchGroups();
        fetchMyGroups();
      } else {
        const data = await response.json();
        setMessage(data.error || "Failed to create group");
      }
    } catch {
      setMessage("Error creating group");
    }
  };

  const handleJoinGroup = async (groupId: number) => {
    try {
      const response = await fetch(`${backendUrl}/api/groups/${groupId}/join`, { method: "POST", credentials: "include" });
      if (response.ok) {
        setMessage("Joined group successfully!");
        fetchGroups();
        fetchMyGroups();
        fetchSuggestedGroups();
      } else {
        const data = await response.json();
        setMessage(data.error || "Failed to join group");
      }
    } catch {
      setMessage("Error joining group");
    }
  };

  const handleLeaveGroup = async (groupId: number) => {
    try {
      const response = await fetch(`${backendUrl}/api/groups/${groupId}/leave`, { method: "POST", credentials: "include" });
      if (response.ok) {
        setMessage("Left group successfully!");
        fetchGroups();
        fetchMyGroups();
      } else {
        const data = await response.json();
        setMessage(data.error || "Failed to leave group");
      }
    } catch {
      setMessage("Error leaving group");
    }
  };

  const handleAutoGenerate = async () => {
    if (!window.confirm("This will auto-generate study groups based on student preferences. Continue?")) return;
    try {
      const response = await fetch(`${backendUrl}/api/groups/auto-generate/${courseId}`, { method: "POST", credentials: "include" });
      if (response.ok) {
        const data = await response.json();
        setMessage(data.message);
        fetchGroups();
      } else {
        const data = await response.json();
        setMessage(data.error || "Failed to auto-generate groups");
      }
    } catch {
      setMessage("Error auto-generating groups");
    }
  };

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center bg-black text-white">Loading study groups...</div>;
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
            Study Groups
          </h1>
          <div className="flex gap-2">
            <button onClick={handleAutoGenerate} className="bg-purple-600 hover:bg-purple-700 px-4 py-2 rounded-xl transition">Auto-Generate Groups</button>
            <button onClick={() => setShowCreateModal(true)} className="bg-indigo-600 hover:bg-indigo-700 px-4 py-2 rounded-xl transition">Create Group</button>
            <button onClick={() => navigate("/dashboard")} className="bg-gray-700 hover:bg-gray-600 px-4 py-2 rounded-xl transition">Back</button>
          </div>
        </div>

        {message && (
          <div className={`mb-4 p-4 rounded-xl ${message.includes("success") || message.includes("Created") ? "bg-green-500/20 text-green-300 border border-green-500/40 shadow-[0_0_20px_rgba(34,197,94,0.3)]" : "bg-red-500/20 text-red-300 border border-red-500/40 shadow-[0_0_20px_rgba(239,68,68,0.3)]"}`}>
            {message}
          </div>
        )}

        {/* My Groups */}
        {myGroups.length > 0 && (
          <div className="bg-white/10 backdrop-blur-2xl p-6 rounded-3xl shadow-lg border border-white/20">
            <h2 className="text-2xl font-semibold text-indigo-400 mb-4">My Groups</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {myGroups.map((group) => (
                <div key={group.id} className="bg-black/30 backdrop-blur-md p-4 rounded-2xl shadow-inner flex flex-col gap-2 transition hover:scale-[1.02]">
                  <h3 className="text-xl font-bold">{group.name}</h3>
                  <p className="text-gray-300">{group.description}</p>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm">{group.current_size}/{group.max_size} members</span>
                    {group.is_auto_generated && <span className="bg-purple-600 px-2 py-1 rounded text-xs">Auto-generated</span>}
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => navigate(`/group/${group.id}`)} className="flex-1 bg-indigo-600 hover:bg-indigo-700 py-2 rounded-xl transition">View Group</button>
                    <button onClick={() => handleLeaveGroup(group.id)} className="bg-red-600 hover:bg-red-700 py-2 px-4 rounded-xl transition">Leave</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Suggested Groups */}
        {suggestedGroups.length > 0 && (
          <div className="bg-white/10 backdrop-blur-2xl p-6 rounded-3xl shadow-lg border border-white/20">
            <h2 className="text-2xl font-semibold text-indigo-400 mb-4">Suggested for You</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {suggestedGroups.slice(0, 4).map(({ group, match_score }) => (
                <div key={group.id} className="bg-black/30 backdrop-blur-md p-4 rounded-2xl shadow-inner transition hover:scale-[1.02] flex flex-col gap-2">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="text-xl font-bold">{group.name}</h3>
                    <span className="bg-indigo-600 px-2 py-1 rounded text-xs">{match_score > 0 ? `${match_score}% match` : "New"}</span>
                  </div>
                  <p className="text-gray-300">{group.description}</p>
                  <span className="text-sm">{group.current_size}/{group.max_size} members</span>
                  <button onClick={() => handleJoinGroup(group.id)} disabled={group.current_size >= group.max_size} className="w-full bg-green-600 hover:bg-green-700 disabled:bg-gray-600 py-2 rounded-xl transition mt-2">{group.current_size >= group.max_size ? "Full" : "Join Group"}</button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* All Groups */}
        <div className="bg-white/10 backdrop-blur-2xl p-6 rounded-3xl shadow-lg border border-white/20">
          <h2 className="text-2xl font-semibold text-indigo-400 mb-4">All Groups</h2>
          {groups.length === 0 ? (
            <div className="bg-black/30 p-8 rounded-2xl text-center">
              <p className="text-gray-400 mb-4">No study groups yet. Be the first to create one!</p>
              <button onClick={() => setShowCreateModal(true)} className="bg-indigo-600 hover:bg-indigo-700 px-6 py-2 rounded-xl transition">Create First Group</button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {groups.map((group) => {
                const isMember = myGroups.some((g) => g.id === group.id);
                return (
                  <div key={group.id} className="bg-black/30 backdrop-blur-md p-4 rounded-2xl shadow-inner transition hover:scale-[1.02] flex flex-col gap-2">
                    <h3 className="text-xl font-bold">{group.name}</h3>
                    <p className="text-gray-300 text-sm">{group.description}</p>
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm">{group.current_size}/{group.max_size} members</span>
                      {group.is_auto_generated && <span className="bg-purple-600 px-2 py-1 rounded text-xs">Auto</span>}
                    </div>
                    {isMember ? (
                      <button onClick={() => navigate(`/group/${group.id}`)} className="w-full bg-indigo-600 hover:bg-indigo-700 py-2 rounded-xl transition">View Group</button>
                    ) : (
                      <button onClick={() => handleJoinGroup(group.id)} disabled={group.current_size >= group.max_size} className="w-full bg-green-600 hover:bg-green-700 disabled:bg-gray-600 py-2 rounded-xl transition">{group.current_size >= group.max_size ? "Full" : "Join"}</button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Create Group Modal */}
        {showCreateModal && (
          <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50">
            <div className="bg-white/10 backdrop-blur-2xl p-8 rounded-3xl max-w-md w-full shadow-lg border border-white/20 space-y-4">
              <h2 className="text-2xl font-bold text-indigo-400">Create Study Group</h2>
              <input type="text" value={newGroupName} onChange={(e) => setNewGroupName(e.target.value)} placeholder="Group Name" className="w-full bg-black/30 text-white px-4 py-2 rounded-xl" />
              <textarea value={newGroupDescription} onChange={(e) => setNewGroupDescription(e.target.value)} placeholder="Description (Optional)" className="w-full bg-black/30 text-white px-4 py-2 rounded-xl" rows={3} />
              <div className="flex gap-2">
                <button onClick={handleCreateGroup} className="flex-1 bg-indigo-600 hover:bg-indigo-700 py-2 rounded-xl transition">Create</button>
                <button onClick={() => setShowCreateModal(false)} className="flex-1 bg-gray-600 hover:bg-gray-700 py-2 rounded-xl transition">Cancel</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default StudyGroups;

