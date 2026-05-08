import api from "./api";

// Sends a POST request to /api/projects/:projectId/tasks
// Tasks are created under a project, which is why the project id is in the URL
export const createTask = async (projectId, taskData) => {
  const response = await api.post(`/projects/${projectId}/tasks`, taskData);
  return response.data;
};

// Sends a GET request to /api/tasks/:id
// Returns a single task with its assignee and creator details
export const getTask = async (id) => {
  const response = await api.get(`/tasks/${id}`);
  return response.data;
};

// Sends a PUT request to /api/tasks/:id with the updated fields
// Returns the updated task
export const updateTask = async (id, taskData) => {
  const response = await api.put(`/tasks/${id}`, taskData);
  return response.data;
};

// Sends a DELETE request to /api/tasks/:id
// Returns a success message
export const deleteTask = async (id) => {
  const response = await api.delete(`/tasks/${id}`);
  return response.data;
};

// Sends a GET request to /api/tasks/my-tasks
// Returns all tasks assigned to the logged in user across all projects
export const getMyTasks = async () => {
  const response = await api.get("/tasks/my-tasks");
  return response.data;
};
