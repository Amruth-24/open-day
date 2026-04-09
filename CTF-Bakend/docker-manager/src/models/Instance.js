const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Instance = sequelize.define('Instance', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    user_id: DataTypes.INTEGER,
    challenge_id: DataTypes.INTEGER,
    container_id: DataTypes.STRING,
    port: DataTypes.INTEGER,
    created_at: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
    expires_at: DataTypes.DATE,
  }, {
    tableName: 'instances',
    timestamps: false,
  });

  return Instance;
};