import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  getTeams,
  createTeam,
  deleteTeam,
  addTeamMember,
  removeTeamMember,
  getTeam,
} from "../services/teamService";
import useAuth from "../hooks/useAuth";

const TeamsPage = () => {
  const navigate = useNavigate();
  const { user, logoutUser } = useAuth();

  // teams holds all teams the logged in user belongs to
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // selectedTeam holds the team currently being viewed in the detail panel
  const [selectedTeam, setSelectedTeam] = useState(null);
  const [teamLoading, setTeamLoading] = useState(false);

  // controls whether the create team modal is visible
  const [showCreateModal, setShowCreateModal] = useState(false);

  // controls whether the add member modal is visible
  const [showAddMemberModal, setShowAddMemberModal] = useState(false);

  const [teamForm, setTeamForm] = useState({
    name: "",
    description: "",
  });

  // memberForm holds the data for adding a new member
  const [memberForm, setMemberForm] = useState({
    userId: "",
    role: "member",
  });

  const [formLoading, setFormLoading] = useState(false);
  const [formError, setFormError] = useState(null);

  useEffect(() => {
    const fetchTeams = async () => {
      try {
        setLoading(true);
        const data = await getTeams();
        setTeams(data.teams);
      } catch {
        setError("Failed to load teams");
      } finally {
        setLoading(false);
      }
    };
    fetchTeams();
  }, []);

  // Fetches the full details of a team including all its members
  const handleSelectTeam = async (teamId) => {
    try {
      setTeamLoading(true);
      const data = await getTeam(teamId);
      setSelectedTeam(data.team);
    } catch {
      alert("Failed to load team details");
    } finally {
      setTeamLoading(false);
    }
  };

  const handleCreateTeam = async (e) => {
    e.preventDefault();
    setFormLoading(true);
    setFormError(null);

    try {
      const data = await createTeam(teamForm);
      // Add the new team to the top of the list
      setTeams([data.team, ...teams]);
      setTeamForm({ name: "", description: "" });
      setShowCreateModal(false);
    } catch (err) {
      setFormError(err.response?.data?.message || "Failed to create team");
    } finally {
      setFormLoading(false);
    }
  };

  const handleDeleteTeam = async (teamId) => {
    if (!window.confirm("Are you sure you want to delete this team?")) return;

    try {
      await deleteTeam(teamId);
      // Remove the deleted team from the list
      setTeams(teams.filter((t) => t.id !== teamId));
      // If the deleted team was selected, clear the detail panel
      if (selectedTeam?.id === teamId) setSelectedTeam(null);
    } catch {
      alert("Failed to delete team");
    }
  };

  const handleAddMember = async (e) => {
    e.preventDefault();
    setFormLoading(true);
    setFormError(null);

    try {
      const data = await addTeamMember(selectedTeam.id, memberForm);
      // Update the selected team with the new member list
      setSelectedTeam(data.team);
      setMemberForm({ userId: "", role: "member" });
      setShowAddMemberModal(false);
    } catch (err) {
      setFormError(err.response?.data?.message || "Failed to add member");
    } finally {
      setFormLoading(false);
    }
  };

  const handleRemoveMember = async (userId) => {
    if (!window.confirm("Remove this member from the team?")) return;

    try {
      await removeTeamMember(selectedTeam.id, userId);
      // Remove the member from the selected team's member list
      setSelectedTeam({
        ...selectedTeam,
        members: selectedTeam.members.filter((m) => m.id !== userId),
      });
    } catch {
      alert("Failed to remove member");
    }
  };

  return (
    <div className="min-h-screen bg-gray-100">
      {/* ── Navbar ──────────────────────────────────────────── */}
      <nav className="bg-white shadow-sm px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <h1
            onClick={() => navigate("/dashboard")}
            className="text-xl font-bold text-blue-600 cursor-pointer"
          >
            TaskManager
          </h1>
          <span className="text-gray-300">|</span>
          <span className="text-gray-600 font-medium">Teams</span>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-sm text-gray-600">
            Hello, <span className="font-medium">{user?.username}</span>
          </span>
          <button
            onClick={logoutUser}
            className="text-sm text-gray-500 hover:text-red-500 transition-colors"
          >
            Logout
          </button>
        </div>
      </nav>

      {/* ── Main Content ─────────────────────────────────────── */}
      <main className="max-w-6xl mx-auto px-6 py-8">
        <div className="flex gap-6">
          {/* ── Left Panel — Team List ───────────────────────── */}
          <div className="w-1/3">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-gray-800">My Teams</h2>
              <button
                onClick={() => setShowCreateModal(true)}
                className="bg-blue-600 text-white px-3 py-1.5 rounded-md text-sm font-medium hover:bg-blue-700 transition-colors"
              >
                + New Team
              </button>
            </div>

            {loading ? (
              <p className="text-gray-400 text-sm">Loading teams...</p>
            ) : error ? (
              <p className="text-red-500 text-sm">{error}</p>
            ) : teams.length === 0 ? (
              <div className="text-center py-10">
                <p className="text-gray-400 text-sm">No teams yet</p>
                <p className="text-gray-400 text-xs mt-1">
                  Create a team to get started
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                {teams.map((team) => (
                  <div
                    key={team.id}
                    onClick={() => handleSelectTeam(team.id)}
                    className={`bg-white rounded-lg p-4 cursor-pointer transition-shadow
                      ${
                        selectedTeam?.id === team.id
                          ? // Highlight the selected team
                            "ring-2 ring-blue-500 shadow-md"
                          : "hover:shadow-md"
                      }`}
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="font-semibold text-gray-800">
                          {team.name}
                        </h3>
                        {team.description && (
                          <p className="text-xs text-gray-400 mt-0.5 line-clamp-1">
                            {team.description}
                          </p>
                        )}
                        <p className="text-xs text-gray-400 mt-1">
                          {team.members?.length || 0} members
                        </p>
                      </div>
                      {/* Only the owner can delete the team */}
                      {team.owner_id === user?.id && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteTeam(team.id);
                          }}
                          className="text-gray-300 hover:text-red-500 transition-colors"
                        >
                          ×
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* ── Right Panel — Team Detail ────────────────────── */}
          <div className="flex-1">
            {teamLoading ? (
              <div className="bg-white rounded-lg shadow-sm p-6 text-center text-gray-400">
                Loading team details...
              </div>
            ) : selectedTeam ? (
              <div className="bg-white rounded-lg shadow-sm p-6">
                {/* Team header */}
                <div className="flex items-start justify-between mb-6">
                  <div>
                    <h2 className="text-xl font-bold text-gray-800">
                      {selectedTeam.name}
                    </h2>
                    {selectedTeam.description && (
                      <p className="text-gray-500 text-sm mt-1">
                        {selectedTeam.description}
                      </p>
                    )}
                    <p className="text-xs text-gray-400 mt-1">
                      Owned by{" "}
                      <span className="font-medium text-gray-600">
                        {selectedTeam.owner?.username}
                      </span>
                    </p>
                  </div>

                  {/* Only the owner can add members */}
                  {selectedTeam.owner_id === user?.id && (
                    <button
                      onClick={() => {
                        setFormError(null);
                        setMemberForm({ userId: "", role: "member" });
                        setShowAddMemberModal(true);
                      }}
                      className="bg-blue-600 text-white px-3 py-1.5 rounded-md text-sm font-medium hover:bg-blue-700 transition-colors"
                    >
                      + Add Member
                    </button>
                  )}
                </div>

                {/* Members list */}
                <h3 className="font-semibold text-gray-700 mb-3">
                  Members ({selectedTeam.members?.length || 0})
                </h3>

                <div className="space-y-2">
                  {selectedTeam.members?.map((member) => (
                    <div
                      key={member.id}
                      className="flex items-center justify-between p-3 bg-gray-50 rounded-md"
                    >
                      <div className="flex items-center gap-3">
                        {/* Avatar circle with first letter of username */}
                        <div className="w-8 h-8 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-sm font-bold">
                          {member.username[0].toUpperCase()}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-800">
                            {member.username}
                          </p>
                          <p className="text-xs text-gray-400">
                            {member.email}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        {/* Show the member's role within this team */}
                        <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">
                          {member.TeamMember?.role}
                        </span>

                        {/* Owner can remove any member except themselves */}
                        {selectedTeam.owner_id === user?.id &&
                          member.id !== user?.id && (
                            <button
                              onClick={() => handleRemoveMember(member.id)}
                              className="text-gray-300 hover:text-red-500 transition-colors text-sm"
                            >
                              Remove
                            </button>
                          )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              // Empty state when no team is selected
              <div className="bg-white rounded-lg shadow-sm p-6 text-center">
                <p className="text-gray-400">
                  Select a team to view its members
                </p>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* ── Create Team Modal ────────────────────────────────── */}
      {showCreateModal && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
          onClick={() => setShowCreateModal(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-lg shadow-xl p-6 w-full max-w-md mx-4"
          >
            <h2 className="text-xl font-bold text-gray-800 mb-4">
              Create New Team
            </h2>

            {formError && (
              <div className="bg-red-50 text-red-600 p-3 rounded-md mb-4 text-sm">
                {formError}
              </div>
            )}

            <form onSubmit={handleCreateTeam} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Team Name
                </label>
                <input
                  type="text"
                  value={teamForm.name}
                  onChange={(e) =>
                    setTeamForm({ ...teamForm, name: e.target.value })
                  }
                  required
                  className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter team name"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Description
                </label>
                <textarea
                  value={teamForm.description}
                  onChange={(e) =>
                    setTeamForm({ ...teamForm, description: e.target.value })
                  }
                  rows={3}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                  placeholder="Describe the team (optional)"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="flex-1 border border-gray-300 text-gray-700 py-2 rounded-md text-sm font-medium hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={formLoading}
                  className="flex-1 bg-blue-600 text-white py-2 rounded-md text-sm font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  {formLoading ? "Creating..." : "Create Team"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── Add Member Modal ─────────────────────────────────── */}
      {showAddMemberModal && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
          onClick={() => setShowAddMemberModal(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-lg shadow-xl p-6 w-full max-w-md mx-4"
          >
            <h2 className="text-xl font-bold text-gray-800 mb-4">
              Add Team Member
            </h2>

            {formError && (
              <div className="bg-red-50 text-red-600 p-3 rounded-md mb-4 text-sm">
                {formError}
              </div>
            )}

            <form onSubmit={handleAddMember} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  User ID
                </label>
                {/* In a real app this would be a user search input
                    For now we ask for the user's ID directly */}
                <input
                  type="number"
                  value={memberForm.userId}
                  onChange={(e) =>
                    setMemberForm({ ...memberForm, userId: e.target.value })
                  }
                  required
                  className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter the user's ID"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Role
                </label>
                <select
                  value={memberForm.role}
                  onChange={(e) =>
                    setMemberForm({ ...memberForm, role: e.target.value })
                  }
                  className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="member">Member</option>
                  <option value="manager">Manager</option>
                </select>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddMemberModal(false)}
                  className="flex-1 border border-gray-300 text-gray-700 py-2 rounded-md text-sm font-medium hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={formLoading}
                  className="flex-1 bg-blue-600 text-white py-2 rounded-md text-sm font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  {formLoading ? "Adding..." : "Add Member"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default TeamsPage;
