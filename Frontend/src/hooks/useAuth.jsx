import { useContext } from "react";
import AuthContext from "../context/AuthContext";

// Custom hook that gives any component easy access to the auth context
// Components import this instead of importing useContext and AuthContext separately
const useAuth = () => {
  const context = useContext(AuthContext);

  // Catch the mistake of using this hook outside of AuthProvider
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }

  return context;
};

export default useAuth;
