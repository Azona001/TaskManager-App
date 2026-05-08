const express = require("express");
const router = express.Router();
const {
  createProject,
  getProjects,
  getProject,
  updateProject,
  deleteProject,
} = require("../controllers/projectController");
const { auth } = require("../middleware/auth");
const { createTask } = require("../controllers/taskController");

//Apply auth middleware to all routes in this file
//meaning every route below requires a valid token
router.use(auth);

// /api/projects
router
  .route("/")
  .get(getProjects) // GET /api/projects all projects for the authenticated user
  .post(createProject); // POST /api/projects create a new project

// /api/projects/:id
router
  .route("/:id")
  .get(getProject) // GET /api/projects/:id get details of a specific project
  .put(updateProject) // PUT /api/projects/:id update a specific project
  .delete(deleteProject); // DELETE /api/projects/:id delete a specific project\

// Nested route for creating a task within a project
router.post("/:projectId/tasks", createTask); // POST /api/projects/:projectId/tasks create a new task within a

module.exports = router;
