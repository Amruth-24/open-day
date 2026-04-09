const { Sequelize } = require('sequelize');

const sequelize = new Sequelize(process.env.DB_NAME, process.env.DB_USER, process.env.DB_PASSWORD, {
  host: process.env.DB_HOST,
  dialect: 'mysql',
});

const Instance = require('./Instance')(sequelize);
const Challenge = require('./Challenge')(sequelize);

module.exports = { sequelize, Instance, Challenge };