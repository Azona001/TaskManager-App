import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { getMyTasks } from "../services/taskService";
import useAuth from "../hooks/useAuth";

const MyTasks = () => {
  const navigate = useNavigate();
  const { user, logoutUser } = useAuth();

  //tasks hold all tasks assigned to the loogged in user
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  //filter tracks which status tab the user has selected
  //'all' means show every task regardless of status
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    const fetchMyTasks = async () => {
      try {
        setLoading(true);
        const data = await getMyTasks();
        setTasks(data.tasks);
        // eslint-disable-next-line no-unused-vars
      } catch (error) {
        setError("Failed to load tasks");
      } finally {
        setLoading(false);
      }
    };
    fetchMyTasks();
  }, []);

  //Returns only the tasks that match the selected filter
  //If filter is 'all' return everything
  const getFilteredTasks = () => {
    if (filter === "all") return tasks;
    return tasks.filter((task) => task.status === filter);
  };

  const getPriorityColor = (priority) => {
    const colors = {
      low: "bg-green-100 text-green-700",
      medium: "bg-yellow-100 text-yellow-700",
      high: "bg-red-100 text-red-700",
      urgent: "bg-purple-100 text-purple-700",
    };
    return colors[priority] || "bg-gray-100 text-gray-700";
  };

  const getStatusColor = (status) => {
    const colors = {
      todo: "bg-gray-100 text-gray-700",
      in_progress: "bg-blue-100 text-blue-700",
      in_review: "bg-yellow-100 text-yellow-700",
      completed: "bg-green-100 text-green-700",
    };
    return colors[status] || "bg-gray-100 text-gray-700";
  };

  //The filter tabs we want to display at the top of the page
  const filters = [
    { key: "all", label: "All" },
    { key: "todo", label: "To Do" },
    { key: "in_progress", label: "In Progress" },
    { key: "in_review", label: "In Review" },
    { key: "completed", label: "Completed" },
  ];

  const filteredTasks = getFilteredTasks();

  return (
    <div className="min-h-screen bg-gray-100">
      {/*Navbar*/}
      <nav className="bg-white shadow-sm px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          {/*clicking logo goes back to dashboard*/}
          <h1
            onClick={() => navigate("/dashboard")}
            className="text-xl font-bold text-blue-600 cursor-pointer"
          >
            TaskManager
          </h1>
          <span className="text-gray-300">|</span>
          <span className="text-gray-600 font-medium">My Tasks</span>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-sm text-gray-600">
            Hello,{" "}
            <span className="font-medium capitalize">{user?.username}</span>
          </span>
          <button
            onClick={logoutUser}
            className="text-sm text-gray-500 hover:text-red-500 transition-colors"
          >
            Logout
          </button>
        </div>
      </nav>

      {/*------ Main content -----*/}
      <main className="max-w-4xl mx-auto px-6 py-8">
        {/*----- Header -----*/}
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-gray-800">My Tasks</h2>
          <p className="text-gray-500 text-sm mt-1">
            {/*---- Show total number of tasks assigned to the user -----*/}
            {tasks.length} {tasks.length === 1 ? "task" : "tasks"} assigned to
            you
          </p>
        </div>

        {/*----- Filter Tabs -----*/}
        <div className="flex gap-2 mb-6 overflow-x-auto pb-1">
          {filters.map((f) => (
            <button
              key={f.key}
              onClick={() => setFilter(f.key)}
              className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors
                            ${
                              filter === f.key
                                ? //Active tab styles
                                  "bg-blue-600 text-white"
                                : //Inactive tab styles
                                  "bg-white text-gray-600 hover:bg-gray-50"
                            }`}
            >
              {f.label}
              {/* show the count of tasks for each filter tab */}
              <span className="ml-1 text-xs opacity-70">
                {f.key === "all"
                  ? tasks.length
                  : tasks.filter((t) => t.status === f.key).length}
              </span>
            </button>
          ))}
        </div>

        {/*----- Task List -----*/}
        {loading ? (
          <div className="text-center py-20 text-gray-400">
            Loading tasks...
          </div>
        ) : error ? (
          <div className="text-center py-20 text-red-500">{error}</div>
        ) : filteredTasks.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-gray-400 text-lg">No tasks found</p>
            <p className="text-gray-400 text-sm mt-1">
              {filter === "all"
                ? "You have no tasks assigned to you yet"
                : `You have no ${filter.replace("_", " ")} tasks`}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredTasks.map((task) => (
              <div
                key={task.id}
                //clicking a task navigates to its project page
                onClick={() => navigate(`/projects/${task.project.id}`)}
                className="bg-white rounded-lg shadow-sm p-4 cursor-pointer hover:shadow-md transition-shadow"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    {/* Task Title*/}
                    <h3 className="font-semibold text-gray-800 mb-1">
                      {task.title}
                    </h3>

                    {/* Task description */}
                    {task.description && (
                      <p className="text-sm text-gray-500 mb-2 line-clamp-2">
                        {task.description}
                      </p>
                    )}

                    {/* Project name - clicking navigates to that project */}
                    <p className="text-xs text-blue-500 font-medium mb-2">
                      {task.project.name}
                    </p>

                    {/* Priority and status badges */}
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-xs px-2 py-0.5 rounded-full font-medium ${getPriorityColor(task.priority)}`}
                      >
                        {task.priority}
                      </span>
                      <span
                        className={`text-xs px-2 py-0.5 rounded-full font-medium ${getStatusColor(task.status)}`}
                      >
                        {task.status.replace("_", " ")}
                      </span>
                    </div>
                  </div>

                  {/* Due date on the right side */}
                  {task.due_date && (
                    <div className="text-right shrink-0">
                      <p className="text-xs text-gray-400">Due</p>
                      <p className="text-sm font-medium text-gray-600">
                        {new Date(task.due_date).toLocaleDateString()}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

export default MyTasks;
