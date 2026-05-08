import { createContext, useState, useEffect } from "react";
import { getProfile } from "../services/authService";

//create the context object
//this is what components will import to access the auth state
//we pass null as the default value because the actual value will be provided
// by the AuthProvider component below
const AuthContext = createContext(null);

//AuthProvider is a wrapper component that provides auth state to every component inside it
//We wrap the entire app with this in main.jsx so all components
//have access to the logged in user's data
export const AuthProvider = ({ children }) => {
  //user holds the logged in user's data - null means no one is logged in
  const [user, setUser] = useState(null);

  //loading tracks whether we're still checking if the user is logged in
  //we start as true so the app doesn't flash the login page
  //before we've had a chance to check localStorage for a token
  const [loading, setLoading] = useState(true);

  //  This effect runs once when the app first loads
  // It checks if there's a token in localStorage
  // and if so, fetches the user's profile to restore their session
  useEffect(() => {
    const initializeAuth = async () => {
      const token = localStorage.getItem("token"); //check if a token exists from previous session

      if (token) {
        try {
          // Fetch the user's profile using the stored token
          // The token is automatically attached by the axios interceptor
          const data = await getProfile();
          //store the user data in state so the whole app knows who's logged in
          setUser(data.user);
          // eslint-disable-next-line no-unused-vars
        } catch (error) {
          // If the token is invalid or expired, remove it
          // The axios interceptor handles the redirect to login
          localStorage.removeItem("token");
        }
      }

      //whether we found a valid token or not, we're done loading
      setLoading(false);
    };

    initializeAuth();
  }, []);

  //called after a successful login or register
  //stores the token and user data so the session persists
  const loginUser = (token, userData) => {
    //save the token to localStorage so it survives page refreshes
    localStorage.setItem("token", token);
    //save the user to state so components can access it immediately
    setUser(userData);
  };

  //called when the user logs out
  //clears everything so no trace of the session remains
  const logoutUser = () => {
    localStorage.removeItem("token");
    setUser(null);
  };

  const value = {
    user,
    loading,
    loginUser,
    logoutUser,
    isLoggedIn: !!user,
  };

  return (
    <AuthContext.Provider value={value}>
      {/* Don't render anything until we've checked for an existing token
          This prevents the app from briefly showing the wrong page on startup */}
      {!loading && children}
    </AuthContext.Provider>
  );
};

export default AuthContext;
