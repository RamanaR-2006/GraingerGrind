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
      const response = await fetch(`${backendUrl}/api/groups/my-groups`, {
        credentials: "include",
      });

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
    } catch (error) {
      setMessage("Error creating group");
    }
  };

  const handleJoinGroup = async (groupId: number) => {
    try {
      const response = await fetch(`${backendUrl}/api/groups/${groupId}/join`, {
        method: "POST",
        credentials: "include",
      });

      if (response.ok) {
        setMessage("Joined group successfully!");
        fetchGroups();
        fetchMyGroups();
        fetchSuggestedGroups();
      } else {
        const data = await response.json();
        setMessage(data.error || "Failed to join group");
      }
    } catch (error) {
      setMessage("Error joining group");
    }
  };

  const handleLeaveGroup = async (groupId: number) => {
    try {
      const response = await fetch(`${backendUrl}/api/groups/${groupId}/leave`, {
        method: "POST",
        credentials: "include",
      });

      if (response.ok) {
        setMessage("Left group successfully!");
        fetchGroups();
        fetchMyGroups();
      } else {
        const data = await response.json();
        setMessage(data.error || "Failed to leave group");
      }
    } catch (error) {
      setMessage("Error leaving group");
    }
  };

  const handleAutoGenerate = async () => {
    if (!window.confirm("This will auto-generate study groups based on student preferences. Continue?")) {
      return;
    }

    try {
      const response = await fetch(`${backendUrl}/api/groups/auto-generate/${courseId}`, {
        method: "POST",
        credentials: "include",
      });

      if (response.ok) {
        const data = await response.json();
        setMessage(data.message);
        fetchGroups();
      } else {
        const data = await response.json();
        setMessage(data.error || "Failed to auto-generate groups");
      }
    } catch (error) {
      setMessage("Error auto-generating groups");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-900 text-white">
        <p>Loading study groups...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white p-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold">Study Groups</h1>
          <div className="flex gap-2">
            <button
              onClick={handleAutoGenerate}
              className="bg-purple-600 hover:bg-purple-700 px-4 py-2 rounded-lg transition"
            >
              Auto-Generate Groups
            </button>
            <button
              onClick={() => setShowCreateModal(true)}
              className="bg-indigo-600 hover:bg-indigo-700 px-4 py-2 rounded-lg transition"
            >
              Create Group
            </button>
            <button
              onClick={() => navigate("/dashboard")}
              className="bg-gray-700 hover:bg-gray-600 px-4 py-2 rounded-lg transition"
            >
              Back
            </button>
          </div>
        </div>

        {message && (
          <div className={`mb-4 p-4 rounded-lg ${message.includes("success") || message.includes("Created") ? "bg-green-600" : "bg-red-600"}`}>
            {message}
          </div>
        )}

        {/* My Groups */}
        {myGroups.length > 0 && (
          <div className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">My Groups</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {myGroups.map((group) => (
                <div key={group.id} className="bg-green-900 bg-opacity-30 border-2 border-green-600 p-6 rounded-lg">
                  <h3 className="text-xl font-bold mb-2">{group.name}</h3>
                  <p className="text-gray-300 mb-4">{group.description}</p>
                  <div className="flex justify-between items-center mb-4">
                    <span className="text-sm">
                      {group.current_size}/{group.max_size} members
                    </span>
                    {group.is_auto_generated && (
                      <span className="bg-purple-600 px-2 py-1 rounded text-xs">Auto-generated</span>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => navigate(`/group/${group.id}`)}
                      className="flex-1 bg-indigo-600 hover:bg-indigo-700 px-4 py-2 rounded-lg transition"
                    >
                      View Group
                    </button>
                    <button
                      onClick={() => handleLeaveGroup(group.id)}
                      className="bg-red-600 hover:bg-red-700 px-4 py-2 rounded-lg transition"
                    >
                      Leave
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Suggested Groups */}
        {suggestedGroups.length > 0 && (
          <div className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">Suggested for You</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {suggestedGroups.slice(0, 4).map(({ group, match_score }) => (
                <div key={group.id} className="bg-indigo-900 bg-opacity-30 border-2 border-indigo-500 p-6 rounded-lg">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="text-xl font-bold">{group.name}</h3>
                    <span className="bg-indigo-600 px-2 py-1 rounded text-xs">
                      {match_score > 0 ? `${match_score}% match` : "New"}
                    </span>
                  </div>
                  <p className="text-gray-300 mb-4">{group.description}</p>
                  <div className="mb-4">
                    <span className="text-sm">
                      {group.current_size}/{group.max_size} members
                    </span>
                  </div>
                  <button
                    onClick={() => handleJoinGroup(group.id)}
                    disabled={group.current_size >= group.max_size}
                    className="w-full bg-green-600 hover:bg-green-700 disabled:bg-gray-600 px-4 py-2 rounded-lg transition"
                  >
                    {group.current_size >= group.max_size ? "Full" : "Join Group"}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* All Groups */}
        <div>
          <h2 className="text-2xl font-semibold mb-4">All Groups</h2>
          {groups.length === 0 ? (
            <div className="bg-gray-800 p-8 rounded-lg text-center">
              <p className="text-gray-400 mb-4">No study groups yet. Be the first to create one!</p>
              <button
                onClick={() => setShowCreateModal(true)}
                className="bg-indigo-600 hover:bg-indigo-700 px-6 py-2 rounded-lg transition"
              >
                Create First Group
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {groups.map((group) => {
                const isMember = myGroups.some((g) => g.id === group.id);
                return (
                  <div key={group.id} className="bg-gray-800 p-6 rounded-lg">
                    <h3 className="text-xl font-bold mb-2">{group.name}</h3>
                    <p className="text-gray-300 mb-4 text-sm">{group.description}</p>
                    <div className="flex justify-between items-center mb-4">
                      <span className="text-sm">
                        {group.current_size}/{group.max_size} members
                      </span>
                      {group.is_auto_generated && (
                        <span className="bg-purple-600 px-2 py-1 rounded text-xs">Auto</span>
                      )}
                    </div>
                    {isMember ? (
                      <button
                        onClick={() => navigate(`/group/${group.id}`)}
                        className="w-full bg-indigo-600 hover:bg-indigo-700 px-4 py-2 rounded-lg transition"
                      >
                        View Group
                      </button>
                    ) : (
                      <button
                        onClick={() => handleJoinGroup(group.id)}
                        disabled={group.current_size >= group.max_size}
                        className="w-full bg-green-600 hover:bg-green-700 disabled:bg-gray-600 px-4 py-2 rounded-lg transition"
                      >
                        {group.current_size >= group.max_size ? "Full" : "Join"}
                      </button>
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
            <div className="bg-gray-800 p-8 rounded-lg max-w-md w-full">
              <h2 className="text-2xl font-bold mb-4">Create Study Group</h2>
              <div className="space-y-4">
                <div>
                  <label className="block mb-2">Group Name</label>
                  <input
                    type="text"
                    value={newGroupName}
                    onChange={(e) => setNewGroupName(e.target.value)}
                    className="w-full bg-gray-700 text-white px-4 py-2 rounded-lg"
                    placeholder="e.g., CS222 Study Squad"
                  />
                </div>
                <div>
                  <label className="block mb-2">Description (Optional)</label>
                  <textarea
                    value={newGroupDescription}
                    onChange={(e) => setNewGroupDescription(e.target.value)}
                    className="w-full bg-gray-700 text-white px-4 py-2 rounded-lg"
                    rows={3}
                    placeholder="What will this group focus on?"
                  />
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={handleCreateGroup}
                    className="flex-1 bg-indigo-600 hover:bg-indigo-700 px-4 py-2 rounded-lg transition"
                  >
                    Create
                  </button>
                  <button
                    onClick={() => setShowCreateModal(false)}
                    className="flex-1 bg-gray-600 hover:bg-gray-700 px-4 py-2 rounded-lg transition"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default StudyGroups;

