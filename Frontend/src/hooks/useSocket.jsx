import { useEffect, useRef } from "react";
import { io } from "socket.io-client";

// Custom hook that manages the Socket.io connection
// We pass in the projectId so the socket knows which room to join
const useSocket = (projectId) => {
  // useRef stores the socket instance without triggering re-renders
  // unlike useState, changing a ref doesn't cause the component to re-render
  const socketRef = useRef(null);

  useEffect(() => {
    // Only connect if we have a projectId
    if (!projectId) return;

    // Create a new socket connection to the backend
    socketRef.current = io("http://localhost:5000", {
      // Attach the token so the backend knows who's connecting
      auth: {
        token: localStorage.getItem("token"),
      },
    });

    // Once connected, join the room for this specific project
    // This means we only receive events for this project, not all projects
    socketRef.current.on("connect", () => {
      socketRef.current.emit("join-project", projectId);
    });

    // Cleanup function — runs when the component unmounts or projectId changes
    // This prevents memory leaks by disconnecting the socket when we leave the page
    return () => {
      if (socketRef.current) {
        // Leave the project room before disconnecting
        socketRef.current.emit("leave-project", projectId);
        socketRef.current.disconnect();
      }
    };
  }, [projectId]); // re-run if projectId changes

  // Return the socket instance so the component can listen for events
  return socketRef;
};

export default useSocket;
