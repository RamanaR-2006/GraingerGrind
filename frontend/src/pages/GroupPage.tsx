import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";

interface Member {
  id: number;
  email: string;
}

interface UserPreferences {
  study_style: string | null;
  group_size_pref: string | null;
  study_time_pref: string | null;
  availability_json: string | null;
  user_email: string;
}

interface Group {
  id: number;
  name: string;
  description: string;
  max_size: number;
  current_size: number;
  members: Member[];
  course_id: number;
}

interface Vote {
  id: number;
  user_id: number;
  user_email: string;
  vote_type: string;
}

interface ScheduleProposal {
  id: number;
  title: string;
  description: string;
  proposed_date: string;
  duration_minutes: number;
  location: string;
  location_type: string;
  is_finalized: boolean;
  proposer_email: string;
  votes: Vote[];
  vote_count: number;
}

function GroupPage() {
  const { groupId } = useParams();
  const navigate = useNavigate();
  const backendUrl = process.env.REACT_APP_BACKEND_URL || "http://127.0.0.1:5000";

  const [group, setGroup] = useState<Group | null>(null);
  const [proposals, setProposals] = useState<ScheduleProposal[]>([]);
  const [finalizedSchedules, setFinalizedSchedules] = useState<ScheduleProposal[]>([]);
  const [loading, setLoading] = useState(true);
  const [showProposeModal, setShowProposeModal] = useState(false);
  const [showPreferencesModal, setShowPreferencesModal] = useState(false);
  const [selectedMemberPreferences, setSelectedMemberPreferences] = useState<UserPreferences | null>(null);
  const [message, setMessage] = useState("");

  const [newProposal, setNewProposal] = useState({
    title: "",
    description: "",
    proposed_date: "",
    duration_minutes: 60,
    location: "",
    location_type: "in_person",
  });

  useEffect(() => {
    fetchGroup();
    fetchProposals();
    fetchFinalizedSchedules();
  }, [groupId]);

  const fetchGroup = async () => {
    try {
      const response = await fetch(`${backendUrl}/api/groups/${groupId}`, {
        credentials: "include",
      });

      if (response.ok) {
        const data = await response.json();
        setGroup(data);
      }
    } catch (error) {
      console.error("Failed to fetch group");
    } finally {
      setLoading(false);
    }
  };

  const fetchProposals = async () => {
    try {
      const response = await fetch(`${backendUrl}/api/schedule/group/${groupId}/proposals`, {
        credentials: "include",
      });

      if (response.ok) {
        const data = await response.json();
        setProposals(data.proposals);
      }
    } catch (error) {
      console.error("Failed to fetch proposals");
    }
  };

  const fetchFinalizedSchedules = async () => {
    try {
      const response = await fetch(`${backendUrl}/api/schedule/group/${groupId}/finalized`, {
        credentials: "include",
      });

      if (response.ok) {
        const data = await response.json();
        setFinalizedSchedules(data.schedules);
      }
    } catch (error) {
      console.error("Failed to fetch finalized schedules");
    }
  };

  const handleProposeSchedule = async () => {
    if (!newProposal.title || !newProposal.proposed_date) {
      setMessage("Title and date are required");
      return;
    }

    try {
      const response = await fetch(`${backendUrl}/api/schedule/propose`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          group_id: parseInt(groupId || "0"),
          ...newProposal,
        }),
      });

      if (response.ok) {
        setMessage("Schedule proposed successfully!");
        setShowProposeModal(false);
        setNewProposal({
          title: "",
          description: "",
          proposed_date: "",
          duration_minutes: 60,
          location: "",
          location_type: "in_person",
        });
        fetchProposals();
      } else {
        const data = await response.json();
        setMessage(data.error || "Failed to propose schedule");
      }
    } catch (error) {
      setMessage("Error proposing schedule");
    }
  };

  const handleVote = async (proposalId: number, voteType: string) => {
    try {
      const response = await fetch(`${backendUrl}/api/schedule/proposal/${proposalId}/vote`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ vote_type: voteType }),
      });

      if (response.ok) {
        setMessage("Vote recorded!");
        fetchProposals();
      } else {
        const data = await response.json();
        setMessage(data.error || "Failed to vote");
      }
    } catch (error) {
      setMessage("Error voting");
    }
  };

  const handleFinalize = async (proposalId: number) => {
    try {
      const response = await fetch(`${backendUrl}/api/schedule/proposal/${proposalId}/finalize`, {
        method: "POST",
        credentials: "include",
      });

      if (response.ok) {
        setMessage("Schedule finalized!");
        fetchProposals();
        fetchFinalizedSchedules();
      } else {
        const data = await response.json();
        setMessage(data.error || "Failed to finalize");
      }
    } catch (error) {
      setMessage("Error finalizing");
    }
  };

  const handleViewPreferences = async (memberId: number) => {
    try {
      const response = await fetch(`${backendUrl}/api/preferences/user/${memberId}`, {
        credentials: "include",
      });

      if (response.ok) {
        const data = await response.json();
        setSelectedMemberPreferences(data);
        setShowPreferencesModal(true);
      } else {
        setMessage("Unable to load member preferences");
      }
    } catch (error) {
      setMessage("Error loading preferences");
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-900 text-white">
        <p>Loading group...</p>
      </div>
    );
  }

  if (!group) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-900 text-white">
        <p>Group not found</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white p-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold">{group.name}</h1>
            <p className="text-gray-400">{group.description}</p>
          </div>
          <button
            onClick={() => navigate(`/study-groups/${group.course_id}`)}
            className="bg-gray-700 hover:bg-gray-600 px-4 py-2 rounded-lg transition"
          >
            Back to Groups
          </button>
        </div>

        {message && (
          <div
            className={`mb-4 p-4 rounded-lg ${
              message.includes("success") || message.includes("recorded") || message.includes("finalized")
                ? "bg-green-600"
                : "bg-red-600"
            }`}
          >
            {message}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {/* Members */}
          <div className="bg-gray-800 p-6 rounded-lg">
            <h2 className="text-xl font-bold mb-4">
              Members ({group.current_size}/{group.max_size})
            </h2>
            <div className="space-y-2">
              {group.members.map((member) => (
                <div
                  key={member.id}
                  onClick={() => handleViewPreferences(member.id)}
                  className="bg-gray-700 p-3 rounded-lg text-sm cursor-pointer hover:bg-gray-600 transition"
                  title="Click to view preferences"
                >
                  {member.email}
                </div>
              ))}
            </div>
          </div>

          {/* Finalized Schedules */}
          <div className="lg:col-span-2 bg-gray-800 p-6 rounded-lg">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold">Upcoming Meetings</h2>
              <button
                onClick={() => setShowProposeModal(true)}
                className="bg-indigo-600 hover:bg-indigo-700 px-4 py-2 rounded-lg transition text-sm"
              >
                Propose Time
              </button>
            </div>
            {finalizedSchedules.length === 0 ? (
              <p className="text-gray-400">No finalized meetings yet</p>
            ) : (
              <div className="space-y-4">
                {finalizedSchedules.map((schedule) => (
                  <div key={schedule.id} className="bg-green-900 bg-opacity-30 border-2 border-green-600 p-4 rounded-lg">
                    <h3 className="text-lg font-bold mb-2">{schedule.title}</h3>
                    <p className="text-sm text-gray-300 mb-2">{schedule.description}</p>
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      <div>
                        <span className="text-gray-400">Date:</span> {formatDate(schedule.proposed_date)}
                      </div>
                      <div>
                        <span className="text-gray-400">Duration:</span> {schedule.duration_minutes} min
                      </div>
                      <div>
                        <span className="text-gray-400">Location:</span> {schedule.location || "TBD"}
                      </div>
                      <div>
                        <span className="text-gray-400">Type:</span>{" "}
                        {schedule.location_type === "online" ? "🌐 Online" : "📍 In-person"}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Proposed Schedules */}
        <div className="bg-gray-800 p-6 rounded-lg">
          <h2 className="text-2xl font-bold mb-4">Schedule Proposals</h2>
          {proposals.length === 0 ? (
            <p className="text-gray-400">
              No proposals yet. Click "Propose Time" to suggest a meeting time!
            </p>
          ) : (
            <div className="space-y-4">
              {proposals.map((proposal) => {
                const yesVotes = proposal.votes.filter((v) => v.vote_type === "yes").length;
                const noVotes = proposal.votes.filter((v) => v.vote_type === "no").length;
                const maybeVotes = proposal.votes.filter((v) => v.vote_type === "maybe").length;

                return (
                  <div key={proposal.id} className="bg-gray-700 p-6 rounded-lg">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h3 className="text-xl font-bold">{proposal.title}</h3>
                        <p className="text-sm text-gray-400">Proposed by {proposal.proposer_email}</p>
                      </div>
                      {proposal.is_finalized && (
                        <span className="bg-green-600 px-3 py-1 rounded text-sm">Finalized</span>
                      )}
                    </div>
                    <p className="text-gray-300 mb-4">{proposal.description}</p>
                    <div className="grid grid-cols-2 gap-4 mb-4 text-sm">
                      <div>
                        <span className="text-gray-400">Date:</span> {formatDate(proposal.proposed_date)}
                      </div>
                      <div>
                        <span className="text-gray-400">Duration:</span> {proposal.duration_minutes} min
                      </div>
                      <div>
                        <span className="text-gray-400">Location:</span> {proposal.location || "TBD"}
                      </div>
                      <div>
                        <span className="text-gray-400">Type:</span>{" "}
                        {proposal.location_type === "online" ? "🌐 Online" : "📍 In-person"}
                      </div>
                    </div>

                    {/* Votes */}
                    <div className="mb-4">
                      <div className="flex gap-4 text-sm mb-2">
                        <span className="text-green-400">👍 Yes: {yesVotes}</span>
                        <span className="text-yellow-400">🤔 Maybe: {maybeVotes}</span>
                        <span className="text-red-400">👎 No: {noVotes}</span>
                      </div>
                    </div>

                    {!proposal.is_finalized && (
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleVote(proposal.id, "yes")}
                          className="flex-1 bg-green-600 hover:bg-green-700 px-4 py-2 rounded-lg transition"
                        >
                          Yes
                        </button>
                        <button
                          onClick={() => handleVote(proposal.id, "maybe")}
                          className="flex-1 bg-yellow-600 hover:bg-yellow-700 px-4 py-2 rounded-lg transition"
                        >
                          Maybe
                        </button>
                        <button
                          onClick={() => handleVote(proposal.id, "no")}
                          className="flex-1 bg-red-600 hover:bg-red-700 px-4 py-2 rounded-lg transition"
                        >
                          No
                        </button>
                        <button
                          onClick={() => handleFinalize(proposal.id)}
                          className="bg-indigo-600 hover:bg-indigo-700 px-6 py-2 rounded-lg transition"
                        >
                          Finalize
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Propose Schedule Modal */}
        {showProposeModal && (
          <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50">
            <div className="bg-gray-800 p-8 rounded-lg max-w-md w-full">
              <h2 className="text-2xl font-bold mb-4">Propose Meeting Time</h2>
              <div className="space-y-4">
                <div>
                  <label className="block mb-2">Title</label>
                  <input
                    type="text"
                    value={newProposal.title}
                    onChange={(e) => setNewProposal({ ...newProposal, title: e.target.value })}
                    className="w-full bg-gray-700 text-white px-4 py-2 rounded-lg"
                    placeholder="e.g., Midterm Study Session"
                  />
                </div>
                <div>
                  <label className="block mb-2">Description</label>
                  <textarea
                    value={newProposal.description}
                    onChange={(e) => setNewProposal({ ...newProposal, description: e.target.value })}
                    className="w-full bg-gray-700 text-white px-4 py-2 rounded-lg"
                    rows={2}
                  />
                </div>
                <div>
                  <label className="block mb-2">Date & Time</label>
                  <input
                    type="datetime-local"
                    value={newProposal.proposed_date}
                    onChange={(e) => setNewProposal({ ...newProposal, proposed_date: e.target.value })}
                    className="w-full bg-gray-700 text-white px-4 py-2 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block mb-2">Duration (minutes)</label>
                  <input
                    type="number"
                    value={newProposal.duration_minutes}
                    onChange={(e) =>
                      setNewProposal({ ...newProposal, duration_minutes: parseInt(e.target.value) })
                    }
                    className="w-full bg-gray-700 text-white px-4 py-2 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block mb-2">Location Type</label>
                  <select
                    value={newProposal.location_type}
                    onChange={(e) => setNewProposal({ ...newProposal, location_type: e.target.value })}
                    className="w-full bg-gray-700 text-white px-4 py-2 rounded-lg"
                  >
                    <option value="in_person">In-person</option>
                    <option value="online">Online</option>
                  </select>
                </div>
                <div>
                  <label className="block mb-2">
                    {newProposal.location_type === "online" ? "Meeting Link" : "Room/Location"}
                  </label>
                  <input
                    type="text"
                    value={newProposal.location}
                    onChange={(e) => setNewProposal({ ...newProposal, location: e.target.value })}
                    className="w-full bg-gray-700 text-white px-4 py-2 rounded-lg"
                    placeholder={
                      newProposal.location_type === "online"
                        ? "e.g., https://zoom.us/..."
                        : "e.g., Grainger Library Room 301"
                    }
                  />
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={handleProposeSchedule}
                    className="flex-1 bg-indigo-600 hover:bg-indigo-700 px-4 py-2 rounded-lg transition"
                  >
                    Propose
                  </button>
                  <button
                    onClick={() => setShowProposeModal(false)}
                    className="flex-1 bg-gray-600 hover:bg-gray-700 px-4 py-2 rounded-lg transition"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Member Preferences Modal */}
        {showPreferencesModal && selectedMemberPreferences && (
          <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50">
            <div className="bg-gray-800 p-8 rounded-lg max-w-md w-full">
              <h2 className="text-2xl font-bold mb-4">Member Preferences</h2>
              <div className="mb-4">
                <p className="text-indigo-400 font-semibold">{selectedMemberPreferences.user_email}</p>
              </div>
              <div className="space-y-4">
                <div className="bg-gray-700 p-4 rounded-lg">
                  <h3 className="font-semibold mb-2 text-indigo-300">Study Style</h3>
                  <p className="text-gray-300">
                    {selectedMemberPreferences.study_style ? (
                      <span className="capitalize">{selectedMemberPreferences.study_style.replace('_', ' ')}</span>
                    ) : (
                      <span className="text-gray-500">Not set</span>
                    )}
                  </p>
                </div>
                <div className="bg-gray-700 p-4 rounded-lg">
                  <h3 className="font-semibold mb-2 text-indigo-300">Group Size Preference</h3>
                  <p className="text-gray-300">
                    {selectedMemberPreferences.group_size_pref ? (
                      <span className="capitalize">{selectedMemberPreferences.group_size_pref}</span>
                    ) : (
                      <span className="text-gray-500">Not set</span>
                    )}
                  </p>
                </div>
                <div className="bg-gray-700 p-4 rounded-lg">
                  <h3 className="font-semibold mb-2 text-indigo-300">Preferred Study Time</h3>
                  <p className="text-gray-300">
                    {selectedMemberPreferences.study_time_pref ? (
                      <span className="capitalize">{selectedMemberPreferences.study_time_pref}</span>
                    ) : (
                      <span className="text-gray-500">Not set</span>
                    )}
                  </p>
                </div>
                {selectedMemberPreferences.availability_json && (
                  <div className="bg-gray-700 p-4 rounded-lg">
                    <h3 className="font-semibold mb-2 text-indigo-300">Availability</h3>
                    <p className="text-gray-300 text-sm">
                      {selectedMemberPreferences.availability_json}
                    </p>
                  </div>
                )}
              </div>
              <div className="mt-6">
                <button
                  onClick={() => {
                    setShowPreferencesModal(false);
                    setSelectedMemberPreferences(null);
                  }}
                  className="w-full bg-gray-600 hover:bg-gray-700 px-4 py-2 rounded-lg transition"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default GroupPage;


