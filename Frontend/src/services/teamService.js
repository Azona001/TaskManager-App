import api from "./api";

// Sends a GET request to /api/teams
// Returns all teams the logged in user belongs to
export const getTeams = async () => {
  const response = await api.get("/teams");
  return response.data;
};

// Sends a GET request to /api/teams/:id
// Returns a single team with all its members
export const getTeam = async (id) => {
  const response = await api.get(`/teams/${id}`);
  return response.data;
};

// Sends a POST request to /api/teams with the team data
// Returns the newly created team
export const createTeam = async (teamData) => {
  const response = await api.post("/teams", teamData);
  return response.data;
};

// Sends a POST request to /api/teams/:id/members
// Adds a user to the team
export const addTeamMember = async (teamId, memberData) => {
  const response = await api.post(`/teams/${teamId}/members`, memberData);
  return response.data;
};

// Sends a DELETE request to /api/teams/:id/members/:userId
// Removes a user from the team
export const removeTeamMember = async (teamId, userId) => {
  const response = await api.delete(`/teams/${teamId}/members/${userId}`);
  return response.data;
};

// Sends a DELETE request to /api/teams/:id
// Deletes the team entirely
export const deleteTeam = async (id) => {
  const response = await api.delete(`/teams/${id}`);
  return response.data;
};
