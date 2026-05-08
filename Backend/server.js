require("dotenv").config();

const express = require("express");
const http = require("http");
const { Server } = require("socket.io"); //import socket.io module and deconstructure to get Server
const cors = require("cors");
const { connectDB } = require("./config/database");

require("./models");

const app = express(); //initialize express app
const server = http.createServer(app); //wrap express in simple HTTP server for socket.io to attach to

const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    methods: ["GET", "POST", "PUT", "DELETE"],
    credentials: true,
  },
});

app.set("io", io); // make io instance available anywhere in the app(stores io instance obj in Express)

const corsOptions = {
  origin: process.env.CLIENT_URL || "http://localhost:5173",
  credentials: true,
  methods: ["GET", "POST", "PUT", "DELETE"],
  allowedHeaders: ["Content-Type", "Authorization"],
};

connectDB(); //initialize database

app.use(cors(corsOptions));

app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

//import routes
const authRoutes = require("./routes/auth");
const projectRoutes = require("./routes/projectRoutes");
const taskRoutes = require("./routes/taskRoutes");
const teamRoutes = require("./routes/teamRoutes");

app.use("/api/auth", authRoutes); //for auth routes
app.use("/api/projects", projectRoutes); //for all project routes
app.use("/api/tasks", taskRoutes); // for all task routes
app.use("/api/teams", teamRoutes); //for all team routes

app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Task management API is running",
    version: "1.0.0",
  });
});

io.on("connection", (socket) => {
  console.log("Client connected:", socket.id);

  socket.on("join-project", (projectId) => {
    socket.join(`project:${projectId}`);
  });

  socket.on("leave-project", (projectId) => {
    socket.leave(`project:${projectId}`);
  });

  socket.on("disconnect", () => {
    console.log("Client disconnected:", socket.id);
  });
});

//catches any request that doesn't match a registered route
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found",
  });
});

//Global error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    message: "Something went wrong!",
    //show error only in dev mode
    error: process.env.NODE_ENV === "development" ? err.message : undefined,
  });
});

//to start server
const PORT = process.env.PORT || 5000;

//Listen on HTTP server not express app
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Environment: ${process.env.NODE_ENV || "development"}`);
});

module.exports = { app, server, io };
