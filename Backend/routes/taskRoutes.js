const express = require("express");
const router = express.Router();
const {
  getTask,
  updateTask,
  deleteTask,
  getMyTasks,
} = require("../controllers/taskController");
const { auth } = require("../middleware/auth");
const { requireMinRole } = require("../middleware/rbac");

//Apply auth middleware to all routes in this file
router.use(auth);

//GET /api/tasks/my-tasks - fetch all tasks assigned to the logged in user
router.get("/my-tasks", getMyTasks);

// /api/tasks/:id
router
  .route("/:id")
  .get(getTask)
  .put(updateTask)
  //only managers and above can delete tasks, hence requireMinRole middleware
  .delete(requireMinRole("manager"), deleteTask);

module.exports = router;
