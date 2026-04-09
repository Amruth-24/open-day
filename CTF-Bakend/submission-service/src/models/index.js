require('dotenv').config();
const { Sequelize } = require('sequelize');

const sequelize = new Sequelize(process.env.DB_NAME, process.env.DB_USER, process.env.DB_PASSWORD, {
  host: process.env.DB_HOST,
  dialect: 'mysql',
});

const Submission = require('./Submission')(sequelize);
const Challenge = require('./Challenge')(sequelize);

module.exports = { sequelize, Submission, Challenge };