import { Routes, Route, Navigate } from "react-router-dom";
import useAuth from "./hooks/useAuth";

//pages
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import ProjectPage from "./pages/ProjectPage";
import MyTasks from "./pages/MyTasks";
import TeamsPage from "./pages/TeamsPage";
import ProfilePage from "./pages/ProfilePage";

//ProtectedRoute wraps routes that require the user to be logged in
//if user not looged in/authorized, it redirects them to login page
const ProtectedRoute = ({ children }) => {
  const { isLoggedIn } = useAuth();

  // If not logged in, redirect to login page
  // Replace replaces the current history entry so the user
  // can't click back and return to the protected page
  return isLoggedIn ? children : <Navigate to="/login" replace />;
};

const App = () => {
  return (
    <Routes>
      {/*Public routes - accessible without being logged in */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Protected routes — redirect to login if not authenticated */}
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        }
      />

      <Route
        path="/projects/:id"
        element={
          <ProtectedRoute>
            <ProjectPage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/my-tasks"
        element={
          <ProtectedRoute>
            <MyTasks />
          </ProtectedRoute>
        }
      />

      <Route
        path="/teams"
        element={
          <ProtectedRoute>
            <TeamsPage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/profile"
        element={
          <ProtectedRoute>
            <ProfilePage />
          </ProtectedRoute>
        }
      />

      {/* Redirect root path to dashboard */}
      {/* If the user is logged in they see the dashboard */}
      {/* If not, ProtectedRoute sends them to login */}
      <Route path="/" element={<Navigate to="/dashboard" replace />} />

      {/*Catch all route - redirects any unknown URL to dashboard */}
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
};

export default App;
