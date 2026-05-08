import api from "./api";

//sends GET request to /api/projects
//returns all projects belonging to the logged in user
export const getProjects = async () => {
  const response = await api.get("/projects");
  return response.data;
};

export const getProject = async (id) => {
  const response = await api.get(`/projects/${id}`);
  return response.data;
};

//sends a POST request to /api/projects with the project data
//returns the newly created project
export const createProject = async (projectData) => {
  const response = await api.post("/projects", projectData);
  return response.data;
};

//sends a PUT request to /api/projects/:id with the updated fields
//return updated project
export const updateProject = async (id, projectData) => {
  const response = await api.put(`/projects/${id}`, projectData);
  return response.data;
};

//sends a DELETE request to /api/projects/:id
//returns a success message
export const deleteProject = async (id) => {
  const response = await api.delete(`/projects/${id}`);
  return response.data;
};
