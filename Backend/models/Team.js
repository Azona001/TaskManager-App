const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/database");

const Team = sequelize.define("Team", {
  name: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
    validate: {
      len: [3, 50],
    },
  },

  description: {
    type: DataTypes.TEXT,
    allowNull: true,
  },

  //Foreign key linking team to user who created it
  owner_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: "Users",
      key: "id",
    },
  },
});

module.exports = Team;
