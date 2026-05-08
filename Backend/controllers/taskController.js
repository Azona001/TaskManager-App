const { Task, User, Project } = require("../models");

//Create task
const createTask = async (req, res) => {
  try {
    const { title, description, status, priority, due_date, assigned_to } =
      req.body;

    //Get the project id from the URL params
    const { projectId } = req.params;

    if (!title) {
      return res.status(400).json({
        success: false,
        message: "Task title is required",
      });
    }

    //Make sure project exists before creating a task for it
    const project = await Project.findByPk(projectId);

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found",
      });
    }

    //make sure the logged in user owns the project
    if (project.owner_id !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "Not authourized to add tasks to this project",
      });
    }

    //if an assigned_to user id was provided, verify that user exists
    if (assigned_to) {
      const assignee = await User.findByPk(assigned_to);
      if (!assignee) {
        return res.status(404).json({
          success: false,
          message: "Assigned user not found",
        });
      }
    }

    //create the task - linking it to the project and recording who created it
    const task = await Task.create({
      title,
      description,
      status,
      priority,
      due_date,
      assigned_to,
      project_id: projectId,
      created_by: req.user.id,
    });

    //refetch task with complete response
    const taskWithDetails = await Task.findByPk(task.id, {
      include: [
        {
          model: User,
          as: "assignee",
          attributes: ["id", "username", "avatar"],
        },
        {
          model: User,
          as: "creator",
          attributes: ["id", "username", "avatar"],
        },
      ],
    });

    //Emit a socket event to all users viewing this project
    //so their UI updates in real time without needing to refresh
    const io = req.app.get("io");
    io.to(`project:${projectId}`).emit("task-created", taskWithDetails);

    res.status(201).json({
      success: true,
      message: "Task created successfully",
      task: taskWithDetails,
    });
  } catch (error) {
    console.error("Create task error:", error.message);

    if (error.name === "SequelizeValidationError") {
      const messages = error.errors.map((e) => e.massage);
      return res.status(400).json({
        success: false,
        message: messages.join(". "),
      });
    }

    res.status(500).json({
      success: false,
      message: "Server error creating task",
    });
  }
};

const getTask = async (req, res) => {
  try {
    const task = await Task.findByPk(req.params.id, {
      include: [
        {
          model: User,
          as: "assignee",
          attributes: ["id", "username", "avatar"],
        },
        {
          model: User,
          as: "creator",
          attributes: ["id", "username", "avatar"],
        },
        {
          // Include the project so the frontend knows which project this task belongs to
          model: Project,
          as: "project",
          attributes: ["id", "name", "status"],
        },
      ],
    });

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    res.json({
      success: true,
      task,
    });
  } catch (error) {
    console.error("Get task error:", error.message);
    res.status(500).json({
      success: false,
      message: "Server error fetching task",
    });
  }
};

// ─── Update Task ─────────────────────────────────────────────────────
const updateTask = async (req, res) => {
  try {
    const task = await Task.findByPk(req.params.id);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    const { title, description, status, priority, due_date, assigned_to } =
      req.body;

    await task.update({
      title: title || task.title,
      description: description !== undefined ? description : task.description,
      status: status || task.status,
      priority: priority || task.priority,
      due_date: due_date !== undefined ? due_date : task.due_date,
      assigned_to: assigned_to !== undefined ? assigned_to : task.assigned_to,
    });

    // Fetch updated task with full details for the response
    const updatedTask = await Task.findByPk(task.id, {
      include: [
        {
          model: User,
          as: "assignee",
          attributes: ["id", "username", "avatar"],
        },
        {
          model: User,
          as: "creator",
          attributes: ["id", "username", "avatar"],
        },
      ],
    });

    // Notify all users viewing this project that a task was updated
    const io = req.app.get("io");
    io.to(`project:${task.project_id}`).emit("task-updated", updatedTask);

    res.json({
      success: true,
      message: "Task updated successfully",
      task: updatedTask,
    });
  } catch (error) {
    console.error("Update task error:", error.message);
    res.status(500).json({
      success: false,
      message: "Server error updating task",
    });
  }
};

// ─── Delete Task ─────────────────────────────────────────────────────
const deleteTask = async (req, res) => {
  try {
    const task = await Task.findByPk(req.params.id);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    // Store the project id before deleting
    // because once the task is deleted we can't access task.project_id anymore
    const projectId = task.project_id;

    await task.destroy();

    // Notify all users viewing this project that a task was deleted
    const io = req.app.get("io");
    io.to(`project:${projectId}`).emit("task-deleted", {
      taskId: req.params.id,
    });

    res.json({
      success: true,
      message: "Task deleted successfully",
    });
  } catch (error) {
    console.error("Delete task error:", error.message);
    res.status(500).json({
      success: false,
      message: "Server error deleting task",
    });
  }
};

// ─── Get My Tasks ────────────────────────────────────────────────────
const getMyTasks = async (req, res) => {
  try {
    // Fetch all tasks assigned to the logged in user across all projects
    const tasks = await Task.findAll({
      where: { assigned_to: req.user.id },
      include: [
        {
          model: Project,
          as: "project",
          attributes: ["id", "name", "status"],
        },
        {
          model: User,
          as: "creator",
          attributes: ["id", "username", "avatar"],
        },
      ],
      order: [["created_at", "DESC"]],
    });

    res.json({
      success: true,
      tasks,
    });
  } catch (error) {
    console.error("Get my tasks error:", error.message);
    res.status(500).json({
      success: false,
      message: "Server error fetching tasks",
    });
  }
};

module.exports = {
  createTask,
  getTask,
  updateTask,
  deleteTask,
  getMyTasks,
};
