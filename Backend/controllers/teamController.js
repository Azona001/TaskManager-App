const { Team, TeamMember, User, Project } = require("../models");

// ─── Create Team ─────────────────────────────────────────────────────
const createTeam = async (req, res) => {
  try {
    const { name, description } = req.body;

    if (!name) {
      return res.status(400).json({
        success: false,
        message: "Team name is required",
      });
    }

    // Create the team with the logged in user as the owner
    const team = await Team.create({
      name,
      description,
      owner_id: req.user.id,
    });

    // Automatically add the owner as a manager of the team
    // A team owner should always be a member of their own team
    await TeamMember.create({
      team_id: team.id,
      user_id: req.user.id,
      role: "manager",
    });

    // Fetch the team with its members for a complete response
    const teamWithMembers = await Team.findByPk(team.id, {
      include: [
        {
          model: User,
          as: "owner",
          attributes: ["id", "username", "avatar"],
        },
        {
          // belongsToMany includes come with the junction table data attached
          // so we can see each member's role within the team
          model: User,
          as: "members",
          attributes: ["id", "username", "avatar"],
          through: {
            attributes: ["role"], // only return the role from the TeamMember junction table
          },
        },
      ],
    });

    res.status(201).json({
      success: true,
      message: "Team created successfully",
      team: teamWithMembers,
    });
  } catch (error) {
    console.error("Create team error:", error.message);

    if (error.name === "SequelizeUniqueConstraintError") {
      return res.status(400).json({
        success: false,
        message: "A team with this name already exists",
      });
    }

    res.status(500).json({
      success: false,
      message: "Server error creating team",
    });
  }
};

// ─── Get All Teams ───────────────────────────────────────────────────
const getTeams = async (req, res) => {
  try {
    // Find all teams where the logged in user is a member
    // This uses the belongsToMany association through TeamMember
    const teams = await Team.findAll({
      include: [
        {
          model: User,
          as: "members",
          attributes: ["id", "username", "avatar"],
          through: { attributes: ["role"] },
          // Filter to only return teams where the logged in user is a member
          where: { id: req.user.id },
        },
        {
          model: User,
          as: "owner",
          attributes: ["id", "username", "avatar"],
        },
      ],
    });

    res.json({
      success: true,
      teams,
    });
  } catch (error) {
    console.error("Get teams error:", error.message);
    res.status(500).json({
      success: false,
      message: "Server error fetching teams",
    });
  }
};

// ─── Get Single Team ─────────────────────────────────────────────────
const getTeam = async (req, res) => {
  try {
    const team = await Team.findByPk(req.params.id, {
      include: [
        {
          model: User,
          as: "members",
          attributes: ["id", "username", "email", "avatar"],
          through: { attributes: ["role"] },
        },
        {
          model: User,
          as: "owner",
          attributes: ["id", "username", "avatar"],
        },
      ],
    });

    if (!team) {
      return res.status(404).json({
        success: false,
        message: "Team not found",
      });
    }

    // Check that the logged in user is actually a member of this team
    const isMember = team.members.some((member) => member.id === req.user.id);

    if (!isMember) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to view this team",
      });
    }

    res.json({
      success: true,
      team,
    });
  } catch (error) {
    console.error("Get team error:", error.message);
    res.status(500).json({
      success: false,
      message: "Server error fetching team",
    });
  }
};

// ─── Add Team Member ─────────────────────────────────────────────────
const addTeamMember = async (req, res) => {
  try {
    const { userId, role } = req.body;
    const team = await Team.findByPk(req.params.id);

    if (!team) {
      return res.status(404).json({
        success: false,
        message: "Team not found",
      });
    }

    // Only the team owner can add members
    if (team.owner_id !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "Only the team owner can add members",
      });
    }

    // Make sure the user being added actually exists
    const userToAdd = await User.findByPk(userId);

    if (!userToAdd) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // Check if the user is already a member of this team
    const existingMember = await TeamMember.findOne({
      where: { team_id: team.id, user_id: userId },
    });

    if (existingMember) {
      return res.status(400).json({
        success: false,
        message: "User is already a member of this team",
      });
    }

    // Add the user to the team through the junction table
    await TeamMember.create({
      team_id: team.id,
      user_id: userId,
      role: role || "member",
    });

    // Fetch the updated team with all members
    const updatedTeam = await Team.findByPk(team.id, {
      include: [
        {
          model: User,
          as: "members",
          attributes: ["id", "username", "avatar"],
          through: { attributes: ["role"] },
        },
      ],
    });

    res.json({
      success: true,
      message: "Member added successfully",
      team: updatedTeam,
    });
  } catch (error) {
    console.error("Add team member error:", error.message);
    res.status(500).json({
      success: false,
      message: "Server error adding team member",
    });
  }
};

// ─── Remove Team Member ──────────────────────────────────────────────
const removeTeamMember = async (req, res) => {
  try {
    const team = await Team.findByPk(req.params.id);

    if (!team) {
      return res.status(404).json({
        success: false,
        message: "Team not found",
      });
    }

    // Only the team owner can remove members
    if (team.owner_id !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "Only the team owner can remove members",
      });
    }

    // Prevent the owner from removing themselves from the team
    if (parseInt(req.params.userId) === req.user.id) {
      return res.status(400).json({
        success: false,
        message: "Team owner cannot be removed from the team",
      });
    }

    // Find the specific TeamMember row to delete
    const teamMember = await TeamMember.findOne({
      where: {
        team_id: team.id,
        user_id: req.params.userId,
      },
    });

    if (!teamMember) {
      return res.status(404).json({
        success: false,
        message: "User is not a member of this team",
      });
    }

    // Delete the row from the junction table
    // This removes the user from the team without deleting the user themselves
    await teamMember.destroy();

    res.json({
      success: true,
      message: "Member removed successfully",
    });
  } catch (error) {
    console.error("Remove team member error:", error.message);
    res.status(500).json({
      success: false,
      message: "Server error removing team member",
    });
  }
};

// ─── Delete Team ─────────────────────────────────────────────────────
const deleteTeam = async (req, res) => {
  try {
    const team = await Team.findByPk(req.params.id);

    if (!team) {
      return res.status(404).json({
        success: false,
        message: "Team not found",
      });
    }

    // Only the owner can delete the team
    if (team.owner_id !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to delete this team",
      });
    }

    // Deleting the team also removes all TeamMember rows for this team
    await team.destroy();

    res.json({
      success: true,
      message: "Team deleted successfully",
    });
  } catch (error) {
    console.error("Delete team error:", error.message);
    res.status(500).json({
      success: false,
      message: "Server error deleting team",
    });
  }
};

module.exports = {
  createTeam,
  getTeams,
  getTeam,
  addTeamMember,
  removeTeamMember,
  deleteTeam,
};
