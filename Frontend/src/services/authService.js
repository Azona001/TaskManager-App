import api from "./api";

//All functions that talk to the auth endpoints on the backend
//sends a POST request to /api/auth/register with the user details
//Returns the token and user object from the backend
export const register = async (userData) => {
  const response = await api.post("/auth/register", userData);
  return response.data;
};

//sends a POST request to /api/auth/login with username and password
//returns the token and user object from the backend
export const login = async (credentials) => {
  const response = await api.post("/auth/login", credentials);
  return response.data;
};

//sends a GET request to /api/auth/profile
//the token is automatically attached by the request interceptor
//return logged in user's profile data
export const getProfile = async () => {
  const response = await api.get("/auth/profile");
  return response.data;
};
