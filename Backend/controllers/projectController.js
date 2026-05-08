const { Project, Task, User, Team } = require("../models");

//Create project
const createProject = async (req, res) => {
  try {
    const { name, description, status, priority, start_date, end_date } =
      req.body;

    if (!name) {
      return res.status(400).json({
        success: false,
        message: "Project name is required",
      });
    }

    const project = await Project.create({
      name,
      description,
      status,
      priority,
      start_date,
      end_date,
      owner_id: req.user.id,
    });

    //fetch project again with user details to send to frontend
    const projectWithOwner = await Project.findByPk(project.id, {
      include: [
        {
          model: User,
          as: "owner",
          attributes: ["id", "username", "avatar"],
        },
      ],
    });

    res.status(201).json({
      success: true,
      message: "Project creaated successfully",
      project: projectWithOwner,
    });
  } catch (error) {
    console.error("Create project error:", error.message);

    if (error.name === "SequelizeValidationError") {
      const messages = error.errors.map((e) => e.message);
      return res.status(400).json({
        success: false,
        message: messages.join(". "),
      });
    }

    res.status(500).json({
      success: false,
      message: "Server error creating project",
    });
  }
};

//Get all projects
const getProjects = async (req, res) => {
  try {
    //only return projects that belong to the looged in user
    const projects = await Project.findAll({
      where: { owner_id: req.user.id },
      include: [
        {
          model: User,
          as: "owner",
          attributes: ["id", "username", "avatar"],
        },
        {
          model: Task,
          as: "tasks",
          attributes: ["id", "status"],
        },
      ],
      //return most recent projects
      order: [["created_at", "DESC"]],
    });

    res.json({
      success: true,
      projects,
    });
  } catch (error) {
    console.error("Get projects error:", error.message);
    res.status(500).json({
      success: false,
      message: "Server error fetching projects",
    });
  }
};

//Get single project
const getProject = async (req, res) => {
  try {
    const project = await Project.findByPk(req.params.id, {
      include: [
        {
          model: User,
          as: "owner",
          attributes: ["id", "username", "avatar"],
        },
        {
          model: Task,
          as: "tasks",
          include: [
            {
              // include who each task is assigned to
              model: User,
              as: "assignee",
              attributes: ["id", "username", "avatar"],
            },
            {
              //and who created each task
              model: User,
              as: "creator",
              attributes: ["id", "username", "avatar"],
            },
          ],
        },
      ],
    });

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found",
      });
    }

    //make sure logged in user is owner of project
    if (project.owner_id !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to view this project",
      });
    }

    res.json({
      success: true,
      project,
    });
  } catch (error) {
    console.error("Get project error:", error.message);
    res.status(500).json({
      success: false,
      message: "Server error fetching project",
    });
  }
};

//Update project
const updateProject = async (req, res) => {
  try {
    const project = await Project.findByPk(req.params.id);

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found",
      });
    }

    //only owner can update the project
    if (project.owner_id !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to update this project",
      });
    }

    //update only the fields that were sent in the request body
    const { name, description, status, priority, start_date, end_date } =
      req.body;

    await project.update({
      name: name || project.name,
      description:
        description !== undefined ? description : project.description,
      status: status || project.status,
      priority: priority || project.priority,
      start_date: start_date !== undefined ? start_date : project.start_date,
      end_date: end_date !== undefined ? end_date : project.end_date,
    });

    res.json({
      success: true,
      message: "Project update successfully",
      project,
    });
  } catch (error) {
    console.error("Update project error:", error.message);
    res.status(500).json({
      success: false,
      message: "Server error updating project",
    });
  }
};

//Delete project
const deleteProject = async (req, res) => {
  try {
    const project = await Project.findByPk(req.params.id);

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found",
      });
    }

    //only owner can delete project
    if (project.owner_id !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to delete this project",
      });
    }

    await project.destroy();

    res.json({
      success: true,
      message: "Project deleted successfully",
    });
  } catch (error) {
    console.error("Delete project error:", error.message);
    res.status(500).json({
      success: false,
      message: "Server error deleting project",
    });
  }
};

module.exports = {
  createProject,
  getProjects,
  getProject,
  updateProject,
  deleteProject,
};
