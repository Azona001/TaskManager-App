import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  getProjects,
  createProject,
  deleteProject,
} from "../services/projectService";
import useAuth from "../hooks/useAuth";

const Dashboard = () => {
  const navigate = useNavigate();
  const { user, logoutUser } = useAuth();

  //projects hold the list of projects fetched from the backend
  const [projects, setProjects] = useState([]);

  //loading tracks whether we're fetching projects
  const [loading, setLoading] = useState(true);

  //error holds any error message from the backend
  const [error, setError] = useState(null);

  //contols whethe the create project modal is visible
  const [showModal, setShowModal] = useState(false);

  //holds the form data for creating a new project
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    priority: "medium",
    start_date: "",
    end_date: "",
  });

  //formLoading tracks whether the create project request is in progress
  const [formLoading, setFormLoading] = useState(false);
  const [formError, setFormError] = useState(null);

  //fetch projects when the component first mounts
  useEffect(() => {
    const fetchProjects = async () => {
      try {
        setLoading(true);
        const data = await getProjects();
        setProjects(data.projects);
        // eslint-disable-next-line no-unused-vars
      } catch (error) {
        setError("Failed to load projects");
      } finally {
        setLoading(false);
      }
    };
    fetchProjects();
  }, []); //empty array means this only runs once on mount

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleCreateProject = async (e) => {
    e.preventDefault();
    setFormLoading(true);
    setFormError(null);

    try {
      const data = await createProject(formData);

      // Add the new project to the top of the list
      // without needing to refetch all projects from the backend
      setProjects([data.project, ...projects]);

      //Reset the form and close the modal
      setFormData({
        name: "",
        description: "",
        priority: "medium",
        start_date: "",
        end_date: "",
      });
      setShowModal(false);
    } catch (error) {
      setFormError(error.response?.data?.message || "Failed to create project");
    } finally {
      setFormLoading(false);
    }
  };

  const handleDeleteProject = async (e, projectId) => {
    // Stop the click from bubbling up to the project card
    // which would navigate to the project page
    e.stopPropagation();

    if (!window.confirm("Are you sure you want to delete this project?"))
      return;

    try {
      await deleteProject(projectId);
      //remove the deleted project from state without refetching
      setProjects(projects.filter((p) => p.id !== projectId));
      // eslint-disable-next-line no-unused-vars
    } catch (error) {
      alert("Failed to delete project");
    }
  };

  // Helper function that returns a color based on the project's priority
  const getPriorityColor = (priority) => {
    const colors = {
      low: "bg-green-100 text-green-700",
      medium: "bg-yellow-100 text-yellow-700",
      high: "bg-red-100 text-red-700",
    };
    // If priority doesn't match any key, default to gray
    return colors[priority] || "bg-gray-100 text-gray-700";
  };

  // Helper function that returns a color based on the project's status
  const getStatusColor = (status) => {
    const colors = {
      active: "bg-blue-100 text-blue-700",
      completed: "bg-green-100 text-green-700",
      archived: "bg-gray-100 text-gray-700",
      on_hold: "bg-orange-100 text-orange-700",
    };
    return colors[status] || "bg-gray-100 text-gray-700";
  };

  return (
    <div className="min-h-screen bg-gray-100">
      {/* ── Navbar ────────────────────────────────────────────── */}
      <nav className="bg-white shadow-sm px-6 py-4 flex items-center justify-between">
        <h1 className="text-xl font-bold text-blue-600">TaskManager</h1>
        <div className="flex items-center gap-4">
          {/* Display the logged in user's username */}
          <span className="text-sm text-gray-600">
            Hello,{" "}
            <span className="font-medium capitalize">{user?.username}</span>
          </span>

          <button
            onClick={() => navigate("/my-tasks")}
            className="text-sm text-gray-500 hover:text-blue-500 transition-colors"
          >
            My Tasks
          </button>
          <button
            onClick={() => navigate("/teams")}
            className="text-sm text-gray-500 hover:text-blue-500 transition-colors"
          >
            Teams
          </button>

          <button
            onClick={() => navigate("/profile")}
            className="text-sm text-gray-500 hover:text-blue-500 transition-colors"
          >
            Profile
          </button>

          <button
            onClick={logoutUser}
            className="text-sm text-gray-500 hover:text-red-500 transition-colors"
          >
            Logout
          </button>
        </div>
      </nav>

      {/* ── Main Content ──────────────────────────────────────── */}
      <main className="max-w-6xl mx-auto px-6 py-8">
        {/* Header row with title and create button */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-800">My Projects</h2>
            <p className="text-gray-500 text-sm mt-1">
              {/* Show how many projects the user has */}
              {projects.length} {projects.length === 1 ? "project" : "projects"}
            </p>
          </div>
          <button
            onClick={() => setShowModal(true)}
            className="bg-blue-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-blue-700 transition-colors"
          >
            + New Project
          </button>
        </div>

        {/* ── Project List ────────────────────────────────────── */}
        {loading ? (
          // Show a loading message while fetching projects
          <div className="text-center py-20 text-gray-400">
            Loading projects...
          </div>
        ) : error ? (
          // Show an error message if fetching failed
          <div className="text-center py-20 text-red-500">{error}</div>
        ) : projects.length === 0 ? (
          // Show an empty state if the user has no projects
          <div className="text-center py-20">
            <p className="text-gray-400 text-lg">No projects yet</p>
            <p className="text-gray-400 text-sm mt-1">
              Create your first project to get started
            </p>
          </div>
        ) : (
          // Render the grid of project cards
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {projects.map((project) => (
              <div
                key={project.id}
                // Clicking the card navigates to the project page
                onClick={() => navigate(`/projects/${project.id}`)}
                className="bg-white rounded-lg shadow-sm p-5 cursor-pointer hover:shadow-md transition-shadow"
              >
                {/* Project name and delete button */}
                <div className="flex items-start justify-between mb-3">
                  <h3 className="font-semibold text-gray-800 text-lg leading-tight">
                    {project.name}
                  </h3>
                  <button
                    onClick={(e) => handleDeleteProject(e, project.id)}
                    className="text-gray-300 hover:text-red-500 transition-colors ml-2 text-lg"
                  >
                    ×
                  </button>
                </div>

                {/* Project description */}
                {project.description && (
                  <p className="text-gray-500 text-sm mb-3 line-clamp-2">
                    {project.description}
                  </p>
                )}

                {/* Status and priority badges */}
                <div className="flex items-center gap-2 mb-3">
                  <span
                    className={`text-xs px-2 py-1 rounded-full font-medium ${getStatusColor(project.status)}`}
                  >
                    {project.status}
                  </span>
                  <span
                    className={`text-xs px-2 py-1 rounded-full font-medium ${getPriorityColor(project.priority)}`}
                  >
                    {project.priority}
                  </span>
                </div>

                {/* Task count */}
                <p className="text-xs text-gray-400">
                  {project.tasks?.length || 0}{" "}
                  {project.tasks?.length === 1 ? "task" : "tasks"}
                </p>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* ── Create Project Modal ──────────────────────────────── */}
      {showModal && (
        // Dark overlay behind the modal
        // Clicking the overlay closes the modal
        <div
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
          onClick={() => setShowModal(false)}
        >
          <div
            // Stop clicks inside the modal from closing it
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-lg shadow-xl p-6 w-full max-w-md mx-4"
          >
            <h2 className="text-xl font-bold text-gray-800 mb-4">
              Create New Project
            </h2>

            {formError && (
              <div className="bg-red-50 text-red-600 p-3 rounded-md mb-4 text-sm">
                {formError}
              </div>
            )}

            <form onSubmit={handleCreateProject} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Project Name
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter project name"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Description
                </label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  rows={3}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                  placeholder="Describe your project (optional)"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Priority
                </label>
                <select
                  name="priority"
                  value={formData.priority}
                  onChange={handleChange}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Start Date
                  </label>
                  <input
                    type="date"
                    name="start_date"
                    value={formData.start_date}
                    onChange={handleChange}
                    className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    End Date
                  </label>
                  <input
                    type="date"
                    name="end_date"
                    value={formData.end_date}
                    onChange={handleChange}
                    className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 border border-gray-300 text-gray-700 py-2 rounded-md text-sm font-medium hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={formLoading}
                  className="flex-1 bg-blue-600 text-white py-2 rounded-md text-sm font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  {formLoading ? "Creating..." : "Create Project"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
