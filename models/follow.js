'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class Follow extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      Follow.belongsTo(models.User, { as: 'Follower', foreignKey: 'followerId' });
      Follow.belongsTo(models.User, { as: 'Followee', foreignKey: 'followeeId' });
    }
  }
  Follow.init({
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    followerId: { type: DataTypes.UUID, allowNull: false },
    followeeId: { type: DataTypes.UUID, allowNull: false }
  }, {
    sequelize,
    modelName: 'Follow',
  });
  return Follow;
};