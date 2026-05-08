//import all models
const User = require("./User");
const Project = require("./Projects");
const Task = require("./Task");
const Team = require("./Team");
const TeamMember = require("./TeamMember");

//User to Project relationship--one to many
User.hasMany(Project, { foreignKey: "owner_id", as: "ownedProjects" });
Project.belongsTo(User, { foreignKey: "owner_id", as: "owner" });

//Project to Task relationship--one to many
Project.hasMany(Task, { foreignKey: "project_id", as: "tasks" });
Task.belongsTo(Project, { foreignKey: "project_id", as: "project" });

//User to task--one to many for creators
User.hasMany(Task, { foreignKey: "created_by", as: "createdTasks" });
Task.belongsTo(User, { foreignKey: "created_by", as: "creator" });

//User to Task-- one to many for assignee
User.hasMany(Task, { foreignKey: "assignedTo", as: "assignedTasks" });
Task.belongsTo(User, { foreignKey: "assignedTo", as: "assignee" });

//User to Team (owner)--one to many
User.hasMany(Team, { foreignKey: "owner_id", as: "ownedTeams" });
Team.belongsTo(User, { foreignKey: "owner_id", as: "owner" });

//User to Team(many to many through TeamMember)
User.belongsToMany(Team, {
  through: TeamMember,
  foreignKey: "user_id",
  as: "teams",
});

Team.belongsToMany(User, {
  through: TeamMember,
  foreignKey: "team_id",
  as: "members",
});

module.exports = { User, Project, Task, Team, TeamMember };
