import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getProject } from "../services/projectService";
import { createTask, updateTask, deleteTask } from "../services/taskService";
import useAuth from "../hooks/useAuth";
import useSocket from "../hooks/useSocket";

const ProjectPage = () => {
  // useParams extracts the :id from the URL e.g. /projects/42 → { id: "42" }
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  // project holds the full project data including its tasks
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // controls whether the create task modal is visible
  const [showTaskModal, setShowTaskModal] = useState(false);

  // holds the task currently being edited — null means we're creating a new task
  const [editingTask, setEditingTask] = useState(null);

  const [taskForm, setTaskForm] = useState({
    title: "",
    description: "",
    priority: "medium",
    status: "todo",
    due_date: "",
    assigned_to: "",
  });

  const [taskLoading, setTaskLoading] = useState(false);
  const [taskError, setTaskError] = useState(null);

  // Get the ref instead of the socket directly
  const socketRef = useSocket(id);

  // Then in the useEffect, access .current to get the actual socket
  useEffect(() => {
    const socket = socketRef.current;

    if (!socket) return;

    // Define the handlers as named functions
    // so we can remove the exact same function reference in cleanup
    const handleTaskCreated = (newTask) => {
      setProject((prev) => {
        if (!prev) return prev;
        return { ...prev, tasks: [...prev.tasks, newTask] };
      });
    };

    const handleTaskUpdated = (updatedTask) => {
      setProject((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          tasks: prev.tasks.map((t) =>
            t.id === updatedTask.id ? updatedTask : t,
          ),
        };
      });
    };

    const handleTaskDeleted = ({ taskId }) => {
      setProject((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          tasks: prev.tasks.filter((t) => t.id !== parseInt(taskId)),
        };
      });
    };

    socket.on("task-created", handleTaskCreated);
    socket.on("task-updated", handleTaskUpdated);
    socket.on("task-deleted", handleTaskDeleted);

    return () => {
      // Remove the exact same function references we added above
      socket.off("task-created", handleTaskCreated);
      socket.off("task-updated", handleTaskUpdated);
      socket.off("task-deleted", handleTaskDeleted);
    };
  }, [socketRef, id]);

  // Fetch the project and its tasks when the component mounts
  useEffect(() => {
    const fetchProject = async () => {
      try {
        setLoading(true);
        const data = await getProject(id);
        setProject(data.project);
      } catch {
        setError("Failed to load project");
      } finally {
        setLoading(false);
      }
    };
    fetchProject();
  }, [id]); // re-fetch if the id in the URL changes

  const handleTaskFormChange = (e) => {
    setTaskForm({
      ...taskForm,
      [e.target.name]: e.target.value,
    });
  };

  // Opens the modal for creating a new task
  // Resets the form so we don't carry over data from a previous edit
  const openCreateModal = () => {
    setEditingTask(null);
    setTaskForm({
      title: "",
      description: "",
      priority: "medium",
      status: "todo",
      due_date: "",
      assigned_to: "",
    });
    setTaskError(null);
    setShowTaskModal(true);
  };

  // Opens the modal pre-filled with the task's existing data for editing
  const openEditModal = (task) => {
    setEditingTask(task);
    setTaskForm({
      title: task.title,
      description: task.description || "",
      priority: task.priority,
      status: task.status,
      // Format the date to YYYY-MM-DD for the date input
      due_date: task.due_date ? task.due_date.split("T")[0] : "",
      assigned_to: task.assigned_to || "",
    });
    setTaskError(null);
    setShowTaskModal(true);
  };

  const handleTaskSubmit = async (e) => {
    e.preventDefault();
    setTaskLoading(true);
    setTaskError(null);

    try {
      if (editingTask) {
        // If editingTask is set, we're updating an existing task
        // Convert assigned_to to null if it's empty
        const taskData = {
          ...taskForm,
          assigned_to:
            taskForm.assigned_to === "" ? null : taskForm.assigned_to,
        };

        const data = await updateTask(editingTask.id, taskData);

        // Replace the old task in the project's task list with the updated one
        setProject({
          ...project,
          tasks: project.tasks.map((t) =>
            t.id === editingTask.id ? data.task : t,
          ),
        });
      } else {
        // Otherwise we're creating a new task
        // Convert assigned_to to null if it's empty
        // so MySQL receives null instead of an empty string
        const taskData = {
          ...taskForm,
          assigned_to:
            taskForm.assigned_to === "" ? null : taskForm.assigned_to,
        };

        const data = await createTask(id, taskData);

        // Add the new task to the end of the task list
        setProject({
          ...project,
          tasks: [...project.tasks, data.task],
        });
      }

      setShowTaskModal(false);
    } catch (err) {
      setTaskError(err.response?.data?.message || "Failed to save task");
    } finally {
      setTaskLoading(false);
    }
  };

  const handleDeleteTask = async (taskId) => {
    if (!window.confirm("Are you sure you want to delete this task?")) return;

    try {
      await deleteTask(taskId);
      // Remove the deleted task from the project's task list
      setProject({
        ...project,
        tasks: project.tasks.filter((t) => t.id !== taskId),
      });
    } catch {
      alert("Failed to delete task");
    }
  };

  // Groups tasks by their status so we can render them in columns
  // Returns an object like { todo: [...], in_progress: [...], ... }
  const groupTasksByStatus = (tasks) => {
    return tasks.reduce((groups, task) => {
      const status = task.status;
      // If this status group doesn't exist yet, create it as an empty array
      if (!groups[status]) groups[status] = [];
      // Add the task to the correct group
      groups[status].push(task);
      return groups;
    }, {});
  };

  // The columns we want to display and their labels
  // We define these explicitly so the order is always consistent
  const columns = [
    { key: "todo", label: "To Do" },
    { key: "in_progress", label: "In Progress" },
    { key: "in_review", label: "In Review" },
    { key: "completed", label: "Completed" },
  ];

  const getPriorityColor = (priority) => {
    const colors = {
      low: "bg-green-100 text-green-700",
      medium: "bg-yellow-100 text-yellow-700",
      high: "bg-red-100 text-red-700",
      urgent: "bg-purple-100 text-purple-700",
    };
    return colors[priority] || "bg-gray-100 text-gray-700";
  };

  const overdue = "bg-red-100 text-red-700";

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <p className="text-gray-400">Loading project...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <p className="text-red-500">{error}</p>
      </div>
    );
  }

  // Group the tasks once so we can use them in the render below
  const groupedTasks = groupTasksByStatus(project.tasks || []);

  return (
    <div className="min-h-screen bg-gray-100">
      {/* ── Navbar ──────────────────────────────────────────── */}
      <nav className="bg-white shadow-sm px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          {/* Back button to return to the dashboard */}
          <button
            onClick={() => navigate("/dashboard")}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            ← Back
          </button>
          <h1 className="text-xl font-bold text-gray-800">{project.name}</h1>
        </div>
        <button
          onClick={openCreateModal}
          className="bg-blue-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-blue-700 transition-colors"
        >
          + Add Task
        </button>
      </nav>

      {/* ── Project Info ─────────────────────────────────────── */}
      <div className="max-w-7xl mx-auto px-6 py-6">
        {project.description && (
          <p className="text-gray-500 text-sm mb-6">{project.description}</p>
        )}

        {/* ── Kanban Board ─────────────────────────────────── */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {columns.map((column) => (
            <div key={column.key} className="bg-white rounded-lg shadow-sm p-4">
              {/* Column header with task count */}
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-semibold text-gray-700 text-sm">
                  {column.label}
                </h3>
                <span className="bg-gray-100 text-gray-500 text-xs px-2 py-0.5 rounded-full">
                  {/* Show 0 if there are no tasks in this column */}
                  {groupedTasks[column.key]?.length || 0}
                </span>
              </div>

              {/* Task cards in this column */}
              <div className="space-y-2">
                {(groupedTasks[column.key] || []).map((task) => (
                  <div
                    key={task.id}
                    className="border border-gray-100 rounded-md p-3 hover:shadow-sm transition-shadow"
                  >
                    {/* Task title and edit/delete buttons */}
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <p className="text-sm font-medium text-gray-800 leading-tight">
                        {task.title}
                      </p>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          onClick={() => openEditModal(task)}
                          className="text-gray-300 hover:text-blue-500 transition-colors text-xs"
                        >
                          ✎
                        </button>
                        {/* Only show delete button if user is admin or manager */}
                        {(user.role === "admin" || user.role === "manager") && (
                          <button
                            onClick={() => handleDeleteTask(task.id)}
                            className="text-gray-300 hover:text-red-500 transition-colors"
                          >
                            ×
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Task description */}
                    {task.description && (
                      <p className="text-xs text-gray-400 mb-2 line-clamp-2">
                        {task.description}
                      </p>
                    )}

                    {/* Priority badge */}
                    <div className="flex justify-between">
                      <span
                        className={`text-xs px-2 py-0.5 rounded-full font-medium ${getPriorityColor(task.priority)}`}
                      >
                        {task.priority}
                      </span>

                      {task.due_date &&
                        new Date(task.due_date) < new Date(Date.now()) && (
                          <span
                            className={`text-xs px-2 py-0.5 rounded-full font-medium ${overdue}`}
                          >
                            overdue
                          </span>
                        )}
                    </div>

                    {/* Assignee name if the task is assigned to someone */}
                    {task.assignee && (
                      <p className="text-xs text-gray-400 mt-2">
                        Assigned to{" "}
                        <span className="font-medium text-gray-600">
                          {task.assignee.username}
                        </span>
                      </p>
                    )}

                    {/* Due date if set */}
                    {task.due_date && (
                      <p className="text-xs text-gray-400 mt-1">
                        Due {new Date(task.due_date).toLocaleDateString()}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ── Task Modal (Create & Edit) ───────────────────────── */}
      {showTaskModal && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
          onClick={() => setShowTaskModal(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-lg shadow-xl p-6 w-full max-w-md mx-4"
          >
            {/* Modal title changes depending on whether we're creating or editing */}
            <h2 className="text-xl font-bold text-gray-800 mb-4">
              {editingTask ? "Edit Task" : "Create New Task"}
            </h2>

            {taskError && (
              <div className="bg-red-50 text-red-600 p-3 rounded-md mb-4 text-sm">
                {taskError}
              </div>
            )}

            <form onSubmit={handleTaskSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Task Title
                </label>
                <input
                  type="text"
                  name="title"
                  value={taskForm.title}
                  onChange={handleTaskFormChange}
                  required
                  className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter task title"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Description
                </label>
                <textarea
                  name="description"
                  value={taskForm.description}
                  onChange={handleTaskFormChange}
                  rows={3}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                  placeholder="Describe the task (optional)"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Priority
                  </label>
                  <select
                    name="priority"
                    value={taskForm.priority}
                    onChange={handleTaskFormChange}
                    className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="urgent">Urgent</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Status
                  </label>
                  <select
                    name="status"
                    value={taskForm.status}
                    onChange={handleTaskFormChange}
                    className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="todo">To Do</option>
                    <option value="in_progress">In Progress</option>
                    <option value="in_review">In Review</option>
                    <option value="completed">Completed</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Due Date
                </label>
                <input
                  type="date"
                  name="due_date"
                  value={taskForm.due_date}
                  onChange={handleTaskFormChange}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowTaskModal(false)}
                  className="flex-1 border border-gray-300 text-gray-700 py-2 rounded-md text-sm font-medium hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={taskLoading}
                  className="flex-1 bg-blue-600 text-white py-2 rounded-md text-sm font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  {taskLoading
                    ? "Saving..."
                    : editingTask
                      ? "Save Changes"
                      : "Create Task"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProjectPage;
