import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:5000/api", // Adjust the base URL as needed
});

//Request interceptor - runs before every request is sent
// This is where we automatically attach the JWT token to every request
// so we don't have to manually add it in every API call
api.interceptors.request.use(
  (config) => {
    //get the token from local storage
    const token = localStorage.getItem("token");
    //if token exists, add to Authorization header for backend auth middleware
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config; //return the modified config so the request can proceed
  },
  (error) => {
    return Promise.reject(error);
  },
);

//Response interceptor - runs after every response comes back
api.interceptors.response.use(
  (response) => {
    //If the response was successful just return it as is
    return response;
  },
  (error) => {
    //If the server returns a 401 (Unauthorized), token is expired or invalid, log out the user
    if (error.response?.status === 401) {
      //Remove the token from local storage
      localStorage.removeItem("token");
      //Redirect the user to the login page
      window.location.href = "/login";
    }

    return Promise.reject(error); //for all other errors
  },
);

export default api;
