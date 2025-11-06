
const sequelize = require('../database/database')
const { Model, DataTypes } = require("sequelize");

// const sequelize = new Sequelize({
//   dialect: "sqlite",
//   storage: "./database.sqlite",
// });

class User extends Model {}

// Model for User 

User.init(
  {
    name: DataTypes.STRING,
    username: { type: DataTypes.STRING, unique: true },
    email: {
      type: DataTypes.STRING,
      unique: true,
      validate: { isEmail: true },
    },
    password: DataTypes.STRING,
    is_admin: DataTypes.BOOLEAN,
  },
  {
    sequelize,
    modelName: "users",
  }
);

module.exports = { User, sequelize };
