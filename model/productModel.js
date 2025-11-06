
const sequelize = require('../database/database')
const { Model, DataTypes } = require("sequelize");

class Product extends Model {}

// Model for Products

Product.init(
  {
    name: DataTypes.STRING,
    price: DataTypes.INTEGER,
    image: DataTypes.STRING,
    category: DataTypes.STRING,
    is_published: DataTypes.BOOLEAN,
  },
  {
    sequelize,
    modelName: "product",
  }
);

module.exports = { Product, sequelize };