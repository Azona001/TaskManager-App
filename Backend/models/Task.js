const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/database");

const Task = sequelize.define("Task", {
  title: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      len: [3, 100],
    },
  },

  status: {
    type: DataTypes.STRING,
    defaultValue: "todo",
    validate: {
      isIn: [["todo", "in_progress", "in_review", "completed"]],
    },
  },

  priority: {
    type: DataTypes.STRING,
    defaultValue: "medium",
    validate: {
      isIn: [["low", "medium", "high", "urgent"]],
    },
  },

  due_date: {
    type: DataTypes.DATEONLY,
    allowNull: true,
  },
  //foreign key to project model
  project_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: "Projects",
      key: "id",
    },
  },

  //foreign key to user model to show who created task
  created_by: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: "Users",
      key: "id",
    },
  },

  //foreign key to user to show who task is assigned to
  assigned_to: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: "Users",
      key: "id",
    },
  },
});

module.exports = Task;
