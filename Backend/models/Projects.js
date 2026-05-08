const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/database");

const Project = sequelize.define("Project", {
  name: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      len: [3, 100],
    },
  },

  description: {
    type: DataTypes.TEXT,
    allowNull: true,
  },

  status: {
    type: DataTypes.STRING,
    defaultValue: "active",
    validate: {
      isIn: [["active", "completed", "archived", "on_hold"]],
    },
  },

  priority: {
    type: DataTypes.STRING,
    defaultValue: "medium",
    validate: {
      isIn: [["low", "medium", "high"]],
    },
  },

  start_date: {
    type: DataTypes.DATEONLY,
    allowNull: true,
  },

  end_date: {
    type: DataTypes.DATEONLY,
    allowNull: true,
  },

  owner_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: "Users",
      key: "id",
    },
  },
});

module.exports = Project;
