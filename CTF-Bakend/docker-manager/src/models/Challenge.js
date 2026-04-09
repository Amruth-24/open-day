const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Challenge = sequelize.define('Challenge', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    title: DataTypes.STRING,
    description: DataTypes.TEXT,
    type: DataTypes.ENUM('static', 'docker'),
    flag: DataTypes.STRING,
    points_initial: DataTypes.INTEGER,
    points_min: DataTypes.INTEGER,
    decay: DataTypes.INTEGER,
    docker_image: DataTypes.STRING,
    docker_port_internal: DataTypes.INTEGER,
    file_path: DataTypes.STRING,
    start_time: DataTypes.DATE,
    end_time: DataTypes.DATE,
    created_at: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
  }, {
    tableName: 'challenges',
    timestamps: false,
  });

  return Challenge;
};