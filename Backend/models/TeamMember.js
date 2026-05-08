const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/database");

const TeamMember = sequelize.define("TeamMember", {
  //foreign key pointing to teams
  team_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: "Teams",
      key: "id",
    },
  },

  //foreign key pointing to user
  user_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: "Users",
      key: "id",
    },
  },

  role: {
    type: DataTypes.STRING,
    defaultValue: "member",
    validate: {
      isIn: [["manager", "member"]],
    },
  },
});

module.exports = TeamMember;
