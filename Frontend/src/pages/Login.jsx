import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { login } from "../services/authService";
import useAuth from "../hooks/useAuth";

const Login = () => {
  //useNavigate gives us a function to programmatically redirect the user
  const navigate = useNavigate();

  // Pull the loginUser function from our auth context
  // We'll call this after a successful login to store the token and user
  const { loginUser } = useAuth();

  //formData holds the values of the form inputs
  const [formData, setFormData] = useState({
    username: "",
    password: "",
  });

  //error holds any error message returned from the backend
  const [error, setError] = useState(null);

  // loading tracks whether the login request is in progress
  // We use this to disable the button and prevent double submissions
  const [loading, setLoading] = useState(false);

  // This runs every time the user types in an input field
  // It updates the matching field in formData using the input's name attribute
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    // Prevent the browser's default form submission behaviour
    // which would cause a full page reload
    e.preventDefault();
    setLoading(true);
    setError(null); //clear any previous error before trying again

    try {
      //send the login request to the backend
      const data = await login(formData);

      //store the token and user in context and localStorage
      loginUser(data.token, data.user);

      //Redirect the user to the dashboard on success
      navigate("/dashboard");
    } catch (error) {
      // Display the error message returned from the backend
      // Optional chaining (?.) safely handles cases where the error
      // structure might be different from what we expect
      setError(
        error.response?.data?.message || "Login failed, please try again",
      );
    } finally {
      //always stop loading whether the request succeeded or failed
      setLoading(false);
    }
  };
  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center">
      <div className="bg-white p-8 rounded-lg shadow-md w-full max-w-md">
        <h1 className="text-2xl font-bold text-gray-800 mb-2">Welcome back</h1>
        <p className="text-gray-500 mb-6">Log in to your account</p>

        {/* only render the error message if there is one */}
        {error && (
          <div className="bg-red-50 text-red-600 p-3 rounded-md mb-4 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Username
            </label>
            <input
              type="text"
              name="username"
              value={formData.username}
              onChange={handleChange}
              required
              className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Enter your username"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Password
            </label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              required
              className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Enter your password"
            />
          </div>

          <button
            type="submit"
            disabled={loading} //prevent clicking while request is in progress
            className="w-full bg-blue-600 text-white py-2 rounded-md text-sm font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {/* Show different text depending on whether a request is in progress */}
            {loading ? "Logging in..." : "Log in"}
          </button>
        </form>

        <p className="text--sm text-gray-500 mt-4 text-center">
          Don't have an account? {""}
          {/* Link navigates between pages without a full page reload */}
          <Link to="/register" className="text-blue-600 hover:underline">
            Register
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Login;
